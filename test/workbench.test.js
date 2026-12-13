import test from 'node:test'
import assert from 'node:assert/strict'
import { terminalLayout, showTerminal, splitTerminal, splitLogin, profileMatchesTerminal, terminalLoginProfile, mergeTerminals, reconcileTerminals, terminalKey,
  reconcileViews, clampSplit, sidebarOpener, placeConnected, commandBounds, commandHeight, handleDialogCancel } from '../ui/workbench.js'

const entry = (terminalId, focused = false, generation = 1) => ({ terminalId, focused, generation, state: 'online', shellId: `pty-${terminalId}` })

test('a split reserves one empty slot and keeps distinct terminals when rotated', () => {
  const initial = reconcileTerminals(terminalLayout(), [entry('A', true)])
  const two = splitTerminal(initial, 'rows')
  assert.deepEqual(initial.slots, ['A'])
  assert.deepEqual(two.slots, ['A', null])
  assert.equal(reconcileTerminals(two, [entry('A', true)]), two)
  const b = placeConnected(reconcileTerminals(two, [entry('A'), entry('B', true)]), two, 'B')
  assert.deepEqual(b.slots, ['A', 'B'])
  assert.equal(b.selected, 1)
  const rotated = splitTerminal(b, 'columns')
  assert.deepEqual(rotated.slots, ['A', 'B'])
  assert.equal(rotated.axis, 'columns')
  assert.equal(showTerminal(rotated, 'A', 1).selected, 0)
  assert.deepEqual(showTerminal(rotated, 'A', 1).slots, ['A', 'B'])
  assert.deepEqual(mergeTerminals(rotated).slots, ['B'])
  assert.deepEqual(mergeTerminals(two).slots, ['A'])
  assert.deepEqual([-34, 0, 36.2, 91].map(clampSplit), [20, 20, 36, 80])
})

test('only the selected online profile can supply a fresh connection, never a PTY or the host focus hint', () => {
  const endpoint = p => p.address
  const profile = { id: 'profile-2', saved: true, pin: 'pinned', address: 'one' }
  const a = { ...entry('A'), profileId: profile.id, target: profile.address, reusable: true, busy: true }
  const b = { ...entry('B', true), profileId: 'profile-1', target: profile.address, reusable: true }
  const board = showTerminal(terminalLayout(), 'A')
  const state = { board, terminals: [b, a], profiles: [{ ...profile, id: b.profileId }, profile] }
  assert.deepEqual(splitLogin(state, endpoint), { profile, reusable: true })
  for (const axis of ['rows', 'columns']) {
    const split = splitTerminal(board, axis)
    assert.equal(splitLogin({ ...state, board: split }, endpoint), null)
    const filled = placeConnected(split, split, 'C')
    assert.equal(splitLogin({ ...state, board: filled }, endpoint), null)
    assert.equal(splitLogin({ ...state, board: { ...filled, selected: 0, zoom: true } }, endpoint), null)
    assert.deepEqual(reconcileViews({ 'A:1': a.shellId }, [a, entry('C')]), { 'A:1': a.shellId })
  }
})

test('a split prompts again after temporary credentials; unavailable or mismatched selections keep the picker', () => {
  const endpoint = p => p.address
  const profile = { id: 'profile', saved: true, pin: 'pinned', address: 'one' }
  const terminal = { ...entry('A'), target: profile.address, profileId: profile.id, reusable: false }
  const state = { board: showTerminal(terminalLayout(), 'A'), terminals: [terminal], profiles: [profile] }
  const plan = diff => splitLogin({ ...state, ...diff }, endpoint)
  assert.deepEqual(plan({}), { profile, reusable: false })
  assert.equal(plan({ terminals: [{ ...terminal, reusable: undefined }] }).reusable, false)
  assert.equal(plan({ terminals: [{ ...terminal, reusable: true }], profiles: [{ ...profile, saved: false }] }).reusable, false)
  for (const status of ['waiting', 'offline', 'reconnecting']) {
    assert.equal(plan({ terminals: [{ ...terminal, state: status }] }), null)
  }
  assert.equal(plan({ board: terminalLayout() }), null)
  assert.equal(plan({ terminals: [] }), null)
  assert.equal(plan({ profiles: [] }), null)
  for (const stale of [{ id: 'other' }, { address: 'other' }, { pin: null }]) {
    assert.equal(plan({ profiles: [{ ...profile, ...stale }] }), null)
  }
})

test('split and reconnect reject detached revisions even at the same address; older v3 hosts still match', () => {
  const endpoint = p => p.address
  const profile = { id: 'p', revision: 'new', saved: true, pin: 'pinned', address: 'one' }
  const terminal = { ...entry('A'), target: 'one', profileId: 'p', profileRevision: 'old', reusable: true }
  const plan = e => splitLogin({ board: showTerminal(terminalLayout(), 'A'), terminals: [e], profiles: [profile] }, endpoint)
  assert.equal(profileMatchesTerminal(null, terminal), false)
  assert.equal(profileMatchesTerminal(profile, null), false)
  assert.equal(profileMatchesTerminal(profile, terminal), false)
  assert.equal(terminalLoginProfile([profile], terminal, endpoint), null)
  assert.equal(plan(terminal), null)
  for (const profileRevision of [profile.revision, undefined]) {
    const current = { ...terminal, profileRevision }
    assert.equal(profileMatchesTerminal(profile, current), true)
    assert.equal(terminalLoginProfile([profile], current, endpoint), profile)
    assert.deepEqual(plan(current), { profile, reusable: true })
    for (const change of [{ pin: null }, { id: 'other' }, { address: 'other' }]) {
      assert.equal(terminalLoginProfile([{ ...profile, ...change }], current, endpoint), null)
    }
  }
})

test('dragging the command grip up adds height, down subtracts; keys and reset obey the same bounds', () => {
  const bounds = commandBounds(300)
  assert.deepEqual(bounds, { min: 32, max: 180 })
  assert.equal(commandHeight(bounds), 32)
  assert.equal(commandHeight(bounds, 32, -72), 104)
  assert.equal(commandHeight(bounds, 104, 38), 66)
  assert.equal(commandHeight(bounds, 104, -500), 180)
  assert.equal(commandHeight(bounds, 104, 500), 32)
  assert.deepEqual(['ArrowUp', 'ArrowDown', 'Home', 'End', 'Enter', 'Tab'].map(k => commandHeight(bounds, 80, k)),
    [98, 62, 32, 180, 32, undefined])
})

test('resize preserves activity space in a small pane and restores preferred height when space returns', () => {
  const preferred = 212
  assert.equal(commandHeight(commandBounds(0), preferred), 32)
  assert.equal(commandHeight(commandBounds(94), preferred), 32)
  assert.equal(commandHeight(commandBounds(115), preferred), 53)
  assert.equal(commandHeight(commandBounds(500), preferred), preferred)
  for (let space = 94; space < 1000; space += 5) {
    const { min, max } = commandBounds(space)
    assert.ok(min <= max && max <= 320 && max <= space * .6 && space - max >= 62)
  }
})

test('switches affect one split, focus-only updates do not swap panes and closing a split preserves its sibling', () => {
  const board = showTerminal(splitTerminal(showTerminal(terminalLayout(), 'A'), 'rows'), 'B')
  const selected = [entry('A', true), entry('B'), entry('C')]
  const a = reconcileTerminals(showTerminal(board, 'A'), selected)
  assert.equal(a.selected, 0)
  assert.deepEqual(a.slots, ['A', 'B'])
  const c = reconcileTerminals(showTerminal(a, 'C'), [entry('A'), entry('B'), entry('C', true)])
  assert.deepEqual(c.slots, ['C', 'B'])
  assert.deepEqual(reconcileTerminals(c, [entry('B', true), entry('A')]).slots, ['B'])
  assert.deepEqual(reconcileTerminals(board, []).slots, [null])
})

test('an in-flight login fills its original empty split or stays in the strip without displacing the selected terminal', () => {
  const original = splitTerminal(showTerminal(terminalLayout(), 'A'), 'columns')
  const moved = showTerminal(original, 'A')
  const watched = reconcileTerminals(moved, [entry('A'), entry('C', true)])
  assert.deepEqual(watched.slots, ['A', null])
  const result = placeConnected(watched, original, 'C')
  assert.deepEqual(result.slots, ['A', 'C'])
  assert.equal(result.selected, 0)
  const filled = showTerminal(original, 'B')
  assert.equal(placeConnected(filled, original, 'C'), filled)
  const merged = mergeTerminals(original)
  assert.equal(placeConnected(merged, original, 'C'), merged)
  const reopened = splitTerminal(merged, 'columns')
  assert.equal(placeConnected(reopened, original, 'C'), reopened)
  const rotated = splitTerminal(moved, 'rows')
  assert.deepEqual(placeConnected(rotated, original, 'C'), { ...rotated, selected: 0, slots: ['A', 'C'] })
})

test('shell and port views are isolated by connection generation, shell identity and live state', () => {
  const a = entry('A'), b = entry('B')
  const views = { [terminalKey(a)]: a.shellId, [terminalKey(b)]: 'ports' }
  assert.deepEqual(reconcileViews(views, [a, b]), views)
  assert.deepEqual(reconcileViews(views, [{ ...a, shellId: 'new' }, b]), { 'B:1': 'ports' })
  assert.deepEqual(reconcileViews(views, [entry('A', true, 2), { ...b, state: 'reconnecting' }]), {})
  assert.deepEqual(reconcileViews(views, []), {})
})

test('file picker cancellation leaves the parent open; only an idle dialog handles its own Escape', () => {
  const dialog = Symbol('dialog'), picker = Symbol('file input')
  const actions = []
  const cancel = (target, busy) => handleDialogCancel({ target, currentTarget: dialog,
    preventDefault: () => actions.push('prevent') }, busy, () => actions.push('close'))
  cancel(picker, false)
  cancel(picker, true)
  assert.deepEqual(actions, [])
  cancel(dialog, true)
  assert.deepEqual(actions, ['prevent'])
  cancel(dialog, false)
  assert.deepEqual(actions, ['prevent', 'prevent', 'close'])
})

test('sidebar navigation waits for its own session, reveals an existing tab and never takes over a different session', () => {
  let current, frame, tab = { kind: 'guide', id: 'g' }
  const changes = []
  const open = sidebarOpener({ mounted: { getSnapshot: () => current }, tabsIn: () => [tab], active: () => tab,
    openTab: (...args) => changes.push(args), isExpanded: () => false, toggleExpanded: () => changes.push('expanded'),
    focus: id => changes.push(id) }, 'ssh', fn => { frame = fn; return 1 }, () => { frame = null })
  open('chat'); frame(); assert.deepEqual(changes, [])
  current = 'elsewhere'; frame(); assert.deepEqual(changes, [])
  current = 'chat'; open('chat'); frame()
  assert.deepEqual(changes, [['ssh']])
  tab = { kind: 'ssh', id: 'existing' }; open('chat'); frame()
  assert.deepEqual(changes.slice(1), ['expanded', 'existing'])
  open('chat'); open.dispose(); assert.equal(frame, null)
})
