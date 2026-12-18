'use strict'

// A dedicated thread per live connection keeps untrusted SSH parsing and the
// synchronous OpenSSH bcrypt KDF off DSH's event loop. No environment or local shell.
const { parentPort } = require('node:worker_threads')
const { createHash } = require('node:crypto')
const { StringDecoder } = require('node:string_decoder')
const { stripVTControlCharacters } = require('node:util')
const { Client } = require('../vendor/index.cjs')
const { parsePrivateKey } = require('./key-parser.cjs')

const ssh = new Client()
const send = message => parentPort.postMessage(message)
let failed = false
let ready = false
let mode
let loginKeyType
let observed
let expected
function fail(code) {
  if (!failed) send({ type: 'error', code })
  failed = true
  ssh.destroy()
}

// Equivalent to HostKeyAlgorithms=+ssh-rsa: last choice for host signatures
// only. No SHA-1 user authentication, KEX or MAC. Pins remain SHA-256.
const algorithms = {
  kex: ['curve25519-sha256', 'curve25519-sha256@libssh.org', 'ecdh-sha2-nistp256',
    'ecdh-sha2-nistp384', 'ecdh-sha2-nistp521', 'diffie-hellman-group14-sha256'],
  serverHostKey: ['ssh-ed25519', 'ecdsa-sha2-nistp256', 'ecdsa-sha2-nistp384',
    'ecdsa-sha2-nistp521', 'rsa-sha2-512', 'rsa-sha2-256', 'ssh-rsa'],
  cipher: ['aes256-gcm@openssh.com', 'aes128-gcm@openssh.com', 'aes256-ctr', 'aes128-ctr'],
  hmac: ['hmac-sha2-256-etm@openssh.com', 'hmac-sha2-512-etm@openssh.com', 'hmac-sha2-256', 'hmac-sha2-512'],
  compress: ['none'],
}

function hostVerifier(blob) {
  observed = 'SHA256:' + createHash('sha256').update(blob).digest('base64').replace(/=+$/, '')
  if (mode === 'probe') {
    // Refuse the first exchange unconditionally. No user authentication occurs.
    send({ type: 'fingerprint', value: observed })
    return false
  }
  return typeof expected === 'string' && observed === expected
}

// Only classify the fixed local errors in the bundled ssh2 KEX implementation.
// Never log a debug transcript or forward a peer's banner/error to the UI.
function handshakeCode(error) {
  if (error.level !== 'handshake' || !error.fatal) return 'handshake'
  switch (error.message) {
    case 'Handshake failed: no matching host key format': return 'hostKeyMismatch'
    case 'Handshake failed: no matching key exchange algorithm': return 'kexMismatch'
    case 'Handshake failed: no matching C->S cipher':
    case 'Handshake failed: no matching S->C cipher': return 'cipherMismatch'
    case 'Handshake failed: no matching C->S MAC':
    case 'Handshake failed: no matching S->C MAC': return 'macMismatch'
    case 'Handshake failed: no matching C->S compression':
    case 'Handshake failed: no matching S->C compression': return 'compressionMismatch'
    case 'Handshake failed: signature verification failed': return 'hostSignatureInvalid'
    default: return 'handshake'
  }
}

ssh.on('error', error => {
  if (observed && expected !== observed) return fail('changed')
  if (error.level === 'client-authentication') return fail('authFailed')
  if (error.level === 'client-timeout' || error.code === 'ETIMEDOUT') return fail(ready ? 'lost' : 'timedOut')
  if (error.code === 'ENOTFOUND' || error.code === 'EAI_AGAIN') return fail('dns')
  if (error.code === 'ECONNREFUSED') return fail('refused')
  fail(ready ? 'lost' : handshakeCode(error))
})
ssh.on('close', () => fail('lost'))
ssh.on('ready', () => {
  if (mode !== 'connect' || !observed || observed !== expected) return fail('changed')
  // A connected channel never needs to authenticate again. Do not cache the
  // credentials in the client config for a future connection.
  delete ssh.config.password
  delete ssh.config.privateKey
  delete ssh.config.passphrase
  ready = true
  send({ type: 'ready', loginKeyType })
})

async function connect({ type, host, port, username, pin, secret, proxy }) {
  mode = type
  expected = pin
  const config = { host, port, username, algorithms, hostVerifier,
    keepaliveInterval: 30000, keepaliveCountMax: 3, readyTimeout: 18000,
    tryKeyboard: false, agentForward: false, authHandler: [] }
  if (mode === 'connect') {
    let auth
    if (secret.privateKey !== undefined) {
      try { auth = { type: 'publickey', username, key: parsePrivateKey(secret) } } catch { return fail('badKey') }
      loginKeyType = auth.key.type
    } else {
      auth = { type: 'password', username, password: secret.password }
    }
    config.authHandler = () => {
      if (!expected || expected !== observed || !auth) return false
      const attempt = auth
      auth = null
      return attempt
    }
  }
  if (proxy && proxy.type !== 'direct') {
    try {
      const { proxySocket } = require('./proxy-socket.cjs')
      config.sock = await proxySocket(proxy, { host, port })
    } catch (error) {
      return fail(['badProxy', 'proxyAuth', 'proxyTls', 'timedOut', 'cancelled'].includes(error.code) ? error.code : 'proxyConnect')
    }
  }
  try { ssh.connect(config) } catch { config.sock?.destroy(); fail('handshake') }
}

function clean(s) {
  return stripVTControlCharacters(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, '')
}

function exec({ command, limit }) {
  ssh.exec(command, { pty: false }, (err, channel) => {
    if (err) return send({ type: 'rejected' })
    let left = limit
    let truncated = false
    const decoders = { stdout: new StringDecoder('utf8'), stderr: new StringDecoder('utf8') }
    // Batch small writes. The peer cannot generate an unbounded stream of
    // messages or output in the UI, even when it keeps writing after the cap.
    let chunks = { stdout: '', stderr: '' }
    let timer
    function flush() {
      clearTimeout(timer)
      timer = undefined
      if (chunks.stdout || chunks.stderr) send({ type: 'output', stdout: clean(chunks.stdout), stderr: clean(chunks.stderr) })
      chunks = { stdout: '', stderr: '' }
    }
    function data(which, chunk) {
      if (chunk.length > left) truncated = true
      if (!left) return
      const part = chunk.subarray(0, left)
      left -= part.length
      chunks[which] += decoders[which].write(part)
      timer ??= setTimeout(flush, 60)
    }
    channel.on('data', d => data('stdout', d))
    channel.stderr.on('data', d => data('stderr', d))
    channel.on('error', () => fail('lost'))
    channel.stderr.on('error', () => fail('lost'))
    channel.on('close', (code, signal) => {
      for (const which of ['stdout', 'stderr']) chunks[which] += decoders[which].end()
      flush()
      send({ type: 'done', exitCode: Number.isInteger(code) ? code : null,
        signal: typeof signal === 'string' ? clean(signal.slice(0, 32)) : null, truncated })
    })
    channel.end() // stdin EOF. Never answer a remote prompt with a password.
  })
}

let shell

function openShell({ port, id, cols, rows }) {
  if (!ready || failed || shell) return port.close()
  const opening = new AbortController()
  let channel, timer
  let waiting = false
  let ended = false
  const term = shell = { id, stop }
  function stop() {
    if (shell !== term) return
    shell = undefined
    clearTimeout(timer)
    opening.abort()
    channel?.close()
    port.close()
  }
  port.once('close', stop)

  // Use pull mode so a blocked renderer eventually stops SSH window updates.
  // Deliver at most one 16 KiB batch per stream per 25 ms, and no next batch
  // until the Host consumes this one. No backlog of PTY messages in parentPort.
  function schedule() {
    if (shell === term && !waiting) timer ??= setTimeout(pump, 25)
  }
  const out = new StringDecoder('utf8'), err = new StringDecoder('utf8')
  function take(stream, decoder) {
    const part = stream.read(Math.min(16384, stream.readableLength))
    return part ? decoder.write(part) : ''
  }
  function pump() {
    timer = undefined
    if (shell !== term || waiting) return
    const stderr = channel.stderr
    let text = take(channel, out) + take(stderr, err)
    const buffered = channel.readableLength || stderr.readableLength
    if (!buffered && ended) text += out.end() + err.end()
    if (text) {
      waiting = true
      port.postMessage({ type: 'data', text })
    } else if (buffered) schedule()
    else if (ended) stop()
  }

  function receive(msg) {
    if (shell !== term) return
    if (msg.type === 'ack') {
      waiting = false
      schedule()
    } else if (msg.type === 'resize') {
      channel.setWindow(msg.rows, msg.cols, 0, 0)
    } else if (msg.type === 'input') {
      if (!channel.writable || channel.outgoing.state !== 'open') return stop()
      const bytes = Buffer.byteLength(msg.text)
      channel.write(msg.text, 'utf8', error => {
        if (error) return stop()
        if (shell === term) port.postMessage({ type: 'written', bytes })
      })
    }
  }

  try {
    ssh.shell({ cols, rows, signal: opening.signal }, (error, stream) => {
      if (shell !== term) return stream?.close()
      if (error) return stop()
      channel = stream
      for (const source of [channel, channel.stderr]) {
        source.on('error', stop)
        source.on('readable', schedule)
      }
      channel.once('close', () => { ended = true; schedule() })
      port.on('message', receive)
      port.postMessage({ type: 'open' })
    })
  } catch { stop() }
}

let forwarding
async function handleForward(msg) {
  const request = msg.request
  try {
    forwarding ??= require('./forwarding.cjs').createForwarding(ssh, event => send({ type: 'forwardEvent', event }))
    const result = msg.op === 'start' ? await forwarding.start(msg.rule) : await forwarding.stop(msg.id)
    send({ type: 'forwardReply', request, localPort: result?.localPort })
  } catch (err) {
    const known = ['invalid', 'busy', 'limit', 'portBusy', 'bindDenied', 'bindFailed', 'forwardRejected', 'forwardTimeout', 'forwardClosed']
    send({ type: 'forwardReply', request, error: known.includes(err.code) ? err.code : 'bindFailed' })
  }
}

parentPort.once('message', initial => {
  connect(initial).catch(() => fail('handshake'))
  parentPort.on('message', message => {
    if (ready && message.type === 'exec') exec(message)
    else if (ready && message.type === 'forward') handleForward(message).catch(() => fail('worker'))
    else if (message.type === 'shellOpen') openShell(message)
    else if (message.type === 'shellClose' && shell?.id === message.id) shell.stop()
  })
})
