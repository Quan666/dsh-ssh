import test from 'node:test'
import assert from 'node:assert/strict'
import { feedStep, feedStatus, feedLibrary, feedBoundary } from '../ui/feed-model.js'

const entry = { terminalId: 'a', profileId: 'p', profileRevision: 'r', generation: 1, state: 'online',
  name: 'a', number: 1, target: 'example', focused: true, busy: false, shellId: 's', inputSeq: 1, forwards: [] }
const status = { revision: 'boot:10', unlocked: true, catalogVersion: 'boot:1:1', connected: 1, terminals: [entry] }
const full = { ...status, profiles: [{ id: 'p', revision: 'r', pin: null, lastUsed: 0 }],
  keys: [{ id: 'k', revision: 'r', uses: 0 }], folders: ['f'], timeoutSec: 75 }
const current = feedStatus({}, full, 60)

test('boot and vault generation fence drafts even when a watch missed the locked interval', () => {
  assert.equal(feedBoundary(current, 'boot:9', full), false)
  assert.equal(feedBoundary(current, 'old:10', full), true)
  assert.equal(feedBoundary(current, 'boot:9', { ...full, catalogVersion: 'boot:2:1' }), true)
  assert.equal(feedBoundary(current, 'boot:9', { ...full, catalogVersion: 'boot:1:2' }), false)
  assert.equal(feedStep(current, 'old:10', status, 'watch'), 'list')
})

test('idle and stale watches cannot replay an older status over an action, lock or newer selection', () => {
  for (const source of ['watch', 'list', 'action']) {
    assert.equal(feedStep(current, 'boot:12', full, source), 'skip')
  }
  assert.equal(feedStep(current, 'boot:10', status, 'watch'), 'skip')
  assert.equal(feedStep(current, 'boot:10', full, 'list'), 'accept')
  assert.equal(feedStep(current, 'boot:10', { ...status, unlocked: false }, 'watch'), 'accept')
  assert.equal(feedStep(current, 'boot:10', { ...status, terminals: [{ ...entry, inputSeq: 2 }] }, 'watch'), 'accept')
  assert.equal(feedStep(current, 'boot:9', full, 'action'), 'accept')
  assert.equal(feedStep(current, 'new:1', full, 'action'), 'list')
  assert.equal(feedStep(current, 'old:44', full, 'list'), 'accept')
  assert.equal(feedStep({ ...current, error: 'internal' }, 'boot:9', full, 'action'), 'list')
})

test('only a changed or unavailable catalog needs a list; repeated full snapshots keep collection identities', () => {
  const next = { ...status, revision: 'boot:11', catalogVersion: 'boot:1:2' }
  assert.equal(feedStep(current, status.revision, next, 'watch'), 'list')
  assert.equal(feedStep(current, status.revision, { ...status, publicVersion: 1 }, 'watch'), 'list')
  assert.equal(feedStep(current, status.revision, { ...full, ...next }, 'action'), 'accept')
  assert.equal(feedStep({ ...current, unlocked: false }, 'boot:9', status, 'watch'), 'list')
  assert.equal(feedStatus(current, structuredClone(full), 60), null)
  const changed = feedStatus(current, { ...structuredClone(full), ...next, timeoutSec: 80, autoReconnect: false }, 60)
  for (const field of ['profiles', 'folders', 'keys', 'terminals']) assert.equal(changed[field], current[field])
  assert.equal(changed.timeoutSec, 80)
  assert.equal(current.autoReconnect, true)
  assert.equal(changed.autoReconnect, false)
  assert.equal(feedStatus(changed, next, 60), null)
  assert.equal(feedStatus(changed, { ...next, unlocked: false, catalogVersion: null }, 60).autoReconnect, true)
  const update = structuredClone(full)
  update.profiles[0].pin = 'new'
  update.keys[0].uses++
  const refreshed = feedStatus(current, update, 60)
  assert.equal(refreshed.profiles[0].pin, 'new')
  assert.equal(refreshed.keys[0].uses, 1)
})

test('streaming output does not publish snapshots, but the sidebar retains input, PTY and port updates', () => {
  const library = feedLibrary(null, current)
  for (let i = 1; i < 501; i++) {
    const packet = { ...status, revision: 'boot:' + (10 + i), terminals: [{ ...entry, lastEvent: i }] }
    assert.equal(feedStatus(current, packet, 60), null)
  }
  for (const diff of [{ inputSeq: 2 }, { shellId: 'new' }, { forwards: [{ bound: 1500 }] }, { interruption: { outcomeUnknown: true } }]) {
    const terminals = [{ ...entry, ...diff }]
    const updated = feedStatus(current, { ...status, terminals }, 60)
    assert.deepEqual(updated.terminals, terminals)
    assert.equal(updated.profiles, current.profiles)
    assert.equal(feedLibrary(library, updated), library)
  }
  for (const diff of [{ state: 'offline' }, { focused: false }, { generation: 2 }, { busy: true }, { profileRevision: 'new' }, { keyType: 'RSA' }]) {
    assert.notEqual(feedLibrary(library, { ...current, terminals: [{ ...entry, ...diff }] }), library)
  }
  assert.notEqual(feedLibrary(library, { ...current, connected: 2 }), library)
})

test('locking clears the catalog and terminal metadata; action results never enter shared state', () => {
  const response = { ...full, selected: 'p', selectedKey: 'k', reusedKey: true, imported: 1, terminalId: 'a' }
  const state = feedStatus({}, response, 60)
  for (const field of ['selected', 'selectedKey', 'reusedKey', 'imported', 'terminalId']) assert.ok(!(field in state))
  assert.equal(response.selectedKey, 'k')
  const locked = feedStatus(state, { unlocked: false, catalogVersion: null }, 60)
  for (const field of ['profiles', 'keys', 'folders', 'terminals']) assert.deepEqual(locked[field], [])
  assert.equal(locked.timeoutSec, 60)
  assert.equal(locked.connected, undefined)
  assert.equal(feedStatus(locked, full, 60).profiles, full.profiles)
})
