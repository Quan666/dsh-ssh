function emptyRule() { return { localPort: 0, remoteHost: '127.0.0.1', remotePort: '', auto: false } }
function ruleFields(t, rule, update) {
  const port = key => field(t(key), input({ type: 'number', inputMode: 'numeric', min: key === 'localPort' ? 0 : 1,
    autoFocus: key === 'remotePort' && rule.remotePort === '', max: 65535, required: true, value: rule[key],
    onChange: e => update({ ...rule, [key]: e.target.value }) }))
  return h('div', { className: 'ss-portFields' }, port('remotePort'), port('localPort'),
    field(t('remoteHost'), select(['127.0.0.1', '::1'], k => k, rule.remoteHost, host => update({ ...rule, remoteHost: host }))))
}
function checkedRule(item) {
  const localPort = Number(item.localPort), remotePort = Number(item.remotePort)
  if (item.localPort === '' || !Number.isInteger(localPort) || localPort < 0 || (localPort && localPort < 1024) || localPort > 65535 ||
      !Number.isInteger(remotePort) || remotePort < 1 || remotePort > 65535 ||
      !['127.0.0.1', '::1'].includes(item.remoteHost) || typeof item.auto !== 'boolean') fail('badForward')
  return { localPort, remotePort, remoteHost: item.remoteHost, auto: item.auto }
}
function networkDraft(p) {
  const network = p?.network
  const proxy = network?.proxy || { type: 'direct' }
  return { proxy, auth: network?.proxyAuth ? 'keepProxyAuth' : 'noProxyAuth',
    reconnect: network?.reconnect ?? true, forwards: network?.forwards || [] }
}
function networkPayload(net, controls) {
  if (net.auth === 'choose') fail('proxyChanged')
  const { type, host, port } = net.proxy
  const proxy = { type }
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
  const forwards = net.forwards.map(checkedRule)
  const ports = forwards.map(x => x.localPort).filter(Boolean)
  if (new Set(ports).size !== ports.length) fail('badForward')
  return { proxy, reconnect: net.reconnect, forwards,
    ...(manual && net.auth === 'keepProxyAuth' ? { keepProxyAuth: true } : {}) }
}
function NetworkSettings({ t, net, set, original }) {
  const { proxy, forwards, reconnect } = net
  const manual = !['direct', 'system'].includes(proxy.type)
  const canKeep = original?.proxyAuth && original.proxy.type === proxy.type && original.proxy.host === proxy.host && original.proxy.port === Number(proxy.port)
  const update = (diff) => set(n => ({ ...n, ...diff }))
  const setProxy = diff => {
    const next = { ...proxy, ...diff }
    const same = original?.proxy?.type === next.type && original?.proxy?.host === next.host && original?.proxy?.port === Number(next.port)
    const auth = original?.proxyAuth ? (same ? 'keepProxyAuth' : 'choose') : 'noProxyAuth'
    update({ proxy: next, auth })
  }
  return h(Fragment, null,
    h('details', { className: 'ss-settings', onInvalidCapture: e => { e.currentTarget.open = true } },
      h('summary', null, icon('network', 15), t('network'), h('small', null, t(proxy.type)), icon('step', 13)),
      stack(field(t('proxy'), select(['direct', 'system', 'http', 'https', 'socks5'], t, proxy.type, type => {
        setProxy({ type, host: '', port: { http: 8080, https: 443, socks5: 1080 }[type] || '' })
      })),
      proxy.type === 'system' && hint(t('systemHint')),
      net.auth === 'choose' && hint(t('proxyChanged'), 'ss-warn'),
      !manual && original?.proxyAuth && checkbox(t('clearProxy'), { checked: net.auth === 'noProxyAuth',
        onChange: e => update({ auth: e.target.checked ? 'noProxyAuth' : 'choose' }) }),
      manual && h(Fragment, null,
        h('div', { className: 'ss-gridPort' },
          field(t('proxyHost'), input({ value: proxy.host, required: true, maxLength: 253, placeholder: '127.0.0.1', onChange: e => setProxy({ host: e.target.value }) })),
          field(t('proxyPort'), input({ type: 'number', value: proxy.port, min: 1, max: 65535, required: true, onChange: e => setProxy({ port: e.target.value }) }))),
        field(t('auth'), select([...(canKeep ? ['keepProxyAuth'] : net.auth === 'choose' ? ['choose'] : []), 'noProxyAuth', 'newProxyAuth'],
          k => t(k === 'noProxyAuth' && original?.proxyAuth ? 'clearProxy' : k), net.auth, auth => update({ auth }))),
        net.auth === 'newProxyAuth' && h('div', { className: 'ss-grid2', key: JSON.stringify(proxy) },
          field(t('proxyUser'), input({ name: 'proxyUser', required: true, maxLength: 255 })),
          field(t('proxyPass'), password({ name: 'proxyPassword', required: true, maxLength: 255 }))),
        net.auth !== 'noProxyAuth' && proxy.type !== 'https' && hint(t('proxyWarning'), 'ss-warn')),
      h('div', { title: t('reconnectHint') }, checkbox(t('autoReconnect'), { checked: reconnect, onChange: e => update({ reconnect: e.target.checked }) })))),
    h('details', { className: 'ss-settings', onInvalidCapture: e => { e.currentTarget.open = true } },
      h('summary', null, icon('transfer', 15), t('forward'), h('small', null, `${forwards.length} / 8`), icon('step', 13)),
      h('div', { className: 'ss-ports' },
        forwards.map((r, i) => {
          const replace = updated => update({ forwards: forwards.map((item, j) => i === j ? updated : item) })
          return h('div', { className: 'ss-portSaved', key: i }, ruleFields(t, r, replace),
            h('div', { className: 'ss-portOptions' },
              h('label', { className: 'ss-field ss-portAuto', title: t('autoForward') }, h('span', null, t('pfAuto')),
                h('input', { type: 'checkbox', role: 'switch', checked: r.auto, 'aria-checked': r.auto, 'aria-label': t('autoForward'),
                  onChange: e => replace({ ...r, auto: e.target.checked }) })),
              ib('bin', t('pfRemoveRule', { n: i + 1 }), () => update({ forwards: forwards.filter((_, j) => i !== j) }))))
        }),
        button(withIcon('plus', t('addForward')), () => update({ forwards: [...forwards, emptyRule()] }), 'ss-portAdd', forwards.length >= 8),
        hint(t('forwardHint')), forwards.length > 0 && hint(t('zeroPort')))))
}

function ForwardRow({ t, rule: r, busy, act }) {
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
}

function ForwardPanel({ t, entry, feed }) {
  // Never steal another pane's focus when a network request completes.
  const [draft, setDraft] = useState()
  const job = useJob()
  const { terminalId, generation, forwards = [] } = entry
  const full = forwards.length >= 16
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
  return h('div', { className: 'ss-ports ss-portPanel' },
    h('table', { className: 'ss-portTable', 'aria-label': t('forward') },
      h('thead', null, h('tr', { className: 'ss-portLine' },
        h('th', { scope: 'col' }, t('remotePort')), h('th', { scope: 'col' }, t('pfAddress')),
        h('th', { scope: 'col', className: 'ss-portMeta' }, h('span', null, t('pfStatus')), h('span', null, t('pfMode'))),
        h('th', { scope: 'col', className: 'ss-portTools' }, t('pfActions')))),
      h('tbody', null, forwards.map(rule => h(ForwardRow, { key: `${rule.id}:${rule.bound}`, t, rule, busy: !!job.busy, act })))),
    job.busy && progress(t(job.busy)),
    job.error && !forwards.some(r => r.error === job.error) && h('p', { role: 'alert', className: 'ss-bad' }, t(job.error)),
    draft ? h('form', { className: 'ss-portEdit', autoComplete: 'off',
      onKeyDownCapture(e) {
        if (e.key !== 'Escape' || e.repeat || e.nativeEvent.isComposing || e.target.getAttribute('aria-expanded') === 'true') return
        e.preventDefault(); e.stopPropagation(); cancel()
      },
      onSubmit(e) { e.preventDefault(); if (!full) act('forwardAdd') } },
      h('fieldset', { disabled: !!job.busy }, ruleFields(t, draft, setDraft), hint(t('zeroPort')),
        h('div', { className: 'ss-portBtns' }, button(t('cancel'), cancel, 'ss-ghost'), submit(t('manualForward'), job.busy || full)))) :
      h('button', { className: 'ss-btn ss-portAdd', type: 'button', disabled: !!job.busy || full,
        onClick() { job.setError(''); setDraft(emptyRule()) } }, withIcon('plus', t('pfForward'))),
    full && hint(t('forwardLimit')), hint(t('forwardHint')))
}

function Reconnect({ t, entry, feed, state }) {
  const job = useJob()
  const { terminalId, generation, reason, reusable } = entry
  const p = state.profiles.find(item => item.id === entry.profileId)
  async function connect(_, credentials, signal) {
    const { secret, passphrase } = credentials
    await feed.act('reconnect', { terminalId, generation, secret, passphrase }, signal)
  }
  return h('div', { className: 'ss-stack ss-recovery' },
    bar(row(h('i', { className: 'ss-dot ss-busy' }), title(t(entry.state))),
      entry.state === 'waiting' && hint(t('retryAt', { n: entry.attempt, time: new Date(entry.retryAt).toLocaleTimeString() }))),
    reason && hint(t(Object.hasOwn(words, reason) ? reason : 'lost'), 'ss-warn'),
    alertBox(job.error && t(job.error)),
    entry.state === 'reconnecting' || job.busy ? progress(t('reconnecting')) : reason === 'changed' ? null :
      reusable ? button(t('reconnect'), () => job.run('reconnecting', signal => connect(p, {}, signal))) :
        p && h('details', { className: 'ss-settings' }, h('summary', null, t('retryLogin')),
          h(Login, { t, key: p.revision + p.pin, profile: p, connect, job, reconnect: true })))
}
