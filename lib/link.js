import { MessageChannel, Worker } from 'node:worker_threads'
import { SshError, check } from './validation.js'
import { sshKeyType } from './key-kind.js'
import { SHELL_INPUT_BYTES } from './protocol.js'

function dimensions(size) {
  for (const n of [size?.cols, size?.rows]) check(Number.isInteger(n) && n >= 1 && n <= 1000)
  return { cols: size.cols, rows: size.rows }
}

// One probe/connect/exec request and one independent user PTY per transport.
// Cancelling exec still tears down the entire transport, including any PTY.
export class Link {
  constructor(onClose) {
    this.onClose = onClose
    this.controls = new Map()
    this.serial = 0
    this.worker = new Worker(new URL('./ssh-worker.cjs', import.meta.url), {
      env: {}, execArgv: [], resourceLimits: { maxOldGenerationSizeMb: 96 },
    })
    this.worker.on('message', msg => this.receive(msg))
    this.worker.on('error', () => this.close('worker'))
    this.worker.on('exit', () => this.close('lost'))
  }

  get busy() { return !!this.pending }

  receive(msg) {
    if (this.closed) return
    if (msg.type === 'forwardEvent') return this.onForward?.(msg.event)
    if (msg.type === 'forwardReply') {
      const reply = this.controls.get(msg.request)
      if (reply) reply(msg.error, msg.localPort)
      return
    }
    if (msg.type === 'error') return this.close(msg.code)
    const job = this.pending
    if (!job) return this.close('lost')
    if (msg.type === 'output') {
      job.stdout += msg.stdout
      job.stderr += msg.stderr
      try { job.progress?.(msg) } catch { this.close('cancelled') }
    } else if (msg.type === 'done') {
      const { exitCode, signal, truncated } = msg
      job.finish({ exitCode, signal, truncated, stdout: job.stdout, stderr: job.stderr,
        durationMs: Date.now() - job.start })
    } else if (msg.type === 'rejected') job.finish(null, 'execRejected')
    else if (msg.type === 'ready') {
      this.authenticated = true
      this.keyType = sshKeyType(msg.loginKeyType)
      job.finish(true)
    }
    else if (msg.type === 'fingerprint') job.finish(msg.value)
    else this.close('lost')
  }

  send(message, signal, timeout, progress) {
    check(!this.closed, 'lost')
    check(!this.pending, 'busy')
    return new Promise((resolve, reject) => {
      const abort = () => this.close('cancelled')
      const timer = setTimeout(() => this.close('timedOut'), timeout)
      this.pending = { start: Date.now(), stdout: '', stderr: '', progress,
        finish: (value, error) => {
          clearTimeout(timer)
          signal?.removeEventListener('abort', abort)
          this.pending = null
          if (error) reject(new SshError(error))
          else resolve(value)
        },
      }
      if (signal?.aborted) return abort()
      signal?.addEventListener('abort', abort, { once: true })
      try { this.worker.postMessage(message) } catch { this.close('worker') }
    })
  }

  open({ host, port, username }, pin, secret, signal, proxy) {
    return this.send({ type: pin ? 'connect' : 'probe', host, port, username, pin, secret, proxy }, signal,
      proxy && proxy.type !== 'direct' ? 33000 : 22000)
  }

  forward(op, rule) {
    check(this.authenticated && !this.closed, 'lost')
    check(this.controls.size < 24, 'busy')
    const request = ++this.serial
    return new Promise((resolve, reject) => {
      // Never leave a listener whose state could not be confirmed.
      const timer = setTimeout(() => this.close('forwardTimeout'), 12500)
      this.controls.set(request, (err, port) => {
        clearTimeout(timer)
        this.controls.delete(request)
        if (err) reject(new SshError(err))
        else resolve(port)
      })
      try { this.worker.postMessage({ type: 'forward', op, request, id: rule.id, rule }) }
      catch { this.close('worker') }
    })
  }

  run({ command, timeoutSec }, signal, progress) {
    return this.send({ type: 'exec', command, limit: progress ? 131072 : 24576 }, signal, timeoutSec * 1000, progress)
  }

  // A fresh MessageChannel isolates the human's keystrokes and raw terminal
  // output from exec results, including when a late packet follows a reopen.
  async openShell(size, signal, onData, onEnd) {
    check(!this.closed && this.authenticated, 'lost')
    check(!this.terminal, 'shellBusy')
    check(!signal?.aborted, 'cancelled')
    check(typeof onData === 'function' && typeof onEnd === 'function')
    const { cols, rows } = dimensions(size)
    const { port1: port, port2 } = new MessageChannel()
    const id = ++this.serial
    const term = this.terminal = { port, bytes: 0, writes: [], open: false }
    return new Promise((resolve, reject) => {
      const abort = () => term.stop('cancelled')
      const timeout = setTimeout(() => term.stop('timedOut'), 10000)
      const detach = () => {
        clearTimeout(timeout)
        signal?.removeEventListener('abort', abort)
      }
      term.stop = code => {
        if (this.terminal !== term) return
        this.terminal = null
        detach()
        clearTimeout(term.resizeTimer)
        // Open/close control messages share FIFO ordering even across ports.
        if (!this.closed) this.worker.postMessage({ type: 'shellClose', id })
        port.close()
        for (const write of term.writes) write.reject(new SshError('shellClosed'))
        if (!term.open) return reject(new SshError(code))
        try { onEnd() } catch { /* never let a presentation callback kill exec */ }
      }
      signal?.addEventListener('abort', abort, { once: true })
      port.once('close', () => term.stop('shellRejected'))
      port.on('message', async msg => {
        if (this.terminal !== term) return
        if (msg.type === 'open') {
          detach()
          term.open = true
          resolve(true)
        } else if (msg.type === 'written') {
          term.bytes -= msg.bytes
          term.writes.shift().resolve()
        } else if (msg.type === 'data' && term.open) {
          try {
            await onData(msg.text)
            if (this.terminal === term) port.postMessage({ type: 'ack' })
          } catch { term.stop('cancelled') }
        } else term.stop('shellRejected')
      })
      try { this.worker.postMessage({ type: 'shellOpen', id, cols, rows, port: port2 }, [port2]) }
      catch { port2.close(); term.stop('worker') }
    })
  }

  shellInput(text) {
    const term = this.terminal
    check(term?.open, 'shellClosed')
    check(typeof text === 'string' && text.length > 0)
    const bytes = Buffer.byteLength(text)
    check(bytes <= SHELL_INPUT_BYTES, 'tooLarge')
    check(term.bytes + bytes <= 65536 && term.writes.length < 128, 'busy')
    const written = Promise.withResolvers()
    term.port.postMessage({ type: 'input', text })
    term.bytes += bytes
    term.writes.push(written)
    return written.promise
  }

  shellResize(size) {
    const term = this.terminal
    check(term?.open, 'shellClosed')
    term.size = dimensions(size)
    term.resizeTimer ??= setTimeout(() => {
      term.resizeTimer = undefined
      if (this.terminal === term) term.port.postMessage({ type: 'resize', ...term.size })
    }, 20)
  }

  closeShell() { this.terminal?.stop('cancelled') }

  close(code = 'cancelled') {
    if (this.closed) return this.termination
    this.closed = true
    for (const done of this.controls.values()) done('forwardClosed')
    this.onForward = undefined
    this.pending?.finish(null, code)
    this.termination = this.worker.terminate().catch(() => {})
    this.terminal?.stop(code)
    this.onClose(code)
    return this.termination
  }
}
