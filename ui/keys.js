// Only public key metadata and revision-bound selections belong in React.
// File contents and passwords never enter component state. Check the format
// locally on selection; only an explicit submit passes the key to the Host.
const boundKeyRef = p => p?.keyId && p.keyRevision ? { id: p.keyId, revision: p.keyRevision } : null
const keyByRef = (keys, ref) => ref && keys.find(k => k.id === ref.id && k.revision === ref.revision)
const keyStatus = (t, item) => t(item.hasPassphrase ? 'keyHasPhrase' : item.encrypted ? 'keyNeedsPhrase' : 'keyNoPhrase')
const keyCaption = (t, item) => `${item.name} · ${keyStatus(t, item)}`
const keyNameUnsafe = /[\\/\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
function readKeyName(controls) {
  const name = controls.keyName.value.trim()
  if (!name || name.length > 64 || keyNameUnsafe.test(name)) fail('badKeyName')
  return name
}
function takeCredential(controls) {
  const value = controls.credential.value
  controls.credential.value = ''
  return value
}
async function readKeyFile(controls) {
  const file = controls.keyFile.files[0]
  if (!file) fail('chooseKey')
  if (file.size > 65536) fail('tooLarge')
  const passphrase = controls.credential ? takeCredential(controls) : ''
  let privateKey
  try { privateKey = await file.text() } catch { fail('keyReadFailed') }
  const kind = keyFileKind(privateKey)
  if (kind === 'invalid') fail('badKeyFile')
  if (kind === 'encrypted' && !passphrase) fail('keyEnterPhrase')
  return kind === 'encrypted' ? { privateKey, passphrase } : { privateKey }
}

// The menu value includes the revision. A refresh may invalidate a selection,
// never silently replace the key a user chose (even one with the same name).
function KeyPicker({ t, keys, choice, original, onChange, login = false, unlink = false }) {
  const token = ref => `${ref.id}:${ref.revision}`
  const current = keyByRef(keys, boundKeyRef(original))
  const items = new Map(keys.filter(k => k !== current).map(k => [token(k), k]))
  const options = [...(original ? ['keep'] : []), 'replace', ...items.keys(), ...(!login ? ['clear'] : [])]
  const selected = choice.mode === 'useKey' ? token(choice.keyRef) : choice.mode
  const label = value => {
    if (items.has(value)) return keyCaption(t, items.get(value))
    if (value === 'keep') return current ? keyCaption(t, current) : original?.keyName || t('storedKey')
    if (value === 'replace') return t(login ? 'keyFromFile' : 'keyImportFile')
    if (value === 'clear') return t(unlink ? 'keyUnlink' : 'unsaved')
    return t('keyChoose')
  }
  return h(Choice, { label: t('sshKeys'), keys: options, t: label, value: options.includes(selected) ? selected : 'choose',
    leading: value => icon(value === 'replace' ? 'folderOpen' : value === 'clear' ? 'ssh' : 'key', 14),
    onChange: value => onChange(items.has(value) ? { mode: 'useKey', keyRef: refOf(items.get(value)) } : { mode: value }) })
}

function KeyFileFields({ t, job, replacing = false, login = false, temporary = false }) {
  const [filename, setFilename] = useState('')
  const [customName, setCustomName] = useState(null)
  const [remember, setRemember] = useState(!temporary)
  const [kind, setKind] = useState('')
  const [problem, setProblem] = useState('')
  async function choose(e) {
    const control = e.currentTarget, file = control.files[0]
    job.setError('')
    const name = Array.from(file?.name || '').filter(c => !keyNameUnsafe.test(c)).join('')
    setFilename(name.trim().slice(0, 64).replace(/[\uD800-\uDBFF]$/, '').trimEnd())
    if (!customName?.trim()) setCustomName(null)
    // A different file needs its own passphrase and its own confirmation.
    const controls = control.form.elements
    if (controls.credential) controls.credential.value = ''
    if (controls.confirmKey) controls.confirmKey.checked = false
    if (controls.rememberPassphrase) controls.rememberPassphrase.checked = false
    setKind(''); setProblem('')
    control.setCustomValidity('')
    if (!file) return
    control.setCustomValidity(t('keyReading'))
    setKind('reading')
    let detected, error
    if (file.size > 65536) error = 'tooLarge'
    else {
      try { detected = keyFileKind(await file.text()) } catch { error = 'keyReadFailed' }
      if (detected === 'invalid') error = 'badKeyFile'
    }
    if (!control.isConnected || control.files[0] !== file) return
    control.setCustomValidity(error ? t(error) : '')
    setProblem(error || '')
    setKind(error ? '' : detected)
  }
  return h(Fragment, null,
    field(t('keyLabel'), input({ type: 'file', name: 'keyFile', required: true, onChange: choose,
      'aria-invalid': !!problem, 'data-first': !replacing ? '' : undefined })),
    problem ? alertBox(t(problem)) : kind === 'reading' ? progress(t('keyReading')) :
      kind === 'plain' ? h('small', { role: 'status' }, t('keyNoPhrase')) : !kind && hint(t('keyHint')),
    login && !temporary && checkbox(t('keyRememberFile'), { name: 'remember', checked: remember,
      onChange: e => setRemember(e.currentTarget.checked) }),
    !replacing && remember && field(t('keyName'), input({ name: 'keyName', value: customName ?? filename,
      required: true, maxLength: 64, placeholder: t('keyNameHint'), onChange: e => setCustomName(e.currentTarget.value) })),
    kind === 'encrypted' && h(Fragment, null,
      field(t('passphrase'), password({ name: 'credential', autoComplete: 'off', required: true, placeholder: t('keyEnterPhrase'),
        onInput: () => { if (job.error === 'badKey') job.setError('') } })),
      remember && checkbox(t('rememberPhrase'), { name: 'rememberPassphrase', defaultChecked: false })))
}

function KeyLinks({ t, profiles }) {
  return h('ul', { className: 'ss-keyLinks', 'aria-label': t('keyLinks') }, profiles.map(p =>
    h('li', { key: p.id }, icon('server', 14), h('span', { dir: 'auto' }, p.folder ? `${p.folder} / ${p.name}` : p.name), code(endpoint(p)))))
}

function KeyRow({ t, item, profiles, busy, edit, remove }) {
  const [open, setOpen] = useState(false)
  const used = item.uses > 0
  const count = t('keyUses', { n: item.uses })
  const removeHint = t(used ? 'keyInUse' : 'keyRemove')
  return h('li', { className: 'ss-keyRow' },
    h('div', { className: 'ss-keyLine' }, icon('key'),
      h('div', { className: 'ss-keyMeta' }, h('strong', { dir: 'auto' }, item.name), h('small', null, keyStatus(t, item))),
      used ? h('button', { className: 'ss-btn ss-text ss-accent ss-keyCount', type: 'button', 'aria-expanded': open,
        'aria-label': `${item.name} · ${count}`, onClick: () => setOpen(!open), disabled: busy }, count, icon(open ? 'down' : 'step', 13)) :
        h('small', { className: 'ss-keyCount' }, count),
      ib('edit', `${t('keyEdit')} · ${item.name}`, edit, busy),
      h('span', { title: removeHint }, ib('bin', `${removeHint} · ${item.name}`, remove, used || busy))),
    used && open && h(Fragment, null, h(KeyLinks, { t, profiles }), hint(t('keyInUse'))))
}

function KeyList({ t, keys, profiles, query, setQuery, busy, edit, remove, openDataDir }) {
  const links = new Map()
  for (const p of profiles) if (p.keyId) {
    if (!links.has(p.keyId)) links.set(p.keyId, [])
    links.get(p.keyId).push(p)
  }
  const needle = query.trim().normalize('NFC').toLowerCase()
  const match = value => value.normalize('NFC').toLowerCase().includes(needle)
  const visible = keys.filter(k => match(k.name) || links.get(k.id)?.some(p => match(`${p.folder} ${p.name} ${endpoint(p)}`)))
  return h('div', { className: 'ss-stack ss-keyManager' }, hint(t('keyIntro')),
    bar(button(withIcon('folderOpen', t('openDataDir')), openDataDir, 'ss-small', busy),
      button(withIcon('plus', t('keyNew')), () => edit(), 'ss-primary', busy)),
    keys.length > 0 && h('label', { className: 'ss-search' }, icon('search', 15),
      input({ type: 'search', 'aria-label': t('keySearch'), placeholder: t('keySearch'), value: query, disabled: busy,
        'data-first': '', onChange: e => setQuery(e.currentTarget.value) })),
    visible.length ? h('ul', { className: 'ss-keyList', 'aria-label': t('sshKeys') },
      visible.map(item => h(KeyRow, { key: item.id, t, item, profiles: links.get(item.id) || [], busy,
        edit: () => edit(item), remove: () => remove(item) }))) :
      h('div', { className: 'ss-noMatch' }, icon('key', 25), hint(t(keys.length ? 'keyNoMatch' : 'keyEmpty'))))
}

function KeyManager({ t, state, feed, job, dialog, show, setNotice, openDataDir }) {
  const { p: item, version, type } = dialog
  const keys = state.keys || []
  const [query, setQuery] = useState(dialog.query || '')
  const [mode, setMode] = useState(item ? 'keyKeep' : 'keyReplace')
  const busy = !!job.busy
  const back = () => show('sshKeys', null, { query })
  if (type === 'sshKeys') return h(KeyList, { t, keys, profiles: state.profiles, query, setQuery, busy, openDataDir,
    edit: k => show(k ? 'keyEdit' : 'keyNew', k, { query }), remove: k => show('keyRemove', k, { query }) })

  const remove = type === 'keyRemove'
  const stale = item && (state.catalogVersion !== version || !keyByRef(keys, item))
  const replace = mode === 'keyReplace'
  const shared = item?.uses > 0
  const disabled = busy || stale || (remove && shared)
  const profiles = item && state.profiles.filter(p => p.keyId === item.id)
  function submitKey(e) {
    e.preventDefault()
    if (disabled) return
    const controls = e.currentTarget.elements
    job.run('working', async signal => {
      const args = { ...(item && { ...refOf(item), version }), expectedProtection: state.protection }
      if (!remove) {
        args.name = readKeyName(controls)
        if (replace) {
          if (shared && !controls.confirmKey.checked) fail('keyConfirmRequired')
          args.rememberPassphrase = controls.rememberPassphrase?.checked === true
          args.secret = await readKeyFile(controls)
        } else if (mode === 'passOnly') {
          args.passphrase = takeCredential(controls)
          if (!args.passphrase) fail('keyEnterPhrase')
        } else if (mode === 'keyForgetPhrase') args.passphrase = ''
      }
      if (signal.aborted) return
      const result = await feed.act(remove ? 'keyRemove' : 'keySave', args, signal)
      if (signal.aborted) return
      const saved = result.keys?.find(k => k.id === result.selectedKey)
      // The first save may remount the modal as protection switches to device.
      // Navigate and report the returned name through the parent, not this draft.
      show('sshKeys', null, { query: remove ? query : '' })
      setNotice([t(remove ? 'keyRemoved' : result.reusedKey ? 'keyReused' : 'keySaved'), saved?.name].filter(Boolean).join(' · '))
    })
  }
  return h('form', { className: 'ss-keyManager', onSubmit: submitKey, autoComplete: 'off' },
    h('fieldset', { className: 'ss-stack', disabled: busy },
      stale && alertBox(t('stale')),
      remove ? stack(title(item.name), hint(t(shared ? 'keyInUse' : 'keyRemoveHint'))) : h(Fragment, null,
        item && field(t('keyName'), input({ name: 'keyName', defaultValue: item.name, maxLength: 64, required: true, 'data-first': '' })),
        item && field(`${t('key')} · ${keyStatus(t, item)}`, select(['keyKeep', ...(item.encrypted ? ['passOnly'] : []),
          ...(item.hasPassphrase ? ['keyForgetPhrase'] : []), 'keyReplace'], t, mode, next => { job.setError(''); setMode(next) })),
        replace && h(KeyFileFields, { t, job, replacing: !!item }),
        mode === 'passOnly' && field(t('passphrase'), password({ name: 'credential', autoComplete: 'off', required: true, placeholder: t('keyEnterPhrase') })),
        mode === 'keyForgetPhrase' && hint(t('keyForgetHint')),
        shared && h(Fragment, null,
          hint(t('keyUses', { n: item.uses })), h(KeyLinks, { t, profiles }),
          replace ? checkbox(t('keyConfirmReplace', { n: item.uses }), { name: 'confirmKey', required: true }) :
            mode !== 'keyKeep' && hint(t('keySharedPhrase'), 'ss-warn'))),
      h('div', { className: 'ss-row ss-submitTools' }, button(t('cancel'), back, 'ss-ghost', busy),
        remove ? h('button', { className: 'ss-btn ss-danger', type: 'submit', disabled }, t('delete')) : submit(t('save'), disabled))))
}
