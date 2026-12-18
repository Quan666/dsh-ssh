const forwardHosts = ['127.0.0.1', '0.0.0.0', '::1']
const proxyTypes = [['direct', 'proxyDirect'], ['system', 'proxySystem'], ['manual', 'proxyManual']]

function emptyRule(auto = false) { return { localPort: 0, remoteHost: '127.0.0.1', remotePort: '', auto } }
function ruleFields(t, rule, update, duplicate = false) {
  const local = Number(rule.localPort)
  const invalid = local > 0 && local < 1024 ? t('pfLocalRange') : duplicate ? t('pfDuplicate') : ''
  const port = key => field(t(key), input({ type: 'number', inputMode: 'numeric', min: key === 'localPort' ? 0 : 1,
    ...(key === 'localPort' && { ref: el => { el?.setCustomValidity(invalid) }, 'aria-invalid': invalid ? true : undefined }),
    autoFocus: key === 'remotePort' && rule.remotePort === '', max: 65535, required: true, value: rule[key],
    onChange: e => update({ ...rule, [key]: e.target.value }) }))
  return h('div', { className: 'ss-portFields' }, port('remotePort'), port('localPort'),
    field(t('remoteHost'), select(forwardHosts, k => k, rule.remoteHost, host => update({ ...rule, remoteHost: host }))))
}
function checkedRule(item) {
  const localPort = Number(item.localPort), remotePort = Number(item.remotePort)
  if (item.localPort === '' || !Number.isInteger(localPort) || localPort < 0 || (localPort && localPort < 1024) || localPort > 65535 ||
      !Number.isInteger(remotePort) || remotePort < 1 || remotePort > 65535 ||
      !forwardHosts.includes(item.remoteHost) || typeof item.auto !== 'boolean') fail('badForward')
  return { localPort, remotePort, remoteHost: item.remoteHost, auto: item.auto }
}
function networkDraft(p) {
  const network = p?.network
  const proxy = network?.proxy || { type: 'direct' }
  return { proxy, auth: network?.proxyAuth ? 'keepProxyAuth' : 'noProxyAuth', forwards: network?.forwards || [] }
}
function networkPayload(net, controls) {
  if (net.auth === 'choose') fail('proxyChanged')
  const forwards = net.forwards.map(checkedRule)
  const ports = forwards.map(x => x.localPort).filter(Boolean)
  if (new Set(ports).size !== ports.length) fail('badForward')
  const { type, host, port } = net.proxy
  const proxy = { type }
  if (type === 'manual') fail('badProxy')
  const manual = !['direct', 'system'].includes(type)
  if (manual) {
    proxy.host = host
    proxy.port = Number(port)
    if (net.auth === 'newProxyAuth') {
      proxy.username = controls.proxyUser.value
      proxy.password = controls.proxyPassword.value
      controls.proxyPassword.value = ''
    }
  }
  return { proxy, forwards, ...(manual && net.auth === 'keepProxyAuth' ? { keepProxyAuth: true } : {}) }
}
function NetworkSettings({ t, net, set, original, busy }) {
  return h(Fragment, null,
    h(ProxySettings, { t, locale: t('proxy'), busy, proxy: net.proxy, auth: net.auth, original, set }),
    h(SavedForwards, { t, locale: t('forward'), busy, forwards: net.forwards, set }))
}

const ProxySettings = React.memo(function ProxySettings({ t, proxy, auth, original, set }) {
  const [url, setUrl] = useState(() => proxy.host ? `${proxy.type}://${proxy.host.includes(':') ? '[' + proxy.host + ']' : proxy.host}:${proxy.port}` : '')
  const [hostError, setHostError] = useState(false)
  const manual = !['direct', 'system'].includes(proxy.type)
  const group = manual ? 'manual' : proxy.type
  const login = manual && proxy.type !== 'socks4'
  const canKeep = p => original?.proxyAuth && original.proxy.type === p.type &&
    original.proxy.host === p.host && original.proxy.port === Number(p.port)
  const setAuth = auth => set(n => ({ ...n, auth }))
  const option = (mode, label) => h('label', { className: 'ss-check' },
    h('input', { type: 'radio', name: 'proxyLogin', value: mode, required: true, checked: auth === mode,
      onChange: () => setAuth(mode) }), t(label))
  function setProxy(next) {
    let mode = next.type === proxy.type ? auth : 'noProxyAuth'
    if (original?.proxyAuth) mode = canKeep(next) ? 'keepProxyAuth' : 'choose'
    set(n => ({ ...n, proxy: next, auth: mode }))
  }
  function changeType(type) {
    setHostError(false)
    setProxy(type === 'manual' ? parseProxyAddress(url) || { type } : { type })
  }
  function changeHost(e) {
    const text = e.target.value.trim()
    if (/@|[?#]|:\/\/[^/]*:[^0-9]/.test(text.replace(/\[[^\]]*\]/, 'host'))) return setHostError(true)
    setHostError(false)
    setUrl(text)
    setProxy(parseProxyAddress(text) || { type: 'manual' })
  }
  return h('section', { className: 'ss-settings ss-proxy' },
    h('div', { className: 'ss-proxyHead' }, title(withIcon('network', t('proxy'))),
      h('div', { className: 'ss-proxyModes', role: 'radiogroup', 'aria-label': t('proxy') },
        proxyTypes.map(([type, label]) => h('label', { key: type },
          h('input', { type: 'radio', name: 'proxyType', value: type, checked: group === type, onChange: () => changeType(type) }),
          h('span', null, t(label)))))),
    proxy.type === 'system' && hint(t('systemHint')),
    !login && original?.proxyAuth && checkbox(t('clearProxy'), { required: true, checked: auth === 'noProxyAuth',
      onChange: e => setAuth(e.target.checked ? 'noProxyAuth' : 'choose') }),
    manual && h(Fragment, null,
      input({ className: 'ss-control ss-proxyUrl', dir: 'ltr', inputMode: 'url', value: url, required: true, maxLength: 280,
        'aria-label': t('proxyHost'), placeholder: 'http://127.0.0.1:7890  /  socks5://127.0.0.1:7890',
        ref: el => { el?.setCustomValidity(hostError || proxy.type === 'manual' ? t('proxyHostOnly') : '') },
        'aria-invalid': hostError || undefined, autoCapitalize: 'none', onChange: changeHost,
        onBlur: () => { if (url && proxy.type === 'manual') setHostError(true) } }),
      hostError && h('p', { className: 'ss-hint ss-bad', role: 'alert' }, t('proxyHostOnly')),
      login && !original?.proxyAuth && checkbox(t('proxyLoginToggle'), { checked: auth === 'newProxyAuth',
        onChange: e => setAuth(e.target.checked ? 'newProxyAuth' : 'noProxyAuth') }),
      login && original?.proxyAuth && h('div', { className: 'ss-proxyLogin', role: 'radiogroup', 'aria-label': t('proxySaved') },
        h('span', null, t('proxySaved')), canKeep(proxy) && option('keepProxyAuth', 'proxyKeep'),
        option('newProxyAuth', 'proxyReplace'), option('noProxyAuth', 'proxyClear')),
      auth === 'newProxyAuth' && h('div', { className: 'ss-grid2', key: JSON.stringify([proxy.type, proxy.host, proxy.port]) },
        field(t('proxyUser'), input({ name: 'proxyUser', required: true, maxLength: 255 })),
        field(t('proxyPass'), password({ name: 'proxyPassword', required: true, maxLength: 255 }))),
      (auth === 'keepProxyAuth' || auth === 'newProxyAuth') && proxy.type !== 'https' && hint(t('proxyWarning'), 'ss-warn')),
    auth === 'choose' && h('p', { className: 'ss-hint ss-warn', role: 'status' }, t('proxyChanged')))
})

const SavedForward = React.memo(function SavedForward({ t, rule, index, set, remove, duplicate }) {
  // A copied/imported manual rule remains inert until deliberately configured.
  const replace = next => set(n => ({ ...n, forwards: n.forwards.map((r, i) => i === index ? editedForward(r, next) : r) }))
  return h('div', { className: 'ss-portSaved', role: 'group', 'aria-label': t('pfRule', { n: index + 1 }) },
    ruleFields(t, rule, replace, duplicate),
    h('div', { className: 'ss-portOptions' },
      !rule.auto && h('small', { title: t('pfManualHint') }, t('manualRule')),
      ib('bin', t('pfRemoveRule', { n: index + 1 }), () => remove(index))),
    rule.manualOrigin && rule.auto && h('small', { role: 'status' }, t('pfAutoNext')))
})

const SavedForwards = React.memo(function SavedForwards({ t, locale, busy, forwards, set }) {
  const section = useRef(null), removed = useRef(null)
  const repeated = React.useMemo(() => duplicateForwardPorts(forwards), [forwards])
  const remove = React.useCallback(index => {
    removed.current = index
    set(n => ({ ...n, forwards: n.forwards.filter((_, i) => i !== index) }))
  }, [set])
  useLayoutEffect(() => {
    if (removed.current === null) return
    const index = Math.min(removed.current, forwards.length - 1)
    removed.current = null
    const next = section.current.querySelectorAll('.ss-portOptions button')[index]
    const target = next || section.current.querySelector('.ss-portHead button')
    target?.focus()
  }, [forwards.length])
  return h('section', { className: 'ss-settings ss-ports', ref: section },
    h('div', { className: 'ss-row ss-portHead' }, title(withIcon('transfer', t('forward'))),
      button(withIcon('plus', t('addForward')), () => set(n => ({ ...n, forwards: [...n.forwards, emptyRule(true)] })),
        'ss-small ss-accent', busy)),
    forwards.map((rule, index) => h(SavedForward, { key: index, t, locale, busy, rule, index, set, remove,
      duplicate: repeated.has(Number(rule.localPort)) })))
})

const ForwardRow = React.memo(function ForwardRow({ t, rule: r, busy, act }) {
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), feedback === 'copied' ? 1800 : 6000)
    return () => clearTimeout(timer)
  }, [feedback])
  const host = r.remoteHost === '::1' ? '[::1]' : r.remoteHost
  const target = `${host}:${r.remotePort}`
  const address = r.bound && `127.0.0.1:${r.bound}`
  const listening = !!address && r.phase === 'listening'
  const pending = ['starting', 'stopping'].includes(r.phase)
  const mode = r.saved ? (r.auto ? 'autoRule' : 'manualRule') : 'tempRule'
  const toggle = address ? (r.saved ? 'stopForward' : 'stopRemove') : 'startForward'
  const copied = feedback === 'copied'
  async function copyAddress() {
    setFeedback('')
    try { await navigator.clipboard.writeText(address); setFeedback('copied') }
    catch { setFeedback('copyFailed') }
  }
  const warning = key => h('tr', { className: 'ss-portError' }, h('td', { colSpan: 4 },
    h('div', { role: 'alert' }, icon('pfWarn', 14), t(key))))
  return h(Fragment, null,
    h('tr', { className: 'ss-portLine' },
      h('td', { className: 'ss-portTarget', title: target, 'data-label': t('pfRemote') },
        h('code', { dir: 'ltr' }, h('span', null, host + ':'), h('b', null, r.remotePort))),
      h('td', { className: 'ss-portLocal' + (listening ? '' : ' ss-dim'), 'data-label': t('pfLocal') },
        address ? code(address) : r.localPort ? code(`127.0.0.1:${r.localPort}`) : t('pfAssigned')),
      h('td', { className: 'ss-portMeta' },
        h('span', { className: 'ss-portPhase', 'data-phase': r.phase }, h('i', { 'aria-hidden': true }), t(r.phase)),
        h('span', { role: 'status', className: copied ? 'ss-success' : '' }, t(copied ? 'copied' : mode))),
      h('td', { className: 'ss-portTools' },
        listening && ib(copied ? 'pfDone' : 'copy', t('pfCopy', { address }), copyAddress),
        ib(address ? (r.saved ? 'pfStop' : 'close') : 'pfStart', `${t(toggle)} · ${address ? address + ' → ' : ''}${target}`,
          () => act(address ? 'forwardStop' : 'forwardStart', { id: r.id }), busy || pending),
        !r.saved && !address && ib('bin', `${t('pfRemove')} · ${target}`, () => act('forwardStop', { id: r.id }), busy || pending))),
    r.error && warning(Object.hasOwn(words, r.error) ? r.error : 'bindFailed'),
    feedback === 'copyFailed' && warning('copyFailed'))
})

function ForwardPanel({ t, entry, feed }) {
  // Never steal another pane's focus when a network request completes.
  const [draft, setDraft] = useState()
  const job = useJob()
  const { terminalId, generation, forwards = [] } = entry
  function cancel() {
    if (job.busy) return
    job.setError('')
    setDraft(null)
  }
  function act(action, args) {
    return job.run('working', async signal => {
      const target = { terminalId, generation }
      if (action !== 'forwardAdd') return feed.act(action, { ...target, ...args }, signal)
      const rule = checkedRule(draft)
      try { await feed.act(action, { ...target, rule }, signal) }
      catch (error) {
        // Bind failures leave a stopped, retryable row. Don't add another on Enter.
        if (!signal.aborted && ['portBusy', 'bindDenied', 'bindFailed'].includes(errCode(error))) setDraft(null)
        throw error
      }
      if (!signal.aborted) setDraft(null)
    })
  }
  const rowAction = useViewEvent(act)
  const locale = t('forward')
  return h('div', { className: 'ss-ports ss-portPanel' },
    h('table', { className: 'ss-portTable', 'aria-label': t('forward') },
      h('thead', null, h('tr', { className: 'ss-portLine' },
        h('th', { scope: 'col' }, t('remotePort')), h('th', { scope: 'col' }, t('pfAddress')),
        h('th', { scope: 'col', className: 'ss-portMeta' }, h('span', null, t('pfStatus')), h('span', null, t('pfMode'))),
        h('th', { scope: 'col', className: 'ss-portTools' }, t('pfActions')))),
      h('tbody', null, forwards.map(rule => h(ForwardRow, { key: `${rule.id}:${rule.bound}`, t, locale, rule, busy: !!job.busy, act: rowAction })))),
    job.busy && progress(t(job.busy)),
    job.error && !forwards.some(r => r.error === job.error) && h('p', { role: 'alert', className: 'ss-bad' }, t(job.error)),
    draft ? h('form', { className: 'ss-portEdit', autoComplete: 'off',
      onKeyDownCapture(e) {
        if (e.key !== 'Escape' || e.repeat || e.nativeEvent.isComposing || e.target.getAttribute('aria-expanded') === 'true') return
        e.preventDefault(); e.stopPropagation(); cancel()
      },
      onSubmit(e) { e.preventDefault(); act('forwardAdd') } },
      h('fieldset', { disabled: !!job.busy }, ruleFields(t, draft, setDraft),
        h('div', { className: 'ss-portBtns' }, button(t('cancel'), cancel, 'ss-ghost'), submit(t('manualForward'), job.busy)))) :
      h('button', { className: 'ss-btn ss-portAdd', type: 'button', disabled: !!job.busy,
        onClick() { job.setError(''); setDraft(emptyRule()) } }, withIcon('plus', t('pfForward'))))
}

function Reconnect({ t, entry, feed, state }) {
  const job = useJob()
  const { terminalId, generation, reason, reusable } = entry
  const p = terminalLoginProfile(state.profiles, entry, endpoint)
  async function connect(_, credentials, signal) {
    const { secret, passphrase } = credentials
    await feed.act('reconnect', { terminalId, generation, secret, passphrase }, signal)
  }
  return h('div', { className: 'ss-stack ss-recovery' },
    bar(row(h('i', { className: 'ss-dot ss-busy' }), title(t(entry.state))),
      entry.state === 'waiting' && hint(t('retryAt', { n: entry.attempt, time: new Date(entry.retryAt).toLocaleTimeString() }))),
    reason && hint(t(Object.hasOwn(words, reason) ? reason : 'lost'), 'ss-warn'),
    alertBox(job.error && t(job.error)),
    entry.state === 'reconnecting' || job.busy ? progress(t('reconnecting')) : reason === 'changed' || !p ? null :
      reusable ? button(t('reconnect'), () => job.run('reconnecting', signal => connect(p, {}, signal))) :
        h('details', { className: 'ss-settings' }, h('summary', null, t('retryLogin')),
          h(KeyFeed.Provider, { value: feed }, h(Login, { t, key: p.revision + p.pin, profile: p, connect, job, reconnect: true }))))
}
