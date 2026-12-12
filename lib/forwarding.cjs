'use strict'

// This module lives in one authenticated SSH worker. It does not implement a
// proxy: each listener has one immutable port on the SSH server's loopback.
const { createServer } = require('node:net')
const { Writable } = require('node:stream')

const LOCAL = '127.0.0.1'
const MAX_RULES = 16, MAX_STREAMS = 16
const OPEN_MS = 10000, HALF_CLOSE_MS = 30000
const uuid = value => typeof value === 'string' && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value)
const port = (n, min) => Number.isInteger(n) && n >= min && n <= 65535
const failure = code => Object.assign(new Error(code), { code })

function checked(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)
      || Object.keys(input).some(k => !['id', 'localPort', 'remoteHost', 'remotePort'].includes(k))) throw failure('invalid')
  const { id, localPort, remoteHost, remotePort } = input
  if (!uuid(id) || !(localPort === 0 || port(localPort, 1024)) || !port(remotePort, 1)
      || (remoteHost !== LOCAL && remoteHost !== '::1')) throw failure('invalid')
  return { id, localPort, remoteHost, remotePort }
}

function bindCode(error) {
  if (error.code === 'EADDRINUSE') return 'portBusy'
  if (error.code === 'EACCES' || error.code === 'EPERM') return 'bindDenied'
  return 'bindFailed'
}

function createForwarding(ssh, onEvent) {
  const rules = new Map()
  const streams = new Set()
  // The ssh2 channel handles SSH windows. Its TCP writer, however, can queue
  // bytes when the underlying transport blocks. Share a single drain listener
  // between channels and bound the local writable queue on top of that.
  const waiting = new Set()
  let disposal
  function drained() {
    for (const done of [...waiting]) {
      waiting.delete(done)
      done()
    }
  }

  function notify(rule, type, code) {
    const key = code ?? type
    const now = performance.now()
    if (now - (rule.last.get(key) ?? -Infinity) < 1000) return
    rule.last.set(key, now)
    const event = { id: rule.id, type }
    if (code) event.code = code
    try { onEvent?.(event)?.catch?.(() => {}) } catch { /* never expose raw TCP errors */ }
  }

  function accept(rule, socket) {
    socket.on('error', () => socket.destroy())
    if (!rule.live || rule.stopping || disposal || socket.remoteAddress !== LOCAL) return socket.destroy()
    if (streams.size >= MAX_STREAMS) {
      notify(rule, 'error', 'limit')
      return socket.destroy()
    }

    let channel, sink, waitingWrite, done = false
    const timer = setTimeout(() => abort('forwardTimeout'), OPEN_MS)
    const activity = () => notify(rule, 'activity')
    const eof = () => socket.setTimeout(HALF_CLOSE_MS, abort)
    function clear() {
      if (done) return
      done = true
      clearTimeout(timer)
      rule.streams.delete(abort)
      streams.delete(abort)
      if (waitingWrite && waiting.delete(waitingWrite) && !waiting.size) ssh._sock?.off('drain', drained)
      if (sink) {
        socket.unpipe(sink)
        sink.destroy()
      }
      if (channel) {
        channel.unpipe(socket)
        channel.close()
      }
    }
    function abort(code) {
      if (done) return
      clear()
      socket.destroy()
      if (code === 'forwardTimeout' || code === 'forwardRejected') notify(rule, 'error', code)
    }
    rule.streams.add(abort)
    streams.add(abort)
    socket.once('close', clear)
    socket.once('end', eof)
    socket.setNoDelay(true)

    function opened(error, ch) {
      clearTimeout(timer)
      // An SSH CHANNEL_OPEN request cannot be withdrawn on the wire. If its
      // answer follows stop, cancellation or timeout, close it before piping.
      if (done || rule.stopping || disposal || socket.destroyed) {
        ch?.close()
        return abort()
      }
      if (error || !ch) return abort('forwardRejected')
      channel = ch
      channel.on('error', () => abort('forwardRejected'))
      channel.stderr.on('error', () => abort('forwardRejected'))
      channel.stderr.on('data', () => abort('forwardRejected'))
      channel.once('end', eof)
      channel.once('close', () => {
        if (done) return
        // Let already-queued response bytes drain on a normal channel close.
        // A peer may omit EOF: do not keep reading into a closed channel.
        socket.unpipe(sink)
        socket.end(abort)
      })
      sink = new Writable({
        highWaterMark: 65536,
        write(chunk, encoding, callback) {
          if (done) return callback()
          channel.write(chunk, error => {
            if (error || done || !ssh._sock?.writableNeedDrain) return callback(error)
            waitingWrite = callback
            if (!waiting.size) ssh._sock.once('drain', drained)
            waiting.add(callback)
          })
        },
        final(callback) { if (!done) channel.end(); callback() },
      })
      sink.on('error', () => abort('forwardRejected'))
      activity()
      channel.on('data', activity)
      socket.on('data', activity)
      channel.pipe(socket)
      socket.pipe(sink)
    }
    try { ssh.forwardOut(LOCAL, socket.remotePort, rule.remoteHost, rule.remotePort, opened) }
    catch { abort('forwardRejected') }
  }

  function stopRule(rule) {
    if (rule.stopping) return rule.stopping
    rule.stopping = (async () => {
      // close() before listen() settles can leave a late listener alive. Mark
      // the rule inactive first, reject new sockets and wait for local bind.
      const wasLive = rule.live
      rule.live = false
      for (const abort of rule.streams) abort()
      try { await rule.bound } catch { /* no handle after bind failure */ }
      if (rule.server.listening) await new Promise(resolve => rule.server.close(resolve))
      rules.delete(rule.id)
      if (wasLive) notify(rule, 'closed')
    })()
    return rule.stopping
  }

  async function start(input) {
    const rule = checked(input)
    if (disposal || !ssh._protocol?._authenticated || !ssh._sock?.writable) throw failure('forwardClosed')
    if (rules.has(rule.id)) throw failure('busy')
    if (rules.size >= MAX_RULES) throw failure('limit')
    rule.last = new Map()
    rule.streams = new Set()
    rules.set(rule.id, rule)
    const server = rule.server = createServer({ pauseOnConnect: true, allowHalfOpen: true }, socket => accept(rule, socket))
    rule.bound = new Promise((resolve, reject) => {
      server.on('error', error => {
        if (rule.stopping || !rule.live) return reject(error)
        notify(rule, 'error', bindCode(error))
        stopRule(rule)
      })
      server.listen({ host: LOCAL, port: rule.localPort, exclusive: true, backlog: 16 }, resolve)
    })
    try { await rule.bound }
    catch (error) {
      await stopRule(rule)
      throw failure(bindCode(error))
    }
    const bound = server.address()
    if (rule.stopping || disposal || !bound || bound.address !== LOCAL || !port(bound.port, 1024)) {
      await stopRule(rule)
      throw failure('forwardClosed')
    }
    rule.live = true
    return { localPort: bound.port }
  }

  async function stop(id) {
    if (!uuid(id)) throw failure('invalid')
    const rule = rules.get(id)
    if (!rule) throw failure('forwardClosed')
    await stopRule(rule)
  }

  function dispose() {
    if (!disposal) {
      ssh.off('end', dispose)
      ssh.off('close', dispose)
      ssh._sock?.off('drain', drained)
      disposal = Promise.all([...rules.values()].map(stopRule)).then(() => {})
    }
    return disposal
  }

  ssh.once('end', dispose)
  ssh.once('close', dispose)
  return { start, stop, dispose }
}

module.exports = { createForwarding }
