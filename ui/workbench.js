// A slot contains only a terminal id, never a host, a secret or an implicit
// command target. The actual command, PTY and port calls use the live entry.
export function terminalLayout() {
  return { slots: [null], selected: 0, axis: 'rows', ratio: 50, zoom: false }
}

export function showTerminal(layout, id, slot = layout.selected) {
  if (!id) return layout
  const index = layout.slots.indexOf(id)
  if (index >= 0) return { ...layout, selected: index }
  const slots = [...layout.slots]
  const selected = Math.min(slot, slots.length - 1)
  slots[selected] = id
  return { ...layout, slots, selected }
}

// Capture the placement *before* login. A late result cannot displace a new
// occupant or steal selection from a sibling the user has returned to.
export function placeConnected(layout, origin, id) {
  if (layout.slots.includes(id)) return layout
  if (origin.slots !== layout.slots) return layout
  const next = showTerminal(layout, id, origin.selected)
  return { ...next, selected: layout.selected }
}

export function splitTerminal(layout, axis) {
  if (layout.slots.length === 2) return { ...layout, axis, zoom: false }
  return { slots: [layout.slots[0], null], selected: 1, axis, ratio: 50, zoom: false }
}

// Older v3 hosts forbid edits while connected and omit profileRevision.
// New hosts only advance this revision for a compatible login and proxy.
export function profileMatchesTerminal(p, entry) {
  return !!p?.id && p.id === entry?.profileId &&
    (entry.profileRevision === undefined || entry.profileRevision === p.revision)
}

export function terminalLoginProfile(profiles, entry, endpoint) {
  const p = profiles.find(item => profileMatchesTerminal(item, entry))
  return p?.pin && endpoint(p) === entry.target ? p : null
}

// Splitting is the only gesture that may start a sibling login. Never use
// the host focus hint, another profile at the same address, or a PTY id.
export function splitLogin({ board, terminals, profiles }, endpoint) {
  if (board.slots.length !== 1) return null
  const id = board.slots[board.selected]
  const entry = id && terminals.find(e => e.terminalId === id)
  if (entry?.state !== 'online' || !entry.profileId) return null
  const profile = terminalLoginProfile(profiles, entry, endpoint)
  if (!profile) return null
  // A manual login may have used a different password or private key even
  // when this profile also has a saved credential.
  return { profile, reusable: entry.reusable === true && profile.saved === true }
}

export function mergeTerminals(layout) {
  return { ...terminalLayout(), slots: [layout.slots[layout.selected] || layout.slots.find(Boolean) || null] }
}

export function clampSplit(ratio) {
  return Math.min(80, Math.max(20, Math.round(ratio)))
}

// Only the flexible area shared by the log and textarea counts. Headers,
// feedback, the grip and the status line have already taken their space.
export function commandBounds(space) {
  const min = 32
  return { min, max: Math.max(min, Math.min(320, Math.floor(space * .6), Math.floor(space) - 62)) }
}

// A top-edge drag grows the input as the pointer moves UP. Key presses move
// the same edge by one line. Ignore unrelated keys (notably Tab).
export function commandHeight({ min, max }, height = min, move = 0) {
  if (move === 'Home' || move === 'Enter') return min
  if (move === 'End') return max
  const dy = move === 'ArrowUp' ? -18 : move === 'ArrowDown' ? 18 : move
  if (Number.isFinite(dy)) return Math.max(min, Math.min(max, Math.round(height - dy)))
}

export function reconcileTerminals(board, terminals) {
  const live = new Set(terminals.map(e => e.terminalId))
  const focus = terminals.find(e => e.focused)?.terminalId
  const kept = board.slots.filter(id => !id || live.has(id))
  if (kept.length !== board.slots.length) {
    const survivor = kept.find(Boolean)
    return { ...terminalLayout(), slots: [survivor || focus || terminals[0]?.terminalId || null] }
  }
  // A long poll, resize, port event, or reconnect must not fill an empty
  // split, change the target under the cursor or transfer another draft.
  if (board.slots.length === 1 && !board.slots[0] && terminals.length) return showTerminal(board, focus || terminals[0].terminalId)
  return board
}

export function terminalKey(entry) { return entry.terminalId + ':' + entry.generation }

export function reconcileViews(views, terminals) {
  const next = {}
  for (const entry of terminals) {
    if (entry.state !== 'online') continue
    const key = terminalKey(entry)
    const view = views[key]
    if (view === 'ports' || (entry.shellId && entry.shellId === view)) next[key] = view
  }
  return next
}

// Cancelling a file picker (or reselecting the same file) bubbles a cancel
// event from the input. Only the dialog's own cancel, e.g. Esc, dismisses it.
export function handleDialogCancel(event, busy, close) {
  if (event.target !== event.currentTarget) return
  event.preventDefault()
  if (!busy) close()
}

// Switching back from the manager may require a render before DSH adopts
// the selected conversation's sidebar store. Never open in a different chat.
export function sidebarOpener(sidebar, kind, frame = requestAnimationFrame, cancel = cancelAnimationFrame) {
  let handle, disposed = false
  function open(session) {
    if (disposed) return
    if (handle !== undefined) cancel(handle)
    let tries = 0
    function reveal() {
      handle = undefined
      const current = sidebar.mounted.getSnapshot()
      if (disposed || (current !== undefined && current !== session)) return
      if (current === session) {
        const tabs = sidebar.tabsIn(session)
        const active = sidebar.active()
        const held = active?.kind === kind ? active : tabs.find(tab => tab.kind === kind)
        if (held) {
          if (!sidebar.isExpanded()) sidebar.toggleExpanded()
          sidebar.focus(held.id)
        } else sidebar.openTab(kind)
      } else if (++tries < 12) handle = frame(reveal)
    }
    handle = frame(reveal)
  }
  open.dispose = () => { disposed = true; if (handle !== undefined) cancel(handle) }
  return open
}
