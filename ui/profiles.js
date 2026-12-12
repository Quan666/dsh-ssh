function ProfileEditor({ t, feed, state, initial, folder, finish, job }) {
  const tagDraft = useRef(null)
  const [network, setNetwork] = useState(() => networkDraft(initial))
  const [form, setForm] = useState(() => initial ? editable(initial) : {
    host: '', port: 22, username: '', name: '', auth: 'password', folder, tags: [],
  })
  const [mode, setMode] = useState(!initial ? 'replace' : initial.saved ? 'keep' : 'clear')
  const key = form.auth === 'key'
  const changed = initial && (initial.host !== form.host || initial.username !== form.username ||
    initial.port !== Number(form.port) || initial.auth !== form.auth)
  const canKeep = !changed && initial?.saved
  const actual = !canKeep && ['passphrase', 'keep'].includes(mode) ? 'choose' : mode
  const loginKey = JSON.stringify([form.host, form.port, form.username, form.auth, actual])
  const set = (k, v) => {
    if (initial?.saved && ['host', 'port', 'username', 'auth'].includes(k)) setMode('keep')
    setForm(f => ({ ...f, [k]: v }))
  }
  const control = (name, extra = {}) => field(t(name), input({ value: form[name], required: true,
    onChange: e => set(name, e.target.value), ...extra }))
  function save(e) {
    e.preventDefault()
    const el = e.currentTarget
    const connect = e.nativeEvent.submitter?.value === 'connect'
    job.run('working', async signal => {
      if (actual === 'choose') fail('credentialBound')
      const tags = tagDraft.current.read()
      const { elements: controls } = el
      const settings = networkPayload(network, controls)
      let secret
      if (actual === 'replace' && key) {
        const f = controls.keyFile.files[0]
        if (!f) fail('chooseKey')
        if (f.size > 65536) fail('tooLarge')
        secret = { privateKey: await f.text(), passphrase: controls.credential.value }
      } else if (actual === 'replace') secret = { password: controls.credential.value }
      else if (actual === 'passphrase') secret = { passphrase: controls.credential.value }
      if (controls.credential) controls.credential.value = ''
      const data = await feed.act('save', { profile: { ...form, tags, port: Number(form.port) }, mode: actual, secret, network: settings,
        expectedProtection: state.protection }, signal)
      if (signal.aborted) return
      const saved = data.profiles.find(p => p.id === data.selected)
      if (!saved || (data.selectedRevision && data.selectedRevision !== saved.revision)) fail('stale')
      await finish(saved, connect, signal)
    })
  }
  return h('form', { onSubmit: save, autoComplete: 'off' }, h('fieldset', { className: 'ss-stack', disabled: !!job.busy },
    h('div', { className: 'ss-grid2' }, control('name', { placeholder: t('nameHint'), 'data-first': '', maxLength: 64 }),
      folderInput({ label: t('folder'), placeholder: t('ungrouped'), folders: state.folders,
        value: form.folder, onChange: value => set('folder', value) })),
    h('div', { className: 'ss-gridPort' }, control('host', { placeholder: 'server.example.com', maxLength: 253 }),
      control('port', { type: 'number', min: 1, max: 65535 })),
    h('div', { className: 'ss-grid2' }, control('username', { maxLength: 96 }),
      field(t('auth'), select(['password', 'key'], t, form.auth, val => set('auth', val)))),
    field(t('secretMode'), select([...(canKeep ? ['keep'] : actual === 'choose' ? ['choose'] : []), 'replace', ...(canKeep && key ? ['passOnly'] : []), 'clearSecret'],
      k => t(k === 'clearSecret' && !initial?.saved ? 'unsaved' : k === 'replace' && !initial?.saved ? key ? 'rememberKey' : 'remember' : k),
      actual === 'passphrase' ? 'passOnly' : actual === 'clear' ? 'clearSecret' : actual,
      val => setMode(({ passOnly: 'passphrase', clearSecret: 'clear' })[val] || val))),
    changed && initial.saved && hint(t('bound'), 'ss-warn'),
    actual === 'replace' && key && field(t('keyLabel'), input({ key: loginKey, type: 'file', name: 'keyFile', required: true })),
    key && actual === 'replace' && hint(t('keyHint')),
    ['replace', 'passphrase'].includes(actual) && field(t(key ? 'passphrase' : 'password'),
      password({ key: loginKey, name: 'credential', required: !key, placeholder: key ? t('optional') : '' })),
    h(TagEditor, { t, tags: form.tags, onChange: tags => set('tags', tags), profiles: state.profiles, draftRef: tagDraft }),
    h(NetworkSettings, { t, net: network, set: setNetwork, original: initial?.network }),
    h('div', { className: 'ss-row ss-submitTools' }, submit(t('save'), job.busy || actual === 'choose'),
      state.session !== 'manager' && submit(t('saveAndConnect'), job.busy || actual === 'choose', 'connect'))))
}

function Login({ t, profile: p, job, connect, reconnect = false, freshLogin = false }) {
  const key = p.auth === 'key'
  const [useSaved, setUseSaved] = useState(key && p.saved && !freshLogin)
  function send(e) {
    e.preventDefault()
    const controls = e.currentTarget.elements
    job.run('connecting', async signal => {
      const file = controls.keyFile?.files[0]
      if (key && !useSaved && !file) fail('chooseKey')
      if (file?.size > 65536) fail('tooLarge')
      const value = controls.credential.value
      controls.credential.value = ''
      const payload = { remember: controls.remember?.checked === true }
      if (useSaved) payload.passphrase = value
      else payload.secret = key ? { privateKey: await file.text(), passphrase: value } : { password: value }
      await connect(p, payload, signal)
    })
  }
  return h('form', { className: 'ss-stack', onSubmit: send, autoComplete: 'off' },
    row(icon('server'), title(p.name), code(endpoint(p))),
    h('details', { className: 'ss-settings' }, h('summary', null, t('pin')), code(p.pin)),
    key && p.saved && checkbox(t('storedKey'), { checked: useSaved, onChange: e => setUseSaved(e.target.checked) }),
    key && !useSaved && field(t('keyLabel'), input({ type: 'file', name: 'keyFile', required: true })),
    key && !useSaved && hint(t('keyHint')),
    field(t(key ? 'passphrase' : 'password'), password({ key: String(useSaved), name: 'credential', 'data-first': '', required: !key, placeholder: key ? t('optional') : '' })),
    !reconnect && !freshLogin && checkbox(t(key ? useSaved ? 'rememberPhrase' : 'rememberKey' : 'remember'),
      { key: String(useSaved), name: 'remember', defaultChecked: false }),
    submit(t('connect'), job.busy))
}

function Backup({ t, feed, job, notice, protection }) {
  const [restoreMode, setRestore] = useState(protection === 'none')
  const portable = protection !== 'master'
  const passwordRef = useRef(null), confirmRef = useRef(null)
  async function saveBackup(signal, copy) {
    const backupPassword = passwordRef.current?.value
    if (portable) {
      if (!backupPassword) fail('masterInvalid')
      if (backupPassword !== confirmRef.current.value) fail('incorrect')
      passwordRef.current.value = confirmRef.current.value = ''
    }
    const { backup } = await feed.act('export', { backupPassword }, signal)
    if (signal.aborted) return
    const content = JSON.stringify(backup)
    if (copy) {
      try { await navigator.clipboard.writeText(content); notice(t('copied')) } catch { fail('copyFailed') }
      return
    }
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
    try {
      const link = document.createElement('a')
      link.href = url
      link.download = `dsh-ssh-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      notice(t('downloading'))
    } finally { setTimeout(() => URL.revokeObjectURL(url), 3000) }
  }
  function restore(e) {
    e.preventDefault()
    const form = e.currentTarget
    job.run('working', async signal => {
      const file = form.elements.backup.files[0]
      if (!file) fail('missingFile')
      if (file.size > 12 * 1024 * 1024) fail('vaultTooLarge')
      let backup
      try { backup = JSON.parse(await file.text()) } catch { fail('vaultFormat') }
      const master = form.elements.master.value
      form.elements.master.value = ''
      const { imported, skipped } = await feed.act('import', { backup, master, expectedProtection: protection }, signal)
      form.reset()
      notice(`${t('imported')} ${imported} · ${t('skipped')} ${skipped}`)
    })
  }
  return stack(protection !== 'none' && row(
    button(t('export'), () => setRestore(false), restoreMode ? 'ss-ghost' : 'ss-selected', !!job.busy),
    button(t('import'), () => setRestore(true), restoreMode ? 'ss-selected' : 'ss-ghost', !!job.busy)),
    !restoreMode ? h(Fragment, null, portable && h(Fragment, null, hint(t('portable')),
      field(t('portablePass'), password({ ref: passwordRef, maxLength: 1024 })),
      field(t('confirmBackup'), password({ ref: confirmRef, maxLength: 1024 }))),
    row(button(withIcon('transfer', t('download')), () => job.run('working', signal => saveBackup(signal, false)), 'ss-primary', !!job.busy),
      button(withIcon('copy', t('backupCopy')), () => job.run('working', signal => saveBackup(signal, true)), 'ss-ghost', !!job.busy))) :
    h('form', { className: 'ss-stack', onSubmit: restore, autoComplete: 'off' }, hint(t('backupHint')),
      field(t('backupFile'), input({ type: 'file', name: 'backup', accept: '.json,application/json', required: true })),
      field(t('backupPass'), password({ name: 'master', required: true })), submit(t('import'), job.busy)))
}

function useActions({ t, feed, state, onConnected, onSaved }) {
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const job = useJob()
  function show(type, p, extra) {
    job.setError(''); setNotice('')
    setDialog(type ? { type, p, version: state.catalogVersion, origin: feed.get().board, ...extra } : null)
  }
  const dismiss = () => show(null)
  const handle = (action, args, success = dismiss) => job.run('working', async signal => {
    const value = await feed.act(action, args, signal)
    if (!signal.aborted) success(value)
  })
  async function connect(p, args, signal, origin = feed.get().board, freshLogin = false) {
    if (state.session === 'manager') fail('missingAgent')
    if (!p.pin) {
      const proof = await feed.act('probe', refOf(p), signal)
      if (!signal.aborted) show('verifyTitle', p, { proof, origin, freshLogin })
      return
    }
    if ((!p.saved || freshLogin) && !args.secret && args.passphrase === undefined) return show('connect', p, { origin, freshLogin })
    try {
      const data = await feed.act('connect', { ...refOf(p), pin: p.pin, ...args, expectedProtection: state.protection === 'none' ? 'device' : state.protection }, signal)
      if (signal.aborted) return
      dismiss()
      feed.show(data.terminalId, origin)
      onConnected?.(data.terminalId)
    } catch (e) {
      if (!signal.aborted && ['badKey', 'authFailed', 'needSecret'].includes(errCode(e))) {
        show('connect', p, { origin, freshLogin })
        if (p.auth === 'key' && p.saved && !p.hasPassphrase && args.passphrase === undefined && !args.secret && errCode(e) === 'badKey') return
      }
      throw e
    }
  }
  const start = p => job.run('connecting', signal => connect(p, {}, signal))
  const pick = e => handle('select', { terminalId: e.terminalId }, () => {
    dismiss(); feed.show(e.terminalId); onConnected?.(e.terminalId)
  })
  const lock = () => state.connected ? show('lockTitle') : handle('lock')
  const organize = (action, args) => handle(action, { ...args, expectedProtection: state.protection }, data => {
    const saved = data.profiles.find(p => p.id === data.selected)
    dismiss(); onSaved?.(saved)
    setNotice(`${t(action === 'copy' ? 'pasted' : 'moved')} · ${saved.name} → ${saved.folder || t('ungrouped')}`)
  })
  const message = (job.busy || job.error || notice) ? h('div', { className: 'ss-response' }, job.busy && h('div', { className: 'ss-row ss-between' },
    progress(t(job.busy)), job.busy === 'connecting' && button(t('abort'), job.abort, 'ss-ghost')),
    alertBox(job.error && t(job.error), ib('close', t('close'), () => job.setError(''))),
    notice && h('div', { className: 'ss-success ss-feedback', role: 'status' }, notice)) : null
  useEffect(() => { if (!canBrowse(state)) dismiss() }, [state.unlocked, state.loading, state.error, state.elsewhere, state.configured])
  useEffect(() => {
    if (!notice) return
    const timeout = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timeout)
  }, [notice])
  function renderDialog(organization) {
    if (!dialog || !canBrowse(state)) return null
    const { type, p, proof, folder = '' } = dialog
    let panel
    if (type === 'new' || type === 'editTitle') {
      panel = h(ProfileEditor, { t, initial: p, state, folder, job, feed, async finish(saved, launch, signal) {
        dismiss(); onSaved?.(saved)
        if (launch) await connect(saved, {}, signal, dialog.origin)
        else setNotice(t('updated'))
      } })
    } else if (type === 'tgEdit') panel = h(QuickTags, { t, profile: p, profiles: state.profiles, busy: !!job.busy,
      save: draft => job.run('working', async signal => {
        const tags = draft.read()
        if (JSON.stringify(tags) === JSON.stringify(p.tags)) return dismiss()
        await feed.act('save', { profile: { ...editable(p), tags }, mode: 'keep', expectedProtection: state.protection }, signal)
        if (!signal.aborted) { dismiss(); setNotice(t('updated')) }
      }) })
    else if (type === 'connect') panel = h(Login, { key: p.revision + p.pin + state.protection, t, profile: p, job,
      freshLogin: dialog.freshLogin, connect: (item, args, signal) => connect(item, args, signal, dialog.origin, dialog.freshLogin) })
    else if (type === 'pasteProfile' || type === 'moveProfile') panel = h(OrganizeProfile, {
      t, state, busy: !!job.busy, source: p, folder, copy: type === 'pasteProfile',
      save: args => organize(type === 'pasteProfile' ? 'copy' : 'move', { ...args, version: dialog.version }) })
    else if (type === 'settings') panel = h(SshSettings, { t, state, busy: !!job.busy, save: timeoutSec =>
      handle('settings', { timeoutSec, expectedProtection: state.protection, version: dialog.version }, () => {
        dismiss(); setNotice(t('updated'))
      }) })
    else if (type === 'details') {
      const active = state.terminals.some(e => e.profileId === p.id)
      const meta = (label, text) => bar(hint(t(label)), code(text))
      panel = stack(row(icon('server'), title(p.name)), code(endpoint(p)),
        row(button(withIcon('tag', t('tgEdit')), () => show('tgEdit', p), 'ss-small ss-ghost ss-accent', !!job.busy),
          ...p.tags.map(tag => h(TagBadges, { t, key: tag.name, tags: [tag] }))),
        meta('folder', p.folder || t('ungrouped')), meta('auth', t(p.auth) + ' · ' + t(p.saved ? 'saved' : 'unsaved')),
        meta('proxy', t(p.network?.proxy.type || 'direct')), meta('forward', String(p.network?.forwards.length || 0)),
        p.pin && stack(bar(hint(t('pin')), button(t('forget'), () => show('forgetTitle', p), 'ss-text', active || !!job.busy)), code(p.pin)),
        organization && row(button(withIcon('copy', t('copyProfile')), () => organization.copy(p), 'ss-small', !!job.busy),
          !!state.folders.length && button(withIcon('move', t('moveProfile')), () => show('moveProfile', p, { folder: p.folder }), 'ss-small', !!job.busy)),
        bar(button(withIcon('bin', t('delete')), () => show('deleteTitle', p), 'ss-danger ss-ghost', active || !!job.busy),
          button(withIcon('edit', t('edit')), () => show('editTitle', p), 'ss-primary', !!job.busy)))
    }
    else if (type === 'verifyTitle') {
      panel = stack(title(p.name), code(endpoint(p)), hint(t('verify')), h('div', { className: 'ss-card' }, code(proof.pin)),
        button(t('trust'), () => job.run('connecting', async signal => {
          const data = await feed.act('trust', { ...refOf(p), ...proof }, signal)
          if (signal.aborted) return
          const saved = data.profiles.find(x => x.id === p.id)
          if (!saved || saved.revision !== p.revision || saved.pin !== proof.pin) fail('stale')
          setDialog(null)
          await connect(saved, {}, signal, dialog.origin, dialog.freshLogin)
        }), 'ss-primary', !!job.busy))
    } else if (type === 'forgetTitle') {
      panel = h('form', { className: 'ss-stack', onSubmit(e) {
        e.preventDefault(); handle('forget', { ...refOf(p), pin: p.pin, confirmHost: e.currentTarget.elements.host.value })
      } }, code(endpoint(p)), code(p.pin), hint(t('confirmHost')), field(t('host'), input({ name: 'host', required: true })), submit(t('forget'), job.busy))
    } else if (type === 'deleteTitle') panel = stack(title(p.name), code(endpoint(p)), hint(t('deleteInfo')),
      button(t('delete'), () => handle('remove', refOf(p)), 'ss-danger', !!job.busy))
    else if (type === 'backup') panel = h(Backup, { t, feed, job, notice: msg => { dismiss(); setNotice(msg) }, protection: state.protection })
    else if (type === 'protect') panel = h(Master, { t, state, feed, changing: true, done() { dismiss(); setNotice(t('protectionChanged')) } })
    else if (type === 'lockTitle') panel = stack(hint(t('lockHint')),
      button(t('lock'), () => handle('lock'), 'ss-danger', !!job.busy))
    else if (type === 'removeFolder') panel = stack(title(folder), hint(t('ungroupNote')),
      button(t('delete'), () => handle('folder', { from: folder, to: '', version: dialog.version }, () => { dismiss(); onSaved?.() }), 'ss-danger', !!job.busy))
    else if (type === 'addFolder' || type === 'editFolder') panel = h('form', { className: 'ss-stack', onSubmit(e) {
      e.preventDefault()
      const to = e.currentTarget.elements.path.value.split('/').map(s => s.trim()).join('/')
      if (!to || to.split('/').some(part => !part)) return job.setError('badFolder')
      handle('folder', { from: type === 'addFolder' ? '' : folder, to, version: dialog.version, expectedProtection: state.protection }, () => { dismiss(); onSaved?.({ folder: to }) })
    } }, field(t('folderPath'), input({ name: 'path', required: true, maxLength: 240, 'data-first': '',
      defaultValue: type === 'addFolder' && folder ? folder + '/' : folder, placeholder: t('folderHint') })), submit(t('save'), job.busy))
    return h(Modal, { t, key: type + ':' + state.protection, label: t(type), close: dismiss, busy: job.busy,
      ...(type === 'tgEdit' ? { anchor: dialog.anchor, glyph: 'tag' } : {}) }, message, panel)
  }
  return { show, pick, start, lock, organize, dialog, dismiss, message, renderDialog, busy: !!job.busy }
}

function ProfileList({ t, state, a, compact, controls, organization }) {
  const { q, section, folded, setFolded, root } = controls
  const canConnect = state.session !== 'manager'
  const terminals = new Map()
  for (const e of state.terminals) {
    if (!terminals.has(e.profileId)) terminals.set(e.profileId, [])
    terminals.get(e.profileId).push(e)
  }
  function leaf(p, depth) {
    const links = (terminals.get(p.id) || []).filter(e => profileMatchesTerminal(p, e))
    const active = links.length > 0
    const online = links.some(e => e.state === 'online')
    const proxy = p.network?.proxy.type || 'direct'
    const auth = `${t(p.auth)} · ${t(p.saved ? 'saved' : 'unsaved')}`
    const address = endpoint(p)
    const status = [...new Set(links.map(e => t(e.state)))].join(' / ')
    const note = [p.name, address, status, p.tags?.map(tag => tag.name).join(', '), p.folder, auth, t(proxy)].filter(Boolean).join(' · ')
    const summary = h(Fragment, null,
      h('span', { className: 'ss-alias' }, h('span', { className: 'ss-hostIcon' }, icon('server', 15),
        active && h('i', { className: 'ss-dot' + (online ? '' : ' ss-busy') })),
        h('strong', { dir: 'auto', title: note }, p.name)),
      h('span', { className: 'ss-address', dir: 'ltr', title: address }, address),
      compact && h(TagBadges, { t, tags: p.tags, compact }),
      compact && h('span', { className: 'ss-itemEnd', 'aria-hidden': true },
        !active && proxy !== 'direct' && h('small', { title: t(proxy) }, icon('network', 13)),
        active ? h('small', { className: 'ss-accent' }, t('another')) : icon('arrow', 14)))
    const tagTitle = `${t('tgEdit')} · ${p.name}`
    const tagButton = !compact && h('button', { type: 'button', className: 'ss-btn ss-rowTags', disabled: a.busy,
      title: tagTitle, 'aria-label': tagTitle, 'aria-haspopup': 'dialog',
      onClick: e => a.show('tgEdit', p, { anchor: e.currentTarget }) },
      p.tags?.length ? h(TagBadges, { t, tags: p.tags }) : h(Fragment, null, icon('tag', 13), h('span', null, t('tgAdd'))))
    return h('li', { key: p.id, className: 'ss-profile', style: { '--ss-depth': depth },
      ...(organization && organization.sourceProps(p)) },
      organization && state.folders.length > 0 && h('button', { type: 'button', className: 'ss-btn ss-grip', disabled: a.busy,
        'aria-label': `${t('moveProfile')} · ${p.name}`, title: t('dragProfile'),
        onClick: () => a.show('moveProfile', p, { folder: p.folder }) }, icon('drag', 14)),
      h('button', { type: 'button', className: 'ss-btn ss-entry', title: note, disabled: a.busy,
        'aria-keyshortcuts': organization ? 'Control+C Meta+C' : undefined,
        'aria-label': `${t(compact ? active ? 'another' : 'connect' : 'details')} · ${note}`,
        onClick: () => compact ? a.start(p) : a.show('details', p) }, summary),
      !compact && h(Fragment, null, tagButton, h('span', { className: 'ss-profileMeta' },
          section === 'recent' && p.folder && h('small', { className: 'ss-path', title: p.folder }, p.folder),
          proxy !== 'direct' && h('span', { title: t(proxy), 'aria-label': t(proxy) }, icon('network', 14)),
          h('span', { className: p.saved ? 'ss-auth' : 'ss-auth ss-unsaved', title: auth, 'aria-label': auth },
            icon(p.auth === 'key' ? 'key' : 'lock', 13), t(p.saved ? p.auth : 'unsaved'))),
        h('div', { className: 'ss-itemTools' },
          ib('copy', `${t('copyProfile')} · ${p.name}`, () => organization.copy(p), a.busy),
          ib('edit', `${t('edit')} · ${p.name}`, () => a.show('editTitle', p), a.busy),
          ib('dots', `${t('details')} · ${p.name}`, () => a.show('details', p), a.busy),
          canConnect && button(withIcon(active ? 'plus' : 'ssh', t(active ? 'another' : 'connect'), 14),
            () => a.start(p), 'ss-connect', a.busy, `${t(active ? 'another' : 'connect')} · ${p.name} · ${address}`))))
  }
  function folder(node, depth) {
    const { path, folders, items, name, count } = node
    const open = !folded.has(path)
    function toggle() {
      setFolded(old => {
        const next = new Set(old)
        if (next.has(path)) next.delete(path); else next.add(path)
        return next
      })
    }
    const action = (type, glyph, text = type) => ib(glyph, `${t(text)} · ${path}`, () => a.show(type, null, { folder: path }), a.busy)
    return h('li', { key: 'folder:' + path, className: 'ss-branch', style: { '--ss-depth': depth } },
      h('div', { className: 'ss-folderRow', ...organization?.dropProps(path),
        onKeyDown: e => organization?.shortcuts(e, null, path) },
        h('button', { type: 'button', className: 'ss-btn ss-folder', 'aria-expanded': open, onClick: toggle,
          onKeyDown(e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            if (open === (e.key === 'ArrowLeft')) toggle()
          }, title: path }, icon(open ? 'down' : 'step', 13), icon(open ? 'folderOpen' : 'folder'),
        h('span', { dir: 'auto' }, name), h('small', null, count)),
        !compact && h('div', { className: 'ss-folderTools' },
          organization.copied && ib('paste', `${t('pasteInto')} · ${path}`, () => organization.paste(path), a.busy),
          action('new', 'plus'),
          depth < 5 && action('addFolder', 'folderAdd', 'addChild'), action('editFolder', 'edit'), action('removeFolder', 'bin', 'unfolder'))),
      open && h('ul', { className: 'ss-children' }, folders.map(f => folder(f, depth + 1)), items.map(p => leaf(p, depth + 1)),
        !count && !folders.length && h('li', { className: 'ss-emptyFolder' }, compact ? null :
          button(withIcon('plus', t('new')), () => a.show('new', null, { folder: path }), 'ss-text', a.busy))))
  }
  if (!root.count && !root.folders.length) return h('div', { className: 'ss-noMatch' },
    hint(t(q || controls.tag || section !== 'all' ? 'noResults' : 'empty')),
    (q || controls.tag || section !== 'all') && button(t('clearFilter'), controls.clear, 'ss-text ss-accent'))
  return h('ul', { className: 'ss-library', 'aria-label': t('title') },
    root.folders.map(f => folder(f, 0)), root.items.map(p => leaf(p, 0)))
}

function useLibraryView(state, quick = false) {
  const [q, setQuery] = useState('')
  const [section, setSection] = useState('all')
  const [tag, setTag] = useState('')
  const known = React.useMemo(() => quick ? new Map() : ssKnownTags(state.profiles), [state.profiles, quick])
  const activeTag = known.has(tag) ? tag : ''
  useEffect(() => { if (tag && !activeTag) setTag('') }, [tag, activeTag])
  const [normal, setNormal] = useState(new Set())
  const [filtered, setFiltered] = useState(new Set())
  const searching = !!activeTag || q.trim() !== ''
  const setQ = value => { setQuery(value); setFiltered(new Set()) }
  const selectSection = key => { setSection(key); setQ('') }
  const clear = () => { setTag(''); selectSection('all') }
  const root = React.useMemo(() => libraryTree(state.profiles, state.folders, section, q, activeTag), [state.profiles, state.folders, section, q, activeTag])
  const folded = searching ? filtered : normal
  const setFolded = searching ? setFiltered : setNormal
  const anyClosed = folded.size > 0
  function reveal(p) {
    clear()
    if (p?.folder) setNormal(old => new Set([...old].filter(f => p.folder !== f && !p.folder.startsWith(f + '/'))))
  }
  useEffect(() => {
    if (!state.unlocked) { clear(); setNormal(new Set()) }
  }, [state.unlocked])
  const tabs = (t, busy, organization) => h('div', { className: 'ss-filters', role: 'group', 'aria-label': t('filter') },
    ...[['all', 'server'], ['recent', 'recent'], ...(!quick && (state.folders.length || section === 'ungrouped') ? [['ungrouped', 'folder']] : [])]
      .map(([key, glyph]) => h('button', { type: 'button', key, onClick: () => selectSection(key), 'aria-pressed': section === key,
        ...(key === 'ungrouped' && organization && { ...organization.dropProps(''), onKeyDown: e => organization.shortcuts(e, null, '') }),
        className: 'ss-btn ss-filter', disabled: busy }, icon(glyph, 14), t(key), key === 'all' && h('small', null, state.profiles.length))),
    !quick && known.size > 0 && h(TagFilter, { t, known, value: activeTag, onChange: name => { setTag(name); setFiltered(new Set()) } }))
  const collapse = t => root.folders.length > 0 && ib(anyClosed ? 'expandAll' : 'collapseAll', t(anyClosed ? 'expandAll' : 'collapseAll'),
    () => setFolded(anyClosed ? new Set() : new Set(state.folders)))
  return { q, setQ, section, tag, root, folded, setFolded, tabs, collapse, clear, reveal }
}

function Connections({ t, terminals, a }) {
  if (!terminals.length) return null
  return h('div', { className: 'ss-connections', 'aria-label': t('terminals') },
    terminals.map(e => h('button', { key: e.terminalId, className: 'ss-btn ss-live', type: 'button', disabled: a.busy,
      onClick: () => a.pick(e), title: `${t('switchTab')} · ${e.target} · ${e.terminalId} · ${t(e.state)}` },
    h('i', { className: 'ss-dot' + (e.state === 'online' && !e.busy ? '' : ' ss-busy') }),
    h('span', null, terminalName(e)), e.state !== 'online' && h('small', null, t(e.state)), icon('arrow', 13))))
}

function Manager({ t, session, pool, Portal, goChat, openBoard }) {
  const [state, feed] = useFeed(pool, session)
  const gate = useLibrary(state, feed, true)
  const view = useLibraryView(state)
  const a = useActions({ t, feed, state, onConnected: () => { goChat(); openBoard(session) }, onSaved: view.reveal })
  const organization = useOrganization({ t, state, a, view })
  const empty = !state.profiles.length && !state.folders.length
  const add = () => a.show('new')
  const newButton = () => button(withIcon('plus', t('new')), add, 'ss-primary', a.busy)
  const folderButton = () => button(withIcon('folderAdd', t('addFolder')), () => a.show('addFolder'), 'ss-plain', a.busy)
  const backup = () => a.show('backup')
  return h('div', { className: 'ss ss-page', ...guard, onKeyDown(e) {
    e.stopPropagation()
    if (a.dialog || e.target.closest('input, textarea, [contenteditable], [role=combobox]')) return
    organization.shortcuts(e, null)
  } }, h('style', null, css),
    h('div', { className: 'ss-shell' },
      h('header', { className: 'ss-pageHead' },
        h('div', { className: 'ss-hgroup' }, ib('back', t('back'), goChat), heading(t('title'))),
        !gate && h('div', { className: 'ss-tools' }, ib('settings', t('settings'), () => a.show('settings'), a.busy),
          ib('transfer', t('backup'), backup, a.busy),
          ib('shield', t('protect'), () => a.show('protect'), a.busy),
          state.unlocked && ib('lock', t('lock'), a.lock, a.busy),
          !empty && h(Fragment, null, h('span', { className: 'ss-divider' }), folderButton(), newButton()))),
      gate ? h('section', { className: 'ss-locked' }, icon('lock', 23), h(Master, { t, state, feed, gate })) :
        h('section', { className: 'ss-listPane' },
          state.cleanupWarning && alertBox(t('cleanupWarning')), state.migrationWarning && alertBox(t('migrationWarning')),
          !a.dialog && a.message,
          empty ? h('div', { className: 'ss-empty' }, h('div', { className: 'ss-emptyArt', 'aria-hidden': true }, icon('server', 52), icon('ssh', 31)),
            heading(t('empty')), row(newButton(), folderButton()), button(withIcon('transfer', t('import')), backup, 'ss-ghost ss-small', a.busy)) :
            h(Fragment, null,
              h(Connections, { t, a, terminals: state.terminals }),
              h('div', { className: 'ss-toolbar' }, view.tabs(t, a.busy, organization),
                h('div', { className: 'ss-tools' }, searchBox(t, view.q, view.setQ), view.collapse(t), ib('refresh', t('refresh'), feed.refresh, a.busy))),
              organization.clipboard,
              session === 'manager' && hint(t('noChat')),
              h(ProfileList, { t, state, a, controls: view, organization })))),
    a.dialog && h(Portal, null, a.renderDialog(organization)))
}
