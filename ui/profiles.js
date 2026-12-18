const ProfileNetwork = React.memo(NetworkSettings)

// The folder draft does not change the login identity. Keep its keystrokes
// inside the combobox and read the exact value on submit, without a timer.
const ProfileFolder = React.memo(function ProfileFolder({ label, placeholder, initial, folders, draft }) {
  const [value, setValue] = useState(initial)
  return folderInput({ label, placeholder, folders, value, onChange: next => {
    draft.current = next
    setValue(next)
  } })
})

function ProfileEditor({ t, feed, state, initial, folder, finish, job }) {
  const tagDraft = useRef(null), passwordId = React.useId()
  const [network, setNetwork] = useState(() => networkDraft(initial))
  const [form, setForm] = useState(() => initial ? editable(initial) : {
    host: '', port: 22, username: '', name: '', auth: 'password', folder, tags: [],
  })
  const folderDraft = useRef(form.folder)
  const keys = state.keys || []
  const [choice, setChoice] = useState({ mode: !initial ? 'replace' : initial.saved ? 'keep' : 'clear' })
  const [clearLogin, setClearLogin] = useState(false)
  const changeTags = React.useCallback(tags => setForm(f => ({ ...f, tags })), [])
  const { setError } = job
  const chooseKey = React.useCallback(next => { setError(''); setChoice(next) }, [setError])
  const key = form.auth === 'key'
  const changed = initial && (initial.host !== form.host || initial.username !== form.username ||
    initial.port !== Number(form.port) || initial.auth !== form.auth)
  const canKeep = !changed && initial?.saved
  const keyMode = !canKeep && choice.mode === 'keep' ? 'choose' : choice.mode
  const stale = React.useMemo(() => {
    if (!key) return false
    const selected = keyMode === 'keep' ? boundKeyRef(initial) : choice.keyRef
    return selected && !keyByRef(keys, selected)
  }, [keyMode, key, initial, choice.keyRef, keys])
  const disabled = job.busy || (key && keyMode === 'choose') || stale || network.auth === 'choose'
  // A new draft may be filled out in any order. Existing identities must not
  // carry a password or private-key file over to a different login target.
  const loginKey = initial ? JSON.stringify([form.host, form.port, form.username, form.auth, keyMode, clearLogin]) : form.auth
  const set = (k, v) => {
    if (['host', 'port', 'username', 'auth'].includes(k)) {
      setClearLogin(false)
      if (initial?.saved) setChoice({ mode: 'keep' }) // becomes “choose” if the target differs
      else if (k === 'auth') setChoice({ mode: v === 'key' && keys.length ? 'choose' : initial ? 'clear' : 'replace' })
      else if (initial && choice.mode === 'useKey') setChoice({ mode: 'choose' })
    }
    setForm(f => ({ ...f, [k]: v }))
  }
  const control = (name, extra = {}) => field(t(name), input({ value: form[name], required: true,
    onChange: e => set(name, e.target.value), ...extra }))
  function save(e) {
    e.preventDefault()
    const el = e.currentTarget
    const connect = e.nativeEvent.submitter?.value === 'connect'
    job.run('working', async signal => {
      if (stale) fail('stale')
      const { elements: controls } = el
      const loginPassword = key ? null : controls.credential
      const edited = !key && loginPassword.dataset.edited === 'true'
      const actual = key ? keyMode : profilePasswordMode(initial?.saved, changed, clearLogin || (edited && !loginPassword.value),
        (!canKeep || edited) && !!loginPassword.value)
      if (actual === 'choose') fail(changed && initial.saved ? 'credentialBound' : 'keyChoose')
      const tags = tagDraft.current.read()
      const settings = networkPayload(network, controls)
      const args = { profile: { ...form, name: controls.profileName.value, folder: folderDraft.current, tags, port: Number(form.port) },
        mode: actual, network: settings,
        expectedProtection: state.protection }
      if (actual === 'useKey') args.keyRef = choice.keyRef
      else if (actual === 'replace' && key) {
        args.keyName = readKeyName(controls)
        args.rememberPassphrase = controls.rememberPassphrase?.checked === true
        args.secret = await readKeyFile(controls)
      } else if (actual === 'replace') {
        // A validation/write failure must not silently turn a replacement into
        // 'keep' or 'clear' on resubmit. The draft lives only in this input.
        args.secret = { password: loginPassword.value }
      }
      if (signal.aborted) return
      const data = await feed.act('save', args, signal)
      if (signal.aborted) return
      if (loginPassword && actual === 'replace') loginPassword.value = ''
      const saved = data.profiles.find(p => p.id === data.selected)
      if (!saved || (data.selectedRevision && data.selectedRevision !== saved.revision)) fail('stale')
      // Reuse the verified password for this one explicit, already-pinned
      // login. Never put it in a dialog, saved profile or pending trust state.
      const once = connect && saved.pin && saved.needsPassphrase ? args.secret?.passphrase : undefined
      await finish(saved, connect, signal, actual === 'replace' && key, once)
    })
  }
  return h('form', { className: 'ss-profileEditor', onSubmit: save, autoComplete: 'off' }, h('fieldset', { className: 'ss-stack', disabled: !!job.busy },
    h('div', { className: 'ss-grid2' }, field(t('name'), input({ name: 'profileName', defaultValue: form.name,
      required: true, placeholder: t('nameHint'), 'data-first': '', maxLength: 64 })),
      h(ProfileFolder, { label: t('folder'), placeholder: t('ungrouped'), folders: state.folders,
        initial: form.folder, draft: folderDraft, busy: !!job.busy })),
    h('div', { className: 'ss-gridPort' }, control('host', { placeholder: 'server.example.com', maxLength: 253 }),
      control('port', { type: 'number', min: 1, max: 65535 })),
    h('div', { className: 'ss-grid2' }, control('username', { maxLength: 96 }),
      field(t('auth'), select(['password', 'key'], t, form.auth, val => set('auth', val)))),
    key ? h(ProfileKey, { t, locale: t('sshKeys'), busy: !!job.busy, keys, original: canKeep ? initial : null,
      unlink: !!initial?.keyId, choice, onChange: chooseKey }) :
      h('div', { className: 'ss-field' },
        bar(h('label', { htmlFor: passwordId }, t('loginPassword')),
          initial?.saved && button(t(clearLogin ? 'undoClear' : initial.keyId ? 'unlinkLogin' : 'clearPassword'),
            () => setClearLogin(value => !value), 'ss-text ' + (clearLogin ? 'ss-accent' : 'ss-danger'))),
        h(LoginPassword, { key: loginKey, id: passwordId, t, feed, version: state.catalogVersion, busy: job.busy,
          saved: canKeep && !clearLogin ? initial : null, disabled: clearLogin,
          required: !clearLogin && !!changed && !!initial?.saved,
          placeholder: t(clearLogin ? 'promptOnSave' : changed && initial.saved ? 'newPasswordRequired' : 'optionalPassword') })),
    changed && initial.saved && hint(t('bound'), 'ss-warn'),
    stale && alertBox(t('stale')),
    key && keyMode === 'replace' && h(KeyFileFields, { key: loginKey, t, job }),
    h(TagEditor, { t, locale: t('tags'), tags: form.tags, onChange: changeTags, profiles: state.profiles, draftRef: tagDraft }),
    h(ProfileNetwork, { t, locale: t('proxy'), busy: !!job.busy, net: network, set: setNetwork, original: initial?.network }),
    h('div', { className: 'ss-row ss-submitTools' }, submit(t('save'), disabled),
      state.session !== 'manager' && submit(t('saveAndConnect'), disabled, 'connect'))))
}

function Login({ t, profile: p, job, connect, keys = [], version, reconnect = false, freshLogin = false }) {
  const passwordId = React.useId()
  const key = p.auth === 'key'
  const temporary = reconnect || freshLogin
  const [choice, setChoice] = useState(() => ({
    mode: key && p.saved && (!freshLogin || p.needsPassphrase) ? 'keep' : key && !temporary && keys.length ? 'choose' : 'replace' }))
  const [link, setLink] = useState(false)
  // Consent covers the profiles that used this key when the box was checked.
  // A new catalog invalidates it without discarding the temporary login.
  const [consent, setConsent] = useState(null)
  const scopeChanged = consent !== null && consent !== version
  const bound = choice.mode === 'keep'
  const file = choice.mode === 'replace'
  const ref = bound ? boundKeyRef(p) : choice.keyRef
  const selected = keyByRef(keys, ref)
  const stale = !temporary && ref && !selected
  const savedPhrase = bound ? p.hasPassphrase : selected?.hasPassphrase
  const needs = bound ? p.needsPassphrase || (temporary && savedPhrase) : selected?.encrypted && !savedPhrase
  const prompt = needs || savedPhrase
  const passwordRequired = !!needs || (consent != null && !scopeChanged)
  const disabled = job.busy || stale || choice.mode === 'choose'
  function choose(next) {
    setChoice(next)
    setLink(false)
    setConsent(null)
    job.setError('')
  }
  function send(e) {
    e.preventDefault()
    if (disabled) return
    const controls = e.currentTarget.elements
    job.run('connecting', async signal => {
      const payload = {}
      const remember = !temporary && controls.remember?.checked === true
      const rememberPassphrase = !temporary && controls.rememberPassphrase?.checked === true
      if (!key) {
        payload.secret = { password: takeCredential(controls) }
        if (remember) payload.remember = true
      } else if (file) {
        if (remember) Object.assign(payload, { remember, rememberPassphrase, keyName: readKeyName(controls) })
        payload.secret = await readKeyFile(controls)
      } else {
        if (prompt) {
          const passphrase = takeCredential(controls)
          if (!passphrase && passwordRequired) fail('keyEnterPhrase')
          if (passphrase) payload.passphrase = passphrase
        }
        // Explicitly choose the bound unencrypted key for a manual retry.
        if (temporary && bound && !prompt) payload.passphrase = ''
        if (!temporary) {
          if (!bound || rememberPassphrase) payload.keyRef = ref
          if (remember || rememberPassphrase) Object.assign(payload, { remember: true, rememberPassphrase })
          if (rememberPassphrase) {
            if (scopeChanged || consent == null) fail('keyConfirmRequired')
            payload.version = consent
          }
        }
      }
      if (!signal.aborted) await connect(p, payload, signal)
    })
  }
  return h('form', { className: 'ss-keyLogin', onSubmit: send, autoComplete: 'off' },
    h('fieldset', { className: 'ss-stack', disabled: !!job.busy },
    row(icon('server'), title(p.name), code(endpoint(p))),
    h('details', { className: 'ss-settings' }, h('summary', null, t('pin')), code(p.pin)),
    key && (p.saved || (!temporary && (keys.length > 0 || !file))) && h(KeyPicker, { t, locale: t('sshKeys'), busy: !!job.busy, choice, original: p.saved ? p : null,
      keys: temporary ? [] : keys, onChange: choose, login: true, temporary }),
    stale && alertBox(t('stale')),
    !key ? h(Fragment, null,
      h('div', { className: 'ss-field' }, h('label', { htmlFor: passwordId }, t('loginPassword')),
        h(LoginPassword, { id: passwordId, t, busy: job.busy, 'data-first': '', required: true })),
      !temporary && checkbox(t('remember'), { name: 'remember', defaultChecked: false })) :
      file ? h(KeyFileFields, { t, job, login: true, temporary }) :
      !stale && choice.mode !== 'choose' && h(Fragment, { key: ref ? `${ref.id}:${ref.revision}` : 'bound' },
        prompt && field(t('passphrase'), password({ name: 'credential', autoComplete: 'off', 'data-first': '', required: passwordRequired,
          placeholder: t(passwordRequired ? 'keyEnterPhrase' : 'keyRetryPhrase') })),
        !temporary && !bound && checkbox(t('keyRememberLink'), { name: 'remember', checked: link,
          onChange: e => { setLink(e.currentTarget.checked); setConsent(null) } }),
        !temporary && prompt && ref && (bound || link) && checkbox(t('keyRememberShared'), { name: 'rememberPassphrase',
          checked: consent != null && !scopeChanged, disabled: version == null,
          onChange: e => { setConsent(e.currentTarget.checked ? version : null); job.setError('') } }),
        scopeChanged && h('p', { role: 'status', className: 'ss-hint ss-warn' }, t('keyScopeChanged'))),
    submit(t('connect'), disabled)))
}

function Backup({ t, feed, job, notice, state }) {
  const { protection } = state
  const [mode, setMode] = useState('importPaste')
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
  const modes = ['importPaste', 'importFiles', ...(protection === 'none' ? [] : ['export'])]
  return h('div', { className: 'ss-stack ss-import' },
    h('div', { className: 'ss-filters', role: 'group', 'aria-label': t('backup') }, modes.map(id =>
      h('button', { key: id, type: 'button', className: 'ss-btn ss-filter', disabled: !!job.busy, 'aria-pressed': mode === id,
        onClick() { job.setError(''); setMode(id) } }, t(id)))),
    mode === 'export' ? h(Fragment, null, hint(t('keyBackupHint')), portable && h(Fragment, null, hint(t('portable')),
      field(t('portablePass'), password({ ref: passwordRef, maxLength: 1024 })),
      field(t('confirmBackup'), password({ ref: confirmRef, maxLength: 1024 }))),
    row(button(withIcon('transfer', t('download')), () => job.run('working', signal => saveBackup(signal, false)), 'ss-primary', !!job.busy),
      button(withIcon('copy', t('backupCopy')), () => job.run('working', signal => saveBackup(signal, true)), 'ss-ghost', !!job.busy))) :
    h(ImportProfiles, { key: mode, t, state, feed, job, notice, paste: mode === 'importPaste' }))
}

function useActions({ t, feed, state, onConnected, onSaved }) {
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const [attempt, setAttempt] = useState(null)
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
  const openDataDir = () => handle('openDataDir', {}, () => setNotice(t('dataDirOpened')))
  async function connect(p, args, signal, origin = feed.get().board, freshLogin = false) {
    if (state.session === 'manager') fail('missingAgent')
    if (p.pin && (!p.saved || p.needsPassphrase || freshLogin) && !args.secret && !args.keyRef && args.passphrase === undefined) {
      return show('connect', p, { origin, freshLogin })
    }
    setAttempt({ name: p.name, stage: p.pin ? 'connecting' : 'probeHost' })
    try {
      if (!p.pin) {
        const proof = await feed.act('probe', refOf(p), signal)
        if (!signal.aborted) show('verifyTitle', p, { proof, origin, freshLogin })
        return
      }
      const data = await feed.act('connect', { ...refOf(p), pin: p.pin, ...args, expectedProtection: state.protection === 'none' ? 'device' : state.protection }, signal)
      if (signal.aborted) return
      dismiss()
      feed.show(data.terminalId, origin)
      onConnected?.(data.terminalId)
    } catch (e) {
      if (p.pin && !signal.aborted && ['badKey', 'authFailed', 'needSecret'].includes(errCode(e))) {
        show('connect', p, { origin, freshLogin })
      }
      throw e
    } finally { setAttempt(null) }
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
  const connecting = job.busy && (attempt || job.busy === 'connecting')
  const message = (job.busy || job.error || notice) ? h('div', { className: 'ss-response' },
    connecting ? h(ConnectionStatus, { t, name: attempt?.name || dialog?.p?.name, abort: job.abort,
      stage: attempt?.stage || (dialog?.type === 'verifyTitle' ? 'saveTrust' : 'connecting') }) : job.busy && progress(t(job.busy)),
    job.error === 'connectCancelled' ? h('div', { className: 'ss-row ss-between ss-dim', role: 'status' },
      h('small', null, t('connectCancelled')), ib('close', t('close'), () => job.setError(''))) :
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
    const keyDialog = ['sshKeys', 'keyNew', 'keyEdit', 'keyRemove'].includes(type)
    let panel
    if (type === 'new' || type === 'editTitle') {
      panel = h(ProfileEditor, { t, initial: p, state, folder, job, feed, async finish(saved, launch, signal, importedFile, once) {
        dismiss(); onSaved?.(saved)
        if (launch) await connect(saved, once ? { passphrase: once } : {}, signal, dialog.origin)
        else setNotice(importedFile && saved.keyName ? [t('updated'), saved.keyType, saved.keyName].filter(Boolean).join(' · ') : t('updated'))
      } })
    } else if (type === 'tgEdit') panel = h(QuickTags, { t, profile: p, profiles: state.profiles, busy: !!job.busy,
      save: draft => job.run('working', async signal => {
        const tags = draft.read()
        if (JSON.stringify(tags) === JSON.stringify(p.tags)) return dismiss()
        await feed.act('save', { profile: { ...editable(p), tags }, mode: 'keep', expectedProtection: state.protection }, signal)
        if (!signal.aborted) { dismiss(); setNotice(t('updated')) }
      }) })
    else if (type === 'connect') panel = h(Login, { key: p.revision + p.pin + state.protection, t, profile: p, job,
      keys: state.keys || [], version: state.catalogVersion,
      freshLogin: dialog.freshLogin, connect: (item, args, signal) => connect(item, args, signal, dialog.origin, dialog.freshLogin) })
    else if (type === 'pasteProfile' || type === 'moveProfile') panel = h(OrganizeProfile, {
      t, state, busy: !!job.busy, source: p, folder, copy: type === 'pasteProfile',
      save: args => organize(type === 'pasteProfile' ? 'copy' : 'move', { ...args, version: dialog.version }) })
    else if (type === 'settings') panel = h(SshSettings, { t, state, busy: !!job.busy, openDataDir, save: settings =>
      handle('settings', { ...settings, expectedProtection: state.protection, version: dialog.version }, () => {
        dismiss(); setNotice(t('updated'))
      }) })
    else if (keyDialog) {
      panel = h(KeyManager, { t, state, feed, job, dialog, show, setNotice, openDataDir })
    } else if (type === 'details') {
      const active = state.terminals.some(e => e.profileId === p.id)
      const linked = keyByRef(state.keys || [], boundKeyRef(p))
      const meta = (label, text) => bar(hint(t(label)), code(text))
      panel = stack(row(icon('server'), title(p.name)), code(endpoint(p)),
        row(button(withIcon('tag', t('tgEdit')), () => show('tgEdit', p), 'ss-small ss-ghost ss-accent', !!job.busy),
          ...p.tags.map(tag => h(TagBadges, { t, key: tag.name, tags: [tag] }))),
        meta('folder', p.folder || t('ungrouped')), meta('auth', t(p.auth) + ' · ' + t(p.saved ? 'saved' : 'unsaved')),
        p.keyName && h(Fragment, null, meta('sshKeys', linked ? keyCaption(t, linked) : p.keyName),
          linked ? h(PublicKey, { t, item: linked, key: keyToken(linked), busy: !!job.busy, showType: !linked.keyType }) : alertBox(t('stale')),
          hint(t('keyIndependent'))),
        meta('proxy', t(p.network?.proxy.type || 'direct')),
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
    else if (type === 'backup') panel = h(Backup, { t, feed, job, state, notice: msg => { dismiss(); onSaved?.(); setNotice(msg) } })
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
      ...(keyDialog ? { glyph: 'key' } : {}),
      ...(type === 'backup' ? { glyph: 'transfer' } : {}),
      ...(type === 'tgEdit' ? { anchor: dialog.anchor, glyph: 'tag' } : {}) }, message,
      h(KeyFeed.Provider, { value: feed, key: state.catalogVersion?.split(':', 2).join(':') }, panel))
  }
  return { show, pick, start, lock, organize, dialog, dismiss, message, renderDialog, busy: !!job.busy }
}

// Keep the drag/keyboard wrappers live, but reuse the contents of unchanged
// rows when a query, folder, another terminal, or the dialog state changes.
const ProfileContents = React.memo(function ProfileContents({ t, p, active, online, status, section, compact,
  canConnect, movable, busy, show, start, copy }) {
    const proxy = p.network?.proxy.type || 'direct'
    const auth = [t(p.auth), p.keyType, p.keyName, p.publicPreview,
      t(p.needsPassphrase ? 'keyNeedsPhrase' : p.saved ? 'saved' : 'unsaved')].filter(Boolean).join(' · ')
    const address = endpoint(p)
    const note = [p.name, address, status, p.tags?.map(tag => tag.name).join(', '), p.folder, auth, t(proxy)].filter(Boolean).join(' · ')
    const summary = h(Fragment, null,
      h('span', { className: 'ss-alias' }, h('span', { className: 'ss-hostIcon' }, icon('server', 15),
        active && h('i', { className: 'ss-dot' + (online ? '' : ' ss-busy') })),
        h('strong', { dir: 'auto', title: note }, profileListName(p.name))),
      h('span', { className: 'ss-address', dir: 'ltr', title: busy ? undefined : address }, address),
      p.keyId && h('span', { className: 'ss-keyType', 'data-compact': compact, dir: 'ltr',
        title: keyTypeText(t, profileKeyInfo(p)) }, p.keyType || icon('key', 12)),
      compact && h(TagBadges, { t, tags: p.tags, compact }),
      compact && h('span', { className: 'ss-itemEnd', 'aria-hidden': true },
        !active && proxy !== 'direct' && h('small', { title: t(proxy) }, icon('network', 13)),
        active ? h('small', { className: 'ss-accent' }, t('another')) : icon('arrow', 14)))
    const tagTitle = `${t('tgEdit')} · ${p.name}`
    const tagButton = !compact && h('button', { type: 'button', className: 'ss-btn ss-rowTags', disabled: busy,
      title: tagTitle, 'aria-label': tagTitle, 'aria-haspopup': 'dialog',
      onClick: e => show('tgEdit', p, { anchor: e.currentTarget }) },
      p.tags?.length ? h(TagBadges, { t, tags: p.tags }) : h(Fragment, null, icon('tag', 13), h('span', null, t('tgAdd'))))
    return h(Fragment, null,
      movable && h('button', { type: 'button', className: 'ss-btn ss-grip', disabled: busy,
        'aria-label': `${t('moveProfile')} · ${p.name}`, title: t('dragProfile'),
        onClick: () => show('moveProfile', p, { folder: p.folder }) }, icon('drag', 14)),
      h('button', { type: 'button', className: 'ss-btn ss-entry', title: busy ? undefined : note, disabled: busy,
        'aria-keyshortcuts': !compact ? 'Control+C Meta+C' : undefined,
        'aria-label': `${t(compact ? active ? 'another' : 'connect' : 'details')} · ${note}`,
        onClick: () => compact ? start(p) : show('details', p) }, summary),
      !compact && h(Fragment, null, tagButton, h('span', { className: 'ss-profileMeta' },
          section === 'recent' && p.folder && h('small', { className: 'ss-path', title: p.folder }, p.folder),
          proxy !== 'direct' && h('span', { title: t(proxy), 'aria-label': t(proxy) }, icon('network', 14)),
          h('span', { className: !p.saved ? 'ss-auth ss-unsaved' : p.keyType ? 'ss-auth ss-authKey' : 'ss-auth', title: auth, 'aria-label': auth },
            icon(p.auth === 'key' ? 'key' : 'lock', 13), p.keyType || t(p.saved ? p.auth : 'unsaved'))),
        h('div', { className: 'ss-itemTools' },
          ib('copy', `${t('copyProfile')} · ${p.name}`, () => copy(p), busy),
          ib('edit', `${t('edit')} · ${p.name}`, () => show('editTitle', p), busy),
          ib('dots', `${t('details')} · ${p.name}`, () => show('details', p), busy),
          canConnect && button(withIcon(active ? 'plus' : 'ssh', t(active ? 'another' : 'connect'), 14),
            () => start(p), 'ss-connect', busy, `${t(active ? 'another' : 'connect')} · ${p.name} · ${address}`))))
})

const FolderContents = React.memo(function FolderContents({ t, path, name, count, open, setFolded, compact, depth,
  busy, show, copied, paste }) {
    function toggle() {
      setFolded(old => {
        const next = new Set(old)
        if (next.has(path)) next.delete(path); else next.add(path)
        return next
      })
    }
    const action = (type, glyph, text = type) => ib(glyph, `${t(text)} · ${path}`, () => show(type, null, { folder: path }), busy)
    return h(Fragment, null,
        h('button', { type: 'button', className: 'ss-btn ss-folder', 'aria-expanded': open, onClick: toggle,
          onKeyDown(e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            if (open === (e.key === 'ArrowLeft')) toggle()
          }, title: path }, icon(open ? 'down' : 'step', 13), icon(open ? 'folderOpen' : 'folder'),
        h('span', { dir: 'auto' }, name), h('small', null, count)),
        !compact && h('div', { className: 'ss-folderTools' },
          copied && ib('paste', `${t('pasteInto')} · ${path}`, () => paste(path), busy),
          action('new', 'plus'),
          depth < 5 && action('addFolder', 'folderAdd', 'addChild'), action('editFolder', 'edit'), action('removeFolder', 'bin', 'unfolder')))
})

function ProfileList({ t, state, a, compact, controls, organization }) {
  const { q, section, folded, setFolded, root } = controls
  const show = useViewEvent(a.show), start = useViewEvent(a.start)
  const copy = useViewEvent(organization?.copy), paste = useViewEvent(organization?.paste)
  const locale = t('title'), busy = a.busy, canConnect = state.session !== 'manager'
  const movable = !!organization && state.folders.length > 0
  const terminals = React.useMemo(() => {
    const byProfile = new Map()
    for (const e of state.terminals) {
      if (!byProfile.has(e.profileId)) byProfile.set(e.profileId, [])
      byProfile.get(e.profileId).push(e)
    }
    return byProfile
  }, [state.terminals])
  function leaf(p, depth) {
    const links = terminals.get(p.id)?.filter(e => profileMatchesTerminal(p, e))
    const active = !!links?.length, online = active && links.some(e => e.state === 'online')
    const status = active ? [...new Set(links.map(e => t(e.state)))].join(' / ') : ''
    return h('li', { key: p.id, className: 'ss-profile', style: { '--ss-depth': depth },
      ...(organization && organization.sourceProps(p)) },
      h(ProfileContents, { t, locale, p, active, online, status, section, compact, canConnect, movable, busy, show, start, copy }))
  }
  function folder(node, depth) {
    const { path, folders, items, name, count } = node
    const open = !folded.has(path)
    return h('li', { key: 'folder:' + path, className: 'ss-branch', style: { '--ss-depth': depth } },
      h('div', { className: 'ss-folderRow', ...organization?.dropProps(path),
        onKeyDown: e => organization?.shortcuts(e, null, path) },
        h(FolderContents, { t, locale, path, name, count, open, setFolded, compact, depth, busy, show, copied: !!organization?.copied, paste })),
      open && h('ul', { className: 'ss-children' }, folders.map(f => folder(f, depth + 1)), items.map(p => leaf(p, depth + 1)),
        !count && !folders.length && h('li', { className: 'ss-emptyFolder' }, compact ? null :
          button(withIcon('plus', t('new')), () => a.show('new', null, { folder: path }), 'ss-text', a.busy))))
  }
  if (!root.count && !root.folders.length) return h('div', { className: 'ss-noMatch' },
    hint(t(q || controls.tag || section !== 'all' ? 'noResults' : 'empty')),
    (q || controls.tag || section !== 'all') && button(t('clearFilter'), controls.clear, 'ss-text ss-accent'))
  return h('ul', { className: 'ss-library', 'aria-label': locale },
    root.folders.map(f => folder(f, 0)), root.items.map(p => leaf(p, 0)))
}

function useLibraryView(state, quick = false, visible = true) {
  const [q, setQuery] = useState('')
  const [section, setSection] = useState('all')
  const [tag, setTag] = useState('')
  const known = quick ? null : tagCatalog(state.profiles)
  const activeTag = known?.has(tag) ? tag : ''
  useEffect(() => { if (tag && !activeTag) setTag('') }, [tag, activeTag])
  const [normal, setNormal] = useState(new Set())
  const [filtered, setFiltered] = useState(new Set())
  const searching = !!activeTag || q.trim() !== ''
  const setQ = React.useCallback(value => { setQuery(value); setFiltered(old => old.size ? new Set() : old) }, [])
  const selectTag = React.useCallback(name => { setTag(name); setFiltered(old => old.size ? new Set() : old) }, [])
  const selectSection = key => { setSection(key); setQ('') }
  const clear = () => { setTag(''); selectSection('all') }
  const root = React.useMemo(() => visible ? libraryTree(state.profiles, state.folders, section, q, activeTag) : null,
    [visible, state.profiles, state.folders, section, q, activeTag])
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
    !quick && known.size > 0 && h(TagFilter, { t, locale: t('filterTags'), known, value: activeTag, onChange: selectTag }))
  const collapse = t => root.folders.length > 0 && ib(anyClosed ? 'expandAll' : 'collapseAll', t(anyClosed ? 'expandAll' : 'collapseAll'),
    () => setFolded(anyClosed ? new Set() : new Set(state.folders)))
  return { q, setQ, section, tag, root, folded, setFolded, tabs, collapse, clear, reveal }
}

function Connections({ t, terminals, a }) {
  if (!terminals.length) return null
  return h('div', { className: 'ss-connections', 'aria-label': t('terminals') },
    terminals.map(e => {
      const label = `${t('switchTab')} · ${terminalName(e)} · ${e.target} · ${e.terminalId} · ${t(e.state)}`
      return h('button', { key: e.terminalId, className: 'ss-btn ss-live', type: 'button', disabled: a.busy,
        onClick: () => a.pick(e), title: label, 'aria-label': label },
      h('i', { className: 'ss-dot' + (e.state === 'online' && !e.busy ? '' : ' ss-busy') }),
      h('span', null, terminalName({ number: e.number, name: profileListName(e.name) })), e.keyType && h('small', null, e.keyType),
      e.state !== 'online' && h('small', null, t(e.state)), icon('arrow', 13))
    }))
}

function Manager({ t, session, pool, Portal, goChat, openBoard }) {
  const [state, feed] = useFeed(pool, session, 'library')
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
        h('div', { className: 'ss-hgroup' }, ib('back', t('back'), goChat), heading(t('title')),
          !gate && h('button', { type: 'button', className: 'ss-btn ss-keyLaunch', 'aria-haspopup': 'dialog',
            onClick: () => a.show('sshKeys'), disabled: a.busy }, withIcon('key', t('sshKeys')))),
        !gate && h('div', { className: 'ss-tools' }, ib('settings', t('settings'), () => a.show('settings'), a.busy),
          button(withIcon('transfer', t('backup')), backup, 'ss-ghost ss-small', a.busy),
          ib('shield', t('protect'), () => a.show('protect'), a.busy),
          state.unlocked && ib('lock', t('lock'), a.lock, a.busy),
          !empty && h(Fragment, null, h('span', { className: 'ss-divider' }), folderButton(), newButton()))),
      gate ? h('section', { className: 'ss-locked' }, icon('lock', 23), h(Master, { t, state, feed, gate }),
        compatibleHost(state) && gate !== 'working' && !state.elsewhere && h(LockedDataFolder, { t, feed })) :
        h('section', { className: 'ss-listPane' },
          state.cleanupWarning && alertBox(t('cleanupWarning')), state.migrationWarning && alertBox(t('migrationWarning')),
          !a.dialog && a.message,
          empty ? h('div', { className: 'ss-empty' }, h('div', { className: 'ss-emptyArt', 'aria-hidden': true }, icon('server', 52), icon('ssh', 31)),
            heading(t('empty')), row(newButton(), folderButton()), button(withIcon('transfer', t('importProfiles')), backup, 'ss-ghost ss-small', a.busy)) :
            h(Fragment, null,
              h(Connections, { t, a, terminals: state.terminals }),
              h('div', { className: 'ss-toolbar' }, view.tabs(t, a.busy, organization),
                h('div', { className: 'ss-tools' }, searchBox(t, view.q, view.setQ), view.collapse(t), ib('refresh', t('refresh'), feed.refresh, a.busy))),
              organization.clipboard,
              session === 'manager' && hint(t('noChat')),
              h(ProfileList, { t, state, a, controls: view, organization })))),
    a.dialog && h(Portal, null, a.renderDialog(organization)))
}
