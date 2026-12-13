function Shortcut({ t, sessionId, useDocumentPortal, pool, manage, openBoard }) {
  const Portal = useDocumentPortal()
  const [state, feed] = useFeed(pool, sessionId, 'library')
  const [open, setOpen] = useState(false)
  const gate = useLibrary(state, feed, open)
  const view = useLibraryView(state, true, open && !gate)
  const anchor = useRef(null)
  const close = () => { setOpen(false); view.clear() }
  const launch = () => { close(); openBoard(sessionId) }
  const a = useActions({ t, state, feed, onConnected: launch, onSaved: view.reveal })
  const { terminals, profiles, folders, error } = state
  const current = terminals.find(x => x.focused) || terminals[0]
  const needle = view.q.trim().toLowerCase()
  const connected = open && needle ? terminals.filter(e => [terminalName(e), e.target, e.terminalId].join(' ').toLowerCase().includes(needle)) : terminals
  const locked = !state.loading && !state.unlocked && !state.canResume && state.configured
  const tooltip = [t('quick'), error ? t('uncertain') : current ? `${terminalName(current)} · ${current.target} · ${current.terminalId} · ${t(current.state)}` : locked ? t('locked') : ''].filter(Boolean).join(' · ')
  const contents = !open || (a.dialog && !gate) ? null : gate ? h(Master, { t, state, feed, gate }) : h(Fragment, null,
    profiles.length + folders.length > 0 && h(Fragment, null, searchBox(t, view.q, view.setQ, true),
      h(Connections, { t, a, terminals: connected }), bar(view.tabs(t, a.busy), view.collapse(t)),
      h('div', { className: 'ss-quickList' }, h(ProfileList, { t, state, a, controls: view, compact: true }))),
    h('div', { className: 'ss-quickFoot' },
      button(withIcon('menu', t('manage')), () => { close(); manage() }, 'ss-ghost', a.busy),
      row(ib('rail', t('showBoard'), launch, a.busy), state.unlocked && ib('lock', t('lock'), a.lock, a.busy),
        button(withIcon('plus', t('new')), () => a.show('new'), 'ss-primary', a.busy))))
  return h(Fragment, null, h('style', null, css),
    h('button', { type: 'button', ref: anchor, className: 'ss-trigger', 'aria-haspopup': 'dialog', 'aria-expanded': open,
      title: tooltip, 'aria-label': 'SSH · ' + tooltip, onClick() { setOpen(true); a.dismiss(); feed.refresh() } },
      icon('ssh', 15), 'SSH', error ? '?' : current ? h(Fragment, null, h('i', { className: current.state === 'online' ? 'ss-dot' : 'ss-dot ss-busy' }),
        h('span', { className: 'ss-current' }, terminalName(current)), terminals.length > 1 && `+${terminals.length - 1}`) :
        !!locked && icon('lock', 12), icon('down', 11)),
    current && h('button', { type: 'button', className: 'ss-trigger ss-showBoard', title: t('showBoard'),
      'aria-label': t('showBoard'), onClick: launch }, icon('rail', 15)),
    open && h(Portal, null, a.dialog && !gate ? a.renderDialog() :
      h(Modal, { t, label: t('quick'), anchor: anchor.current, busy: a.busy, close }, a.message, contents)))
}

function Main({ t, pool, goChat, openBoard, useSessions, useDocumentPortal }) {
  const Portal = useDocumentPortal()
  const session = useSessions(s => {
    const candidates = Object.values(s.byId).filter(item => item.retainedBy?.mainView > 0)
    return candidates.length === 1 ? candidates[0].id : 'manager'
  })
  return h(Manager, { t, session, pool, goChat, openBoard, Portal, key: session })
}

const plugin = {
  inject: ['slots', 'locale', 'layout', 'sidebarRight', 'sidebarRightTabs'],
  apply(ctx) {
    const pool = new Map()
    ctx.effect(() => () => { for (const feed of pool.values()) feed.stop(); pool.clear() })
    for (const [index, locale] of ['zh', 'en'].entries()) {
      const dict = Object.fromEntries(Object.entries(words).map(([k, pair]) => [k, pair[index]]))
      ctx.effect(() => ctx.locale.register(ns, locale, dict))
    }
    const t = ctx.locale.bind(ns)
    function register(name, options, component) {
      ctx.effect(() => ctx.slots.inject(name, () => ctx.slots.register({ name, ...options, locale: ns }, component)))
    }
    const goChat = () => ctx.layout.selectPanel(null)
    const manage = () => ctx.layout.selectPanel(panelKey)
    const sidebar = ctx.sidebarRight
    const tabId = '@local/dsh-ssh/workbench'
    const openBoard = sidebarOpener(sidebar, panelKey)
    ctx.effect(() => openBoard.dispose)
    ctx.effect(() => ctx.sidebarRightTabs.register({ id: tabId, kind: panelKey, title: () => t('board'),
      guide: [{ id: 'ssh', order: 21, title: () => t('board'), icon: ({ size }) => icon('ssh', size || 19) }],
    }))
    register('sidebar.right.pane.tab', { key: tabId }, props => h(SidebarTerminal, { ...props, pool, manage, key: props.sessionId }))
    register('sidebar.right.pane.tab.title', { key: tabId }, props => withIcon('ssh', props.t('board'), 15))
    register('main', { key: panelKey }, props => h(Main, { ...props, pool, goChat, openBoard }))
    register('sidebar.panellist', { id: panelKey, label: () => t('title'), order: 25 }, props => icon('ssh', props.owner?.size ?? 17))
    register('conversation.input.left', { id: panelKey, order: 15 }, props => h(Shortcut, {
      ...props, pool, key: props.sessionId, manage, openBoard,
    }))
  },
}
