// Only one live renderer per chat. A second DSH pane may open the same page
// via its guide, but must not write to / resize the same PTY concurrently.
function SidebarTerminal({ t, sessionId, pool, manage, useTabInfo, useDocumentPortal, useTheme }) {
  const { tab } = useTabInfo()
  const [state, feed] = useFeed(pool, sessionId)
  const theme = useTheme(snapshot => snapshot.revision)
  const Portal = useDocumentPortal()
  const owner = useRef(Symbol('terminal-view'))
  const claim = () => feed.patch({ renderer: owner.current })
  useLayoutEffect(() => {
    if (!tab.visible) return
    if (!feed.get().renderer) claim()
    return () => {
      if (feed.get().renderer === owner.current) feed.patch({ renderer: null })
    }
  }, [tab.visible, feed])
  useEffect(() => {
    if (tab.visible && !state.renderer && !feed.get().renderer) claim()
  }, [state.renderer, tab.visible, feed])
  useEffect(() => tab.actions.bindCommands({ refresh: feed.refresh }), [feed, tab.actions])
  if (!tab.visible) return null
  return h('section', { ...guard, className: 'ss ss-workbench', 'aria-label': t('board') }, h('style', null, css),
    state.renderer === owner.current ? h(TerminalWorkspace, { t, theme, feed, state, manage, Portal, requested: tab.navigation.revision > 0 }) :
      state.renderer && h('div', { className: 'ss-noMatch' }, button(withIcon('rail', t('showHere')), claim, 'ss-ghost')))
}

function SplitHandle({ t, board, update }) {
  const across = board.axis === 'columns'
  const drag = useRef(null)
  const resize = value => update({ ratio: clampSplit(value) })
  return h('div', { className: 'ss-sash', role: 'separator', tabIndex: 0,
    'aria-label': t('resizePanes'), 'aria-orientation': across ? 'vertical' : 'horizontal',
    'aria-valuenow': board.ratio, 'aria-valuemin': 20, 'aria-valuemax': 80,
    onPointerDown(e) {
      if (e.button !== 0) return
      e.preventDefault(); e.stopPropagation()
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { id: e.pointerId, bounds: e.currentTarget.parentElement.getBoundingClientRect() }
    },
    onPointerMove(e) {
      if (drag.current?.id !== e.pointerId) return
      const r = drag.current.bounds
      const fraction = across ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height
      if (Number.isFinite(fraction)) resize(100 * fraction)
    },
    onLostPointerCapture() { drag.current = null }, onDoubleClick() { resize(50) },
    onKeyDown(e) {
      const amount = { ArrowLeft: -5, ArrowRight: 5, ArrowUp: -5, ArrowDown: 5 }[e.key]
      if (!amount && e.key !== 'Home' && e.key !== 'End') return
      e.preventDefault(); e.stopPropagation()
      resize(amount ? board.ratio + amount : e.key === 'Home' ? 20 : 80)
    },
  })
}

function TerminalPicker({ t, state, a, manage, pick }) {
  const view = useLibraryView(state, true)
  const needle = view.q.trim().toLowerCase()
  const others = state.terminals.filter(e => !state.board.slots.includes(e.terminalId) &&
    (!needle || [terminalName(e), e.target, e.terminalId].join(' ').toLowerCase().includes(needle)))
  return h('div', { className: 'ss-picker ss-popover' },
    bar(title(t('newTerminal')), row(ib('menu', t('manage'), manage, a.busy),
      button(withIcon('plus', t('new')), () => a.show('new'), 'ss-small ss-plain', a.busy))),
    state.profiles.length > 0 && h(Fragment, null, searchBox(t, view.q, view.setQ),
      h(Connections, { t, terminals: others, a: { ...a, pick } }), bar(view.tabs(t, a.busy), view.collapse(t)),
      h(ProfileList, { t, state, a, compact: true, controls: view })),
    state.profiles.length === 0 && h('div', { className: 'ss-noMatch' }, icon('server', 26), hint(t('empty')),
      button(withIcon('transfer', t('importProfiles')), () => a.show('backup'), 'ss-ghost', a.busy)))
}

function TerminalWorkspace({ t, theme, state, feed, manage, Portal, requested }) {
  const { terminals, board } = state
  const strip = useRef(null)
  // A restored tab does not grant permission to consult the OS keyring.
  // The picker, guide and explicit unlock control are intentional user actions.
  const gate = useLibrary(state, feed, requested)
  const job = useJob()
  const [picker, setPicker] = useState(false)
  const [opening, setOpening] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [focusError, setFocusError] = useState('')
  const a = useActions({ t, state, feed, onConnected: () => setPicker(false) })
  const entryFor = id => terminals.find(e => e.terminalId === id)
  const selected = entryFor(board.slots[board.selected])
  const split = board.slots.length === 2
  const login = splitLogin(state, endpoint)
  const splitLabel = key => login ? `${t(key)} · ${t('newTerminal')} · ${selected.target}` : t(key)
  const update = diff => feed.patch({ board: { ...feed.get().board, ...diff } })
  const busy = a.busy || !!job.busy
  const pending = terminals.find(e => terminalKey(e) === confirm)
  const displayed = board.zoom ? [board.selected] : board.slots.map((_, i) => i)

  useLayoutEffect(() => {
    const area = strip.current, tab = area?.querySelector('[aria-pressed=true]')
    if (!tab) return
    const r = area.getBoundingClientRect(), b = tab.getBoundingClientRect()
    if (b.left < r.left) area.scrollLeft += b.left - r.left
    else if (b.right > r.right) area.scrollLeft += b.right - r.right
  }, [selected?.terminalId, terminals.length, gate])
  useEffect(() => { if (!pending) setConfirm(null) }, [pending])
  useEffect(() => { if (gate) setPicker(false) }, [gate])

  function selectPane(i, entry) {
    if (feed.get().board.selected === i && (!entry || entry.focused)) return
    update({ selected: i })
    if (entry) feed.focus(entry.terminalId).catch(e => setFocusError(errCode(e)))
  }
  function pick(entry) {
    setPicker(false)
    feed.show(entry.terminalId)
    feed.focus(entry.terminalId).catch(e => setFocusError(errCode(e)))
  }
  async function divide(axis) {
    // Two rapid clicks can arrive before the new controls paint. Reserve the
    // empty slot synchronously, before useActions snapshots its destination.
    const current = feed.get()
    if (busy || a.dialog || current.board.slots !== board.slots || current.board.selected !== board.selected) return
    const next = splitTerminal(current.board, axis)
    const sibling = splitLogin(current, endpoint)
    feed.patch({ board: next })
    setPicker(false)
    if (!sibling) return
    if (!sibling.reusable) return a.show('connect', sibling.profile, { freshLogin: true })
    setOpening({ slots: next.slots, target: endpoint(sibling.profile) })
    try { await a.start(sibling.profile) }
    finally { setOpening(null) }
  }
  function merge(selected = board.selected) {
    const next = mergeTerminals({ ...board, selected })
    feed.patch({ board: next })
    const id = next.slots[0]
    if (id && !entryFor(id)?.focused) feed.focus(id).catch(e => setFocusError(errCode(e)))
  }
  function disconnect(entry) {
    if (terminalKey(entry) !== confirm && (entry.busy || entry.shellId || entry.forwards?.some(f => f.bound))) {
      setConfirm(terminalKey(entry)); return
    }
    setConfirm(null)
    job.run('working', async signal => {
      await feed.act('disconnect', { terminalId: entry.terminalId, generation: entry.generation }, signal)
    })
  }
  function pane(i) {
    const entry = entryFor(board.slots[i])
    const choose = () => selectPane(i, entry)
    const closePane = split && ib('close', t('closePane'), () => merge(1 - i), busy)
    const zoom = split && ib(board.zoom ? 'less' : 'more', t(board.zoom ? 'smaller' : 'bigger'),
      () => update({ selected: i, zoom: !board.zoom }), busy)
    const closed = !split && !entry && state.closed
    return h('section', { key: entry?.terminalId || 'pick-' + i, className: 'ss-pane' + (board.selected === i ? ' ss-currentPane' : ''),
      'aria-label': entry ? terminalName(entry) : t('chooseTerminal'), onPointerDownCapture: choose, onFocusCapture: choose },
      entry ? h(ConsoleTab, { key: terminalKey(entry), t, entry, state, feed, theme, onDisconnect: () => disconnect(entry), zoom, closePane }) :
        closed ? h(Fragment, null,
          bar(hint(`${terminalName(closed)} · ${t('disconnected')}`), ib('close', t('close'), () => feed.patch({ closed: null }))),
          h(Activity, { t, locale: t('activity'), session: state.session, id: closed.terminalId, displayError: job.setError })) :
          h(Fragment, null, split && h('div', { className: 'ss-blankBar' }, closePane),
            opening?.slots === board.slots ? h('div', { className: 'ss-noMatch' }, icon('ssh', 24), code(opening.target)) :
              h(TerminalPicker, { t, state, a, manage, pick })))
  }
  if (gate) return h('div', { className: 'ss-locked' }, h(Master, { t, state, feed, gate }))
  const visibleSplit = split && !board.zoom
  return h(Fragment, null,
    h('div', { className: 'ss-consoleBar' },
      h('div', { ref: strip, className: 'ss-tabs', role: 'group', 'aria-label': t('terminals') },
        terminals.length ? terminals.map(e => h('button', { type: 'button', key: e.terminalId, className: 'ss-btn ss-tab',
          'aria-pressed': selected === e, onClick: () => pick(e), disabled: busy,
          title: [terminalName(e), e.target, e.terminalId, t(e.busy ? 'running' : e.state)].join(' · ') },
        h('i', { className: 'ss-dot' + (e.busy || e.state !== 'online' ? ' ss-busy' : '') }),
        h('span', null, terminalName(e)))) : h('span', { className: 'ss-tabsLabel' }, t('terminal'))),
      h('div', { className: 'ss-tools' },
        ib('plus', t('newTerminal'), () => {
          if (state.closed) feed.patch({ closed: null })
          else if (!state.profiles.length && !split) a.show('new')
          else setPicker(true)
        }, busy),
        (!split || board.axis !== 'rows') && ib('splitRows', splitLabel('splitBelow'), () => divide('rows'), busy),
        (!split || board.axis !== 'columns') && ib('splitCols', splitLabel('splitRight'), () => divide('columns'), busy),
        split && ib('merge', t('mergePanes'), () => merge(), busy))),
    !a.dialog && !picker && a.message, job.busy && progress(t(job.busy)),
    alertBox((job.error || focusError) && t(job.error || focusError), ib('refresh', t('refresh'), () => {
      job.setError(''); setFocusError(''); feed.refresh()
    })),
    pending && h('div', { className: 'ss-confirm' }, hint(`${terminalName(pending)} · ${pending.target} — ${t('confirmDisconnect')}`, 'ss-warn'),
      row(button(t('cancel'), () => setConfirm(null), 'ss-small'), button(t('disconnect'), () => disconnect(pending), 'ss-small ss-danger', busy))),
    h('div', { className: 'ss-panes' + (visibleSplit ? ' ss-split ss-' + board.axis : ''),
      style: { '--ss-ratio': `${board.ratio}%` } }, pane(displayed[0]), visibleSplit && h(SplitHandle, { t, board, update }), visibleSplit && pane(1)),
    (picker || a.dialog) && h(Portal, null, a.dialog ? a.renderDialog() :
      h(Modal, { t, label: t('chooseTerminal'), busy: a.busy, close: () => setPicker(false) }, a.message,
        h(TerminalPicker, { t, state, a, manage, pick }))))
}
