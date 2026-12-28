Object.assign(words, {
  resizeCommand: ['拖动或按 ↑ ↓ 调整命令框高度，双击还原', 'Drag or press ↑ / ↓ to resize the command box. Double-click to reset.'],
  commandHeight: ['{n} 像素', '{n} pixels'],
  sendingInput: ['正在发送终端输入…', 'Sending terminal input…'],
  pasteHelp: ['粘贴：Ctrl+V、Ctrl+Shift+V 或 Shift+Insert，macOS 用 ⌘V', 'Paste: Ctrl+V, Ctrl+Shift+V or Shift+Insert. On macOS use ⌘V.'],
  pasteFailed: ['无法读取剪贴板，请使用系统菜单中的「粘贴」。', 'Could not read the clipboard. Use Paste from the system menu.'],
})

// Consume only one terminal's cursor. The active selection never redirects an
// in-flight command, and changing tabs cannot replay keystrokes into another PTY.
async function follow(session, id, shellId, signal, accept, after = 0) {
  while (!signal.aborted) {
    const batch = await rpc(session, 'events', { terminalId: id, shellId, after }, signal)
    if (signal.aborted) return
    after = batch.cursor
    if (batch.events.length || batch.lost) await accept(batch)
    if (batch.closed) return
  }
}
function logLabel(event, t) {
  if (event.kind === 'interrupted') return `\n── ${t('interrupted')} · ${t('generation', { n: event.generation })} · ${new Date(event.time).toLocaleTimeString()} ──\n${event.outcomeUnknown ? t('outcomeUnknown') + '\n' : ''}`
  if (event.kind === 'restored') return `\n── ${t('restored')} · ${t('generation', { n: event.generation })} · ${new Date(event.time).toLocaleTimeString()} ──\n${t('fresh')}\n`
  if (event.kind === 'retryFailed') return `\n${t('retryFailed')} · ${t(Object.hasOwn(words, event.code) ? event.code : 'lost')}\n`
  if (event.kind === 'command') return `[${t(event.source)} · ${new Date(event.time).toLocaleTimeString()}] $ ${event.text}\n`
  if (event.kind === 'exit') return `\n${t('exit')} ${event.exitCode ?? event.signal ?? t('unknown')} · ${event.durationMs} ms${event.truncated ? ' · ' + t('truncated') : ''}\n`
  if (event.kind === 'closed') return `\n${t('disconnected')} · ${t(Object.hasOwn(words, event.code) ? event.code : 'lost')}\n`
  if (event.kind === 'error') return `\n${t(Object.hasOwn(words, event.code) ? event.code : 'internal')}\n`
  if (event.kind === 'connected') return `${t('connected')} · ${new Date(event.time).toLocaleTimeString()}\n`
  return event.text
}
const ActivityLine = React.memo(function ActivityLine({ event: e, t }) {
  const className = e.kind === 'command' ? 'ss-accent' :
    ['stderr', 'error', 'interrupted', 'retryFailed'].includes(e.kind) || (e.kind === 'exit' && e.exitCode !== 0) ? 'ss-bad' :
    e.kind === 'stdout' ? '' : 'ss-dim'
  return h('span', { className }, logLabel(e, t))
})

const Activity = React.memo(function Activity({ t, session, id, displayError, locale }) {
  const [events, setEvents] = useState([])
  const [lost, setLost] = useState(false)
  const log = useRef(null), pinned = useRef(true)
  useEffect(() => {
    const c = new AbortController()
    follow(session, id, undefined, c.signal, batch => {
      if (batch.lost) setLost(true)
      setEvents(previous => {
        let all = (batch.lost ? [] : previous).concat(batch.events)
        let length = 0, at = all.length
        while (at && all.length - at < 1200 && (length += all[at - 1].text.length) <= 262144) --at
        return at ? all.slice(at) : all
      })
    }).catch(e => { if (!c.signal.aborted) displayError(errCode(e)) })
    return () => c.abort()
  }, [session, id])
  useLayoutEffect(() => {
    const el = log.current
    if (el && pinned.current) el.scrollTop = el.scrollHeight
  }, [events])
  useLayoutEffect(() => {
    const el = log.current
    const observer = new ResizeObserver(() => { if (pinned.current) el.scrollTop = el.scrollHeight })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const text = () => events.map(e => logLabel(e, t)).join('')
  return h('div', { className: 'ss-logbox' },
    ib('copy', t('copy'), () => navigator.clipboard.writeText(text()).catch(() => displayError('copyFailed'))),
    h('pre', { className: 'ss-log', ref: log, tabIndex: 0, dir: 'ltr', 'aria-label': t('activity'),
      onScroll(e) { const el = e.currentTarget; pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 35 } },
      (lost || events[0]?.seq > 1) && `${t('historyLost')}\n`,
      events.map(e => h(ActivityLine, { key: e.seq, event: e, t, locale }))))
})

let TerminalClass
function Shell({ t, session, entry, theme, inputs }) {
  const mac = /Mac|iPad|iPhone|iPod/.test(navigator.platform)
  const host = useRef(null)
  const paintTheme = useRef(null)
  const [paused, setPaused] = useState('')
  const [sending, setSending] = useState(false)
  const [pasteFailed, setPasteFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const { terminalId, shellId, generation } = entry
  useLayoutEffect(() => { paintTheme.current?.() }, [theme])
  useLayoutEffect(() => {
    const el = host.current
    const c = new AbortController()
    const signal = c.signal
    let term, frame, timer, observer, inflight, sequence, armed = false
    const ready = () => !signal.aborted && armed && el.contains(el.ownerDocument.activeElement)
    const view = el.ownerDocument.defaultView
    const clipboard = shellPasteHandlers({
      mac, ready,
      readText: () => view.navigator.clipboard.readText(),
      insert(text) { setPasteFailed(false); term.paste(text) },
      unavailable: () => setPasteFailed(true),
    })
    const mount = () => {
      if (signal.aborted || !el.clientWidth || !el.clientHeight) return
      if (term) { fit(); return }
      try {
        TerminalClass ??= terminalClass()
        const colors = () => {
          const appearance = getComputedStyle(el)
          return { foreground: appearance.color, background: appearance.backgroundColor, cursor: appearance.color,
            cursorAccent: appearance.backgroundColor, selectionBackground: appearance.getPropertyValue('--dsw-alias-border-l2').trim() }
        }
        term = new TerminalClass({ allowProposedApi: false, logLevel: 'off', linkHandler: { activate() {} }, disableStdin: true,
          scrollback: 1200, cursorBlink: true, fontSize: 13, fontFamily: 'Consolas, ui-monospace, monospace',
          windowOptions: {}, minimumContrastRatio: 4.5, theme: colors(),
        })
        paintTheme.current = () => { term.options.theme = colors() }
        for (const osc of [0, 1, 2, 4, 7, 8, 9, 10, 11, 12, 22, 50, 52, 104, 110, 111, 112, 1337]) {
          term.parser.registerOscHandler(osc, () => true)
        }
        // Suppress title/window requests and device/position replies, including
        // those generated while a previous screen is replayed on remount.
        for (const final of ['t', 'n', 'c']) {
          for (const prefix of ['', '?', '>']) term.parser.registerCsiHandler({ final, ...(prefix ? { prefix } : {}) }, () => true)
        }
        term.parser.registerCsiHandler({ intermediates: '$', final: 'p' }, () => true)
        term.parser.registerCsiHandler({ prefix: '?', intermediates: '$', final: 'p' }, () => true)
        term.parser.registerDcsHandler({ intermediates: '$', final: 'q' }, () => true)
        term.open(el)
        fit()
        term.onData(text => {
          if (!text || !ready()) return
          clipboard.cancel()
          const task = inputs.send({ terminalId, generation, shellId }, sequence, text)
          if (task !== inflight) track(task).catch(stop)
        })
        replay().catch(stop)
      } catch (e) { stop(e) }
    }
    async function replay() {
      const paint = async batch => {
        if (batch.lost) { term.reset(); term.writeln(t('historyLost')) }
        if (batch.events.length) await new Promise(resolve => term.write(batch.events.map(x => x.text).join(''), resolve))
      }
      const previous = inputs.current(shellId)
      if (previous) await track(previous)
      if (signal.aborted) return
      const first = await rpc(session, 'events', { terminalId, shellId, initial: true }, signal)
      if (signal.aborted) return
      if (first.closed) return stop(new Error('shellClosed'))
      await paint(first)
      if (signal.aborted) return
      sequence = first.inputSeq
      // Never steal keyboard focus on connect, expand, tab switch or reconnect.
      // Even after replay the user must deliberately focus this terminal.
      term.options.disableStdin = false
      armed = true
      await follow(session, terminalId, shellId, signal, paint, first.cursor)
      if (!signal.aborted) stop(new Error('shellClosed'))
    }
    function fit() {
      if (!term || !el.clientWidth || !el.clientHeight) return
      const screen = el.querySelector('.xterm-screen')
      if (!screen?.clientWidth || !screen.clientHeight) return
      const w = screen.clientWidth / term.cols, h = screen.clientHeight / term.rows
      const cols = Math.max(10, Math.min(500, Math.floor((el.clientWidth - 17) / w)))
      const rows = Math.max(2, Math.min(250, Math.floor(el.clientHeight / h)))
      if (cols === term.cols && rows === term.rows) return
      term.resize(cols, rows)
      rpc(session, 'shellResize', { terminalId, generation, shellId, cols, rows }, signal).catch(stop)
    }
    function stop(e) {
      if (signal.aborted) return
      setPaused(errCode(e))
      setSending(false)
      c.abort()
      inputs.cancel(shellId)
      if (term) term.options.disableStdin = true
    }
    async function track(task) {
      inflight = task
      timer = setTimeout(() => setSending(true), 180)
      try { sequence = await task }
      finally {
        clearTimeout(timer)
        inflight = undefined
        if (!signal.aborted) setSending(false)
      }
    }
    const capture = { capture: true, signal }
    el.addEventListener('keydown', clipboard.keydown, capture)
    el.addEventListener('keyup', clipboard.keyup, capture)
    el.addEventListener('paste', clipboard.paste, capture)
    el.addEventListener('focusout', clipboard.cancel, capture)
    view.addEventListener('blur', clipboard.cancel, { signal })
    observer = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(mount) })
    observer.observe(el)
    mount()
    return () => {
      paintTheme.current = null; armed = false; c.abort(); observer.disconnect(); cancelAnimationFrame(frame); clearTimeout(timer)
      term?.dispose()
    }
  }, [session, terminalId, generation, shellId, attempt, inputs, mac])
  return h(Fragment, null,
    sending && progress(t('sendingInput')),
    pasteFailed && alertBox(t('pasteFailed'), ib('close', t('close'), () => setPasteFailed(false))),
    paused && alertBox(`${t('pausedInput')} · ${t(paused)}`, button(withIcon('refresh', t('reloadShell')), () => {
      setPaused(''); setAttempt(n => n + 1)
    }, 'ss-small')),
    h('div', { className: 'lssh-pty', ref: host, role: 'group', 'aria-label': t('interactive'), dir: 'ltr',
      'aria-keyshortcuts': mac ? 'Meta+V Meta+Shift+V Shift+Insert' : 'Control+V Control+Shift+V Shift+Insert' }))
}

function CommandBox({ t, entry, feed, job }) {
  const tabKey = terminalKey(entry)
  const { drafts } = feed
  const [text, setText] = useState(() => drafts.get(tabKey)?.text || '')
  const [preferred, setPreferred] = useState(() => drafts.get(tabKey)?.height)
  const [space, setSpace] = useState(0)
  const grip = useRef(null), drag = useRef(null), id = React.useId()
  const bounds = commandBounds(space)
  const height = commandHeight(bounds, preferred)
  const busy = entry.busy || !!job.busy
  useLayoutEffect(() => {
    // Measure the stable flex allocation, not the textarea being dragged. A
    // temporary split or warning must not overwrite the user's preferred size.
    const handle = grip.current, area = handle.parentElement
    const measure = () => setSpace(area.clientHeight - handle.offsetHeight)
    const observer = new ResizeObserver(measure)
    observer.observe(area); observer.observe(handle); measure()
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (feed.get().terminals.some(e => terminalKey(e) === tabKey && e.state === 'online')) drafts.set(tabKey, { text, height: preferred })
    else drafts.delete(tabKey)
  }, [tabKey, text, preferred, feed])
  function execute() {
    if (busy || !text.trim()) return
    // Switching or collapsing tabs must not cancel a command. Disconnect
    // still closes the exact SSH transport that received the request.
    job.run('running', async () => {
      await feed.act('exec', { terminalId: entry.terminalId, generation: entry.generation, command: text })
    })
  }
  function endDrag(e) { if (drag.current?.id === e.pointerId) drag.current = null }
  return h(Fragment, null,
    h('div', { ref: grip, className: 'ss-commandGrip', role: 'separator', tabIndex: 0,
      title: t('resizeCommand'), 'aria-label': `${t('resizeCommand')} · ${terminalName(entry)}`,
      'aria-controls': id, 'aria-orientation': 'horizontal', 'aria-valuenow': height,
      'aria-valuemin': bounds.min, 'aria-valuemax': bounds.max, 'aria-valuetext': t('commandHeight', { n: height }),
      onPointerDown(e) {
        if (e.button !== 0 || drag.current) return
        e.preventDefault(); e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { id: e.pointerId, y: e.clientY, height }
      },
      onPointerMove(e) {
        const start = drag.current
        if (start?.id === e.pointerId) setPreferred(commandHeight(bounds, start.height, e.clientY - start.y))
      },
      onPointerUp: endDrag, onPointerCancel: endDrag, onLostPointerCapture: endDrag,
      onDoubleClick() { setPreferred(bounds.min) },
      onKeyDown(e) {
        const next = commandHeight(bounds, height, e.key)
        if (next === undefined) return
        e.preventDefault(); e.stopPropagation(); setPreferred(next)
      },
    }, h('span', null, icon('drag', 18))),
    h('div', { className: 'ss-command', style: { height } },
      h('textarea', { id, value: text, className: 'ss-control', placeholder: t('runHint'), title: t('runHint'),
        'aria-label': t('command') + ' · ' + terminalName(entry), autoComplete: 'off', rows: 1, spellCheck: false, dir: 'ltr', disabled: busy,
        onChange: e => setText(e.target.value), onKeyDown(e) {
          e.stopPropagation()
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) { e.preventDefault(); execute() }
        } }), button(withIcon('arrow', t('run')), execute, 'ss-primary', busy || !text.trim())))
}

function ConsoleTab({ t, entry, state, feed, theme, onDisconnect, zoom, closePane }) {
  const tabKey = terminalKey(entry)
  const [copied, setCopied] = useState(false)
  const job = useJob()
  const { terminalId, shellId, generation } = entry
  const usable = entry.state === 'online'
  const mode = state.views[tabKey]
  const shell = usable && shellId && mode === shellId
  const ports = usable && mode === 'ports'
  const listening = entry.forwards?.some(f => f.bound)
  const warning = entry.forwards?.some(f => f.error)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [copied])
  function toggleShell() {
    if (shellId) { feed.view(entry, shellId); return }
    job.run('connecting', async signal => {
      const opened = await feed.act('shellOpen', { terminalId, generation, cols: 80, rows: 14 }, signal)
      if (!signal.aborted) { feed.view(entry, opened.shellId); feed.refresh() }
    })
  }
  function copyId() {
    navigator.clipboard.writeText(terminalId).then(() => setCopied(true)).catch(() => job.setError('copyFailed'))
  }
  function switchMode(name, active, action, extra) {
    return h('button', { type: 'button', 'aria-pressed': !!active, onClick: action, disabled: !!job.busy && !entry.busy,
      className: 'ss-btn ss-filter', title: name === 'interactive' ? t('pasteHelp') : t(name === 'ports' ? 'forward' : name) }, t(name), extra)
  }
  const meta = [terminalName(entry), entry.target, entry.keyType, terminalId, t(entry.state), t('generation', { n: generation }), t(entry.route || 'direct')].filter(Boolean).join(' · ')
  return h('div', { className: 'ss-tabBody' },
    h('div', { className: 'ss-paneHead' },
      h('span', { className: 'ss-target', title: meta }, h('i', { className: usable && !entry.busy ? 'ss-dot' : 'ss-dot ss-busy' }),
        h('b', null, '#' + entry.number), h('span', { dir: 'ltr' }, entry.target)),
      ib(copied ? 'check' : 'copy', `${t(copied ? 'copied' : 'copyId')} · ${terminalId}`, copyId),
      zoom, closePane, button(icon('power', 15), onDisconnect, 'ss-icon ss-danger', false, `${t(entry.busy ? 'stop' : 'disconnect')} · ${terminalName(entry)}`)),
    usable && h('div', { className: 'ss-modeBar' },
      switchMode('activity', !shell && !ports, () => feed.view(entry, 'activity'), entry.busy && h('i', { className: 'ss-dot ss-busy' })),
      switchMode('interactive', shell, toggleShell, shellId && !shell && h('i', { className: 'ss-dot' })),
      switchMode('ports', ports, () => feed.view(entry, 'ports'), warning ? h('small', { className: 'ss-warn' }, '!') :
        listening && h('i', { className: 'ss-dot', 'aria-label': t('listening') })),
      shell && button(icon('close', 14), () => job.run('working', async signal => {
        await feed.act('shellClose', { terminalId, generation, shellId }, signal); feed.view(entry, 'activity'); feed.refresh()
      }), 'ss-icon ss-danger', !!job.busy, t('closeShell'))),
    alertBox(job.error && t(job.error), ib('close', t('close'), () => job.setError(''))),
    job.busy && progress(t(job.busy)),
    !usable && h(Reconnect, { t, entry, feed, state }),
    entry.interruption?.outcomeUnknown && hint(t('outcomeUnknown'), 'ss-warn'),
    ports ? h('div', { className: 'ss-portView' }, h(ForwardPanel, { key: tabKey, t, entry, feed })) :
      shell ? h(Shell, { key: shellId, session: state.session, t, entry, theme, inputs: feed.inputs }) :
      h('div', { className: 'ss-logArea' + (usable ? ' ss-withCommand' : '') },
        h(Activity, { session: state.session, t, locale: t('activity'), id: terminalId, displayError: job.setError }),
        usable && h(CommandBox, { t, entry, feed, job })),
    h('div', { className: 'ss-statusLine' }, h('span', { title: terminalId }, terminalId),
      h('span', null, t(entry.route || 'direct')),
      entry.keyType && h('span', { title: t('loginKey') }, entry.keyType),
      h('span', null, t('generation', { n: generation }))))
}
