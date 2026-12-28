import test from 'node:test'
import assert from 'node:assert/strict'
import { SHELL_INPUT_BYTES } from '../lib/protocol.js'
import { createShellInputs, shellPasteHandlers } from '../ui/shell-input.js'

const a = { terminalId: 'a', generation: 1, shellId: 'shell-a' }
const b = { terminalId: 'b', generation: 1, shellId: 'shell-b' }

const ctrlV = { key: 'v', code: 'KeyV', ctrlKey: true }
function shortcut(keys = ctrlV) {
  return { isTrusted: true, stopImmediatePropagation() { this.stopped = true },
    preventDefault() { this.defaultPrevented = true }, ...keys }
}
function pasteEvent(text) {
  return shortcut({ clipboardData: { getData(type) { assert.equal(type, 'text/plain'); return text } } })
}

test('shell paste shortcuts leave native paste enabled and insert just once, including on key repeat', async () => {
  for (const keys of [ctrlV, { ...ctrlV, key: 'V', shiftKey: true }, { key: 'Insert', shiftKey: true },
    { key: 'v', code: 'KeyV', metaKey: true }]) {
    const inserted = [], text = '多行\n\t🧪'.repeat(5000)
    const handlers = shellPasteHandlers({ mac: !!keys.metaKey, ready: () => true,
      insert: data => inserted.push(data), readText: assert.fail, unavailable: assert.fail })
    const down = shortcut(keys), paste = pasteEvent(text), repeat = shortcut({ ...keys, repeat: true })
    handlers.keydown(down)
    assert.ok(down.stopped && !down.defaultPrevented)
    handlers.paste(paste)
    assert.ok(paste.stopped && paste.defaultPrevented)
    handlers.keydown(repeat)
    assert.ok(repeat.stopped && repeat.defaultPrevented)
    await handlers.keyup(shortcut(keys))
    assert.deepEqual(inserted, [text])
  }
})

test('missing native paste falls back once; a denied clipboard read leaves menu paste usable', async () => {
  const inserted = []
  let reads = 0, errors = 0
  const handlers = shellPasteHandlers({ ready: () => true, insert: text => inserted.push(text),
    readText() { if (++reads > 1) throw Error('denied'); return 'one\ntwo' }, unavailable: () => ++errors })
  handlers.keydown(shortcut())
  await handlers.keyup(shortcut({ key: 'Control', code: 'ControlLeft' }))
  assert.equal(reads, 0)
  await handlers.keyup(shortcut())
  await handlers.keyup(shortcut())
  assert.equal(reads, 1)
  handlers.keydown(shortcut())
  await handlers.keyup(shortcut())
  assert.equal(errors, 1)
  handlers.paste(pasteEvent('menu'))
  assert.deepEqual(inserted, ['one\ntwo', 'menu'])
})

test('late clipboard text cannot follow focus, a new key, a closed shell, or native paste', async () => {
  for (const reason of ['blur', 'key', 'close', 'paste']) {
    const reading = Promise.withResolvers(), inserted = []
    let ready = true
    const handlers = shellPasteHandlers({ ready: () => ready, insert: text => inserted.push(text),
      readText: () => reading.promise, unavailable: assert.fail })
    handlers.keydown(shortcut())
    const done = handlers.keyup(shortcut())
    if (reason === 'blur') handlers.cancel()
    if (reason === 'key') handlers.keydown(shortcut({ key: 'Enter' }))
    if (reason === 'close') ready = false
    if (reason === 'paste') handlers.paste(pasteEvent('native'))
    reading.resolve('late')
    await done
    assert.deepEqual(inserted, reason === 'paste' ? ['native'] : [])
  }
})

test('shell leaves unrelated keys and IME alone; untrusted or unfocused events never read the clipboard', async () => {
  for (const keys of [{ key: 'v' }, { key: 'c', ctrlKey: true }, { key: 'Insert' }, { ...ctrlV, altKey: true },
    { ...ctrlV, isComposing: true }, { ...ctrlV, defaultPrevented: true }, { ...ctrlV, mac: true },
    { ...ctrlV, metaKey: true }, { ...ctrlV, paused: true }, { ...ctrlV, isTrusted: false }]) {
    const handlers = shellPasteHandlers({ mac: keys.mac, ready: () => !keys.paused,
      insert: assert.fail, readText: assert.fail, unavailable: assert.fail })
    const down = shortcut(keys)
    handlers.keydown(down)
    if (down.isTrusted) assert.ok(!down.stopped)
    await handlers.keyup(shortcut(keys))
  }
})

test('PTY paste stays in its shell across view changes and precedes later keystrokes', { timeout: 3000 }, async () => {
  const frames = [], started = Promise.withResolvers(), resume = Promise.withResolvers()
  const inputs = createShellInputs(async frame => {
    frames.push(frame)
    if (frame.inputSeq === 5) { started.resolve(); await resume.promise }
  })
  const text = 'x'.repeat(SHELL_INPUT_BYTES) + '中\r\t🧪'
  const done = inputs.send(a, 5, text)
  await started.promise
  inputs.retain([{ ...b, state: 'online', focused: true }, { ...a, state: 'online', focused: false }])
  assert.equal(inputs.current(a.shellId), done)
  assert.equal(inputs.send(a, 5, '\r'), done)
  assert.equal(await inputs.send(b, 0, 'other'), 1)
  assert.equal(frames.length, 2)
  resume.resolve()
  assert.equal(await done, 8)
  assert.equal(inputs.current(a.shellId), undefined)
  assert.deepEqual(frames, [
    { ...a, inputSeq: 5, text: 'x'.repeat(SHELL_INPUT_BYTES) }, { ...b, inputSeq: 0, text: 'other' },
    { ...a, inputSeq: 6, text: '中\r\t🧪' }, { ...a, inputSeq: 7, text: '\r' },
  ])
})

test('PTY paste stops on a changed generation, lock or write failure without replay', { timeout: 3000 }, async () => {
  for (const reason of ['reconnect', 'lock', 'error']) {
    const frames = []
    const inputs = createShellInputs(async frame => {
      frames.push(frame)
      if (reason === 'error') throw new Error('staleInput')
      inputs.retain(reason === 'lock' ? [] : [{ ...a, state: 'online', generation: 2 }])
    })
    await assert.rejects(inputs.send(a, 0, '行'.repeat(20000)),
      reason === 'error' ? { message: 'staleInput' } : { name: 'AbortError' })
    assert.equal(frames.length, 1)
    assert.equal(inputs.current(a.shellId), undefined)
  }
})
