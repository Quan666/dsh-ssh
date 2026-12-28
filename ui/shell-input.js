import { SHELL_INPUT_BYTES } from '../lib/protocol.js'

// Keep xterm from turning Ctrl+V into ^V, but leave the browser's native
// paste action enabled. Only fall back to a clipboard read if the matching
// keyup arrives without a paste event (some hosts omit it for Shift+Insert).
export function shellPasteHandlers({ mac, ready, insert, readText, unavailable }) {
  let pending
  const cancel = () => { pending = undefined }
  function keydown(e) {
    if (!e.repeat) cancel()
    if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.altKey || !ready()) return
    const modifier = mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey
    const v = modifier && (e.key.toLowerCase() === 'v' || (e.code === 'KeyV' && !/^[ -~]$/.test(e.key)))
    const shiftInsert = e.shiftKey && !e.ctrlKey && !e.metaKey && e.key === 'Insert'
    if (!v && !shiftInsert) return
    e.stopImmediatePropagation()
    if (e.repeat || !e.isTrusted) { e.preventDefault(); return }
    pending = { key: e.code || e.key.toLowerCase() }
  }
  function paste(e) {
    e.preventDefault(); e.stopImmediatePropagation()
    cancel()
    const text = e.clipboardData?.getData('text/plain')
    if (text && ready()) insert(text)
  }
  async function keyup(e) {
    const request = pending
    if (!request || !e.isTrusted || request.key !== (e.code || e.key.toLowerCase())) return
    if (e.defaultPrevented || e.isComposing || !ready()) return cancel()
    request.key = null
    let text
    try { text = await readText() }
    catch {
      if (pending !== request) return
      cancel()
      if (ready()) unavailable()
      return
    }
    if (pending !== request) return
    cancel()
    if (text && ready()) insert(text)
  }
  return { keydown, keyup, paste, cancel }
}

// Frame xterm's output, not the clipboard: bracketed paste and newline
// conversion must happen once. encodeInto only consumes whole code points.
function* shellInputFrames(text) {
  if (text.length * 3 <= SHELL_INPUT_BYTES) { yield text; return }
  const encoder = new TextEncoder(), buffer = new Uint8Array(SHELL_INPUT_BYTES)
  while (text) {
    // Include one lookahead unit in case the boundary falls inside a pair.
    const { read } = encoder.encodeInto(text.slice(0, SHELL_INPUT_BYTES + 1), buffer)
    yield text.slice(0, read)
    text = text.slice(read)
  }
}

// A paste belongs to the original PTY, not the visible pane. A remount waits
// for its own writes before reading the initial input sequence. Never retry.
export function createShellInputs(write) {
  const active = new Map()
  function cancel(shellId) {
    const job = active.get(shellId)
    if (!job) return
    active.delete(shellId)
    job.pending = ''
    job.controller.abort()
  }
  async function drain(job, inputSeq) {
    const { target, controller: { signal } } = job
    try {
      await new Promise(resolve => setTimeout(resolve, 8)) // coalesce keystrokes
      while (job.pending) {
        const frames = shellInputFrames(job.pending)
        job.pending = ''
        for (const text of frames) {
          signal.throwIfAborted()
          await write({ ...target, inputSeq, text }, signal)
          inputSeq++
        }
      }
      signal.throwIfAborted()
      return inputSeq
    } finally {
      if (active.get(target.shellId) === job) active.delete(target.shellId)
    }
  }
  return {
    current: shellId => active.get(shellId)?.done,
    send({ terminalId, generation, shellId }, inputSeq, text) {
      const current = active.get(shellId)
      if (current) { current.pending += text; return current.done }
      const job = { target: { terminalId, generation, shellId }, pending: text, controller: new AbortController() }
      active.set(shellId, job)
      job.done = drain(job, inputSeq)
      return job.done
    },
    cancel,
    retain(terminals) {
      for (const [id, { target }] of active) {
        if (!terminals.some(e => e.state === 'online' && e.shellId === id && e.terminalId === target.terminalId &&
          e.generation === target.generation)) cancel(id)
      }
    },
  }
}
