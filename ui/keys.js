// Only public key metadata and revision-bound selections belong in React.
// File contents and passwords never enter component state. Check the format
// locally on selection; only an explicit submit passes the key to the Host.
const boundKeyRef = p => p?.keyId && p.keyRevision ? { id: p.keyId, revision: p.keyRevision } : null
const keyByRef = (keys, ref) => ref && keys.find(k => k.id === ref.id && k.revision === ref.revision)
const keyStatus = (t, item) => t(item.hasPassphrase ? 'keyHasPhrase' : item.encrypted ? 'keyNeedsPhrase' : 'keyNoPhrase')
const keyCaption = (t, item) => `${keyTypeText(t, item)} · ${item.name} · ${keyStatus(t, item)}`
const keyHeading = (t, item) => row(h('strong', { dir: 'auto' }, item.name), keyBadge(t, item))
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

// The fixed mask is never submitted. An untouched reveal is discarded on
// hide, while actual edits remain in the native input until save or cancel.
function LoginPassword({ t, id, saved, feed, version, busy, ...props }) {
  const field = useRef(null), request = useRef(null), loaded = useRef(false)
  const [edited, setEdited] = useState(false)
  const [mode, setMode] = useState('hidden')
  const [error, setError] = useState('')
  const hide = React.useCallback(() => {
    request.current?.abort()
    request.current = null
    if (loaded.current && field.current) field.current.value = ''
    loaded.current = false
    if (field.current) field.current.type = 'password'
    setMode('hidden')
  }, [])
  useLayoutEffect(() => {
    hide()
    setError('')
    return () => {
      request.current?.abort()
      request.current = null
      if (loaded.current && field.current) field.current.value = ''
      loaded.current = false
    }
  }, [hide, busy, version, saved?.id, saved?.revision])
  useLayoutEffect(() => {
    if (mode === 'hidden') return
    const box = field.current.parentElement, doc = box.ownerDocument, view = doc.defaultView
    const outside = e => { if (!box.contains(e.target)) hide() }
    const timer = view.setTimeout(hide, 10000)
    view.addEventListener('blur', hide)
    view.addEventListener('pagehide', hide)
    doc.addEventListener('visibilitychange', hide)
    doc.addEventListener('pointerdown', outside, true)
    doc.addEventListener('focusin', outside, true)
    return () => {
      view.clearTimeout(timer)
      view.removeEventListener('blur', hide)
      view.removeEventListener('pagehide', hide)
      doc.removeEventListener('visibilitychange', hide)
      doc.removeEventListener('pointerdown', outside, true)
      doc.removeEventListener('focusin', outside, true)
    }
  }, [mode, hide])
  async function toggle() {
    const el = field.current
    if (mode !== 'hidden' || request.current) return hide()
    if (!el || el.matches(':disabled') || el.ownerDocument.hidden) return
    setError('')
    if (!saved || edited) { setMode('draft'); return }
    if (!el.ownerDocument.hasFocus()) return
    const current = feed.get()
    if (!current.unlocked || current.catalogVersion !== version || !referencedProfile(current.profiles, saved)) return setError('stale')
    const controller = request.current = new AbortController()
    setMode('loading')
    try {
      const value = await feed.act('revealPassword', { ...refOf(saved), version, expectedProtection: current.protection }, controller.signal)
      if (controller.signal.aborted || request.current !== controller) return
      const latest = feed.get()
      if (!latest.unlocked || latest.catalogVersion !== version || !referencedProfile(latest.profiles, saved) ||
          !el.isConnected || el.matches(':disabled') || el.value || el.ownerDocument.hidden || !el.ownerDocument.hasFocus()) return hide()
      if (typeof value !== 'string' || !value) fail('needSecret')
      loaded.current = true
      el.value = value
      setMode('stored')
      el.focus({ preventScroll: true })
      el.select()
    } catch (e) {
      if (!controller.signal.aborted) { setError(errCode(e)); hide() }
    } finally { if (request.current === controller) request.current = null }
  }
  function edit(el) {
    request.current?.abort()
    loaded.current = false
    el.dataset.edited = 'true'
    setEdited(true)
    if (mode === 'loading') setMode('hidden')
    if (error) setError('')
  }
  const masked = saved && !edited && mode !== 'stored'
  const action = t(mode === 'loading' ? 'cancel' : mode === 'hidden' ? 'showLoginPassword' : 'hideLoginPassword')
  return h(Fragment, null,
    h('div', { className: 'ss-passwordBox', 'data-stored': mode === 'stored',
      onBlur(e) { if (!e.currentTarget.contains(e.relatedTarget)) hide() },
      onKeyDown(e) {
        if (e.key === 'Escape' && mode !== 'hidden' && !e.nativeEvent.isComposing) {
          e.preventDefault(); e.stopPropagation(); hide()
        }
      } },
      password({ ...props, id, ref: field, name: 'credential', type: mode === 'draft' || mode === 'stored' ? 'text' : 'password',
        placeholder: masked ? '********' : saved ? t('promptOnSave') : props.placeholder,
        title: masked ? t('keepPassword') : undefined, autoCapitalize: 'none', autoCorrect: 'off',
        onKeyDown(e) {
          if (masked && !e.nativeEvent.isComposing && !e.currentTarget.value && ['Backspace', 'Delete'].includes(e.key)) {
            e.preventDefault(); edit(e.currentTarget)
          }
        },
        onInput: e => edit(e.currentTarget) }),
      h('button', { type: 'button', className: 'ss-btn ss-icon ss-eye', disabled: props.disabled || !!busy,
        'aria-label': action, title: action, 'aria-controls': id, 'aria-pressed': mode === 'stored' || mode === 'draft',
        'aria-busy': mode === 'loading', onClick: toggle }, icon(mode === 'loading' ? 'recent' : mode === 'hidden' ? 'eye' : 'eyeOff', 17))),
    error && alertBox(t(error)))
}

async function readKeyFile(controls, { suppliedPhrase = false, keepDraft = false } = {}) {
  const file = controls.keyFile?.files[0]
  if (!file && !controls.keyText?.value.trim()) fail('chooseKey')
  if (file?.size > 65536) fail('tooLarge')
  const passphrase = controls.credential ? (keepDraft ? controls.credential.value : takeCredential(controls)) : ''
  let privateKey
  try { privateKey = privateKeyInput(file ? await privateKeyFileText(file) : controls.keyText.value) } catch { fail('keyReadFailed') }
  if (new TextEncoder().encode(privateKey).length > 65536) fail('tooLarge')
  const kind = keyFileKind(privateKey)
  if (kind === 'invalid') fail('badKeyFile')
  if (kind === 'encrypted' && !passphrase && !suppliedPhrase) fail('keyEnterPhrase')
  return kind === 'encrypted' ? { privateKey, passphrase } : { privateKey }
}

// The menu value includes the revision. A refresh may invalidate a selection,
// never silently replace the key a user chose (even one with the same name).
const keyToken = ref => `${ref.id}:${ref.revision}`
const keyMarker = value => icon(value === 'replace' ? 'folderOpen' : value === 'clear' ? 'ssh' : 'key', 14)
const KeyPicker = React.memo(function KeyPicker({ t, keys, choice, original, onChange, login = false, temporary = false, unlink = false, locale }) {
  const { current, items, options } = React.useMemo(() => {
    const current = keyByRef(keys, boundKeyRef(original)) || (temporary && profileKeyInfo(original))
    const items = new Map(keys.filter(k => k !== current).map(k => [keyToken(k), k]))
    const options = [...(original ? ['keep'] : []), 'replace', ...items.keys(), ...(!login ? ['clear'] : [])]
    return { current, items, options }
  }, [keys, original, login, temporary])
  const selected = choice.mode === 'useKey' ? keyToken(choice.keyRef) : choice.mode
  const label = React.useCallback(value => {
    if (items.has(value)) return keyCaption(t, items.get(value))
    if (value === 'keep') return current ? keyCaption(t, current) : t('storedKey')
    if (value === 'replace') return t('keyImportFile')
    if (value === 'clear') return t(unlink ? 'keyUnlink' : 'unsaved')
    return t('keyChoose')
  }, [items, current, original, login, unlink, t, locale])
  const item = selected === 'keep' ? current : items.get(selected)
  return h(Fragment, null, h(Choice, { label: locale, keys: options, t: label, value: options.includes(selected) ? selected : 'choose',
    leading: keyMarker,
    onChange: value => onChange(items.has(value) ? { mode: 'useKey', keyRef: refOf(items.get(value)) } : { mode: value }) }),
    item && h(PublicKey, { t, item, key: keyToken(item), showType: !item.keyType, label: temporary ? t('keyDefault') : null }))
})

// A linked key is a concrete credential, not a menu of save operations. Keep
// the revision-aware chooser for a deliberate change or first-time selection.
const ProfileKey = React.memo(function ProfileKey(props) {
  const { t, keys, original, choice, onChange, busy } = props
  const [choosing, setChoosing] = useState(false)
  const root = useRef(null), moveFocus = useRef(false)
  const ref = choice.mode === 'keep' ? boundKeyRef(original) : choice.keyRef
  const current = keyByRef(keys, ref)
  function changePicker(next) {
    moveFocus.current = true
    setChoosing(next)
  }
  useLayoutEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    root.current?.querySelector('button')?.focus({ preventScroll: true })
  })
  if (current && !choosing) return h('div', { ref: root, className: 'ss-field' }, h('span', null, t('loginKey')),
    h('div', { className: 'ss-keyLine ss-boundKey' }, icon('key', 16),
      h('div', { className: 'ss-keyMeta' }, keyHeading(t, current), h('small', null, keyStatus(t, current))),
      button(t('switchKey'), () => changePicker(true), 'ss-small ss-ghost ss-accent', busy)),
    h(PublicKey, { t, item: current, key: keyToken(current), busy }))
  return h('div', { ref: root, className: 'ss-field' },
    h(KeyPicker, { ...props, locale: t('loginKey'), onChange(next) { changePicker(false); onChange(next) } }),
    current && button(t('cancel'), () => changePicker(false), 'ss-text', busy))
})

function KeyFileFields({ t, job, replacing = false, login = false, temporary = false, phraseChoice, nameHint = '' }) {
  const [typing, setTyping] = useState(true)
  const [filename, setFilename] = useState('')
  const [customName, setCustomName] = useState(null)
  const [remember, setRemember] = useState(!temporary)
  const [kind, setKind] = useState('')
  const [info, setInfo] = useState(null)
  const source = useRef(null)
  const [problem, setProblem] = useState('')
  function resetKey(control) {
    job.setError('')
    const controls = control.closest('fieldset')?.elements || control.form.elements
    if (phraseChoice?.enabled) phraseChoice.change(false)
    if (controls.credential) controls.credential.value = ''
    if (controls.confirmKey) controls.confirmKey.checked = false
    if (controls.rememberPassphrase) controls.rememberPassphrase.checked = false
    setKind(''); setProblem(''); setInfo(null)
    control.setCustomValidity('')
  }
  function typeKey(e) {
    const control = e.currentTarget
    resetKey(control)
    const text = privateKeyInput(control.value)
    const detected = keyFileKind(text)
    const error = control.value.length > 65536 || new TextEncoder().encode(text).length > 65536 ? 'tooLarge' : detected === 'invalid' ? 'badKeyFile' : ''
    control.setCustomValidity(control.value && error ? t(error) : '')
    if (!error) { setKind(detected); setInfo({ ...keyDisplayInfo(text), keyKind: detected }) }
    else if (control.value && (error === 'tooLarge' || e.nativeEvent.inputType === 'insertFromPaste')) setProblem(error)
  }
  async function choose(e) {
    const control = e.currentTarget, file = control.files[0]
    resetKey(control)
    const name = Array.from(file?.name || '').filter(c => !keyNameUnsafe.test(c)).join('')
    setFilename(name.trim().slice(0, 64).replace(/[\uD800-\uDBFF]$/, '').trimEnd())
    if (!customName?.trim()) setCustomName(null)
    if (!file) return
    control.setCustomValidity(t('keyReading'))
    setKind('reading')
    let detected, error, details
    if (file.size > 65536) error = 'tooLarge'
    else {
      try {
        const text = privateKeyInput(await privateKeyFileText(file))
        detected = keyFileKind(text)
        details = { ...keyDisplayInfo(text), keyKind: detected }
      } catch { error = 'keyReadFailed' }
      if (detected === 'invalid') error = 'badKeyFile'
    }
    if (!control.isConnected || control.files[0] !== file) return
    control.setCustomValidity(error ? t(error) : '')
    setProblem(error || '')
    setKind(error ? '' : detected)
    if (!error) setInfo(details)
  }
  return h(Fragment, null,
    h('div', { className: 'ss-field' },
      bar(h('span', null, t(replacing ? 'keyNewMaterial' : 'keyMaterial')), row(...[true, false].map(text => h('button', { key: String(text), type: 'button',
        className: 'ss-btn ss-small ss-filter', 'aria-pressed': typing === text, onClick(e) {
          if (typing === text) return
          resetKey(e.currentTarget); setFilename(''); setTyping(text)
        } }, t(text ? 'keyTypeText' : 'keyFromFile'))))),
      typing ? h('textarea', { ref: source, className: 'ss-control ss-keyText', name: 'keyText', rows: 4, dir: 'ltr', required: true,
        spellCheck: false, autoComplete: 'off', autoCapitalize: 'none', autoCorrect: 'off', 'aria-label': t('keyMaterial'),
        placeholder: t('keyTextHint'), 'data-first': !replacing ? '' : undefined, onInput: typeKey,
        onBlur: e => { if (e.target.value && !e.target.validity.valid) setProblem(problem || 'badKeyFile') } }) :
        input({ ref: source, type: 'file', name: 'keyFile', required: true, onChange: choose, 'aria-label': t('keyLabel'),
          'aria-invalid': !!problem, 'data-first': !replacing ? '' : undefined })),
    problem ? alertBox(t(problem)) : kind === 'reading' ? progress(t('keyReading')) :
      kind === 'plain' ? h('small', { role: 'status' }, t('keyNoPhrase')) : !kind && hint(t('keyHint')),
    info && h(PublicKey, { t, key: phraseChoice?.enabled ? 'xshell' : 'manual', item: info, showType: true, afterImport: !!phraseChoice?.enabled,
      readDraft: !phraseChoice?.enabled && (() => readKeyFile(source.current.closest('fieldset').elements, { keepDraft: true })) }),
    login && !temporary && checkbox(t('keyRememberFile'), { name: 'remember', checked: remember,
      onChange: e => setRemember(e.currentTarget.checked) }),
    !replacing && remember && field(t('keyName'), input({ name: 'keyName', value: customName ?? (filename || nameHint || info?.keyType || ''),
      required: true, maxLength: 64, placeholder: t(typing ? 'keyName' : 'keyNameHint'), onChange: e => setCustomName(e.currentTarget.value) })),
    kind === 'encrypted' && h(Fragment, null,
      phraseChoice && checkbox(t('importXshellPhrase'), { checked: phraseChoice.enabled, onChange: e => phraseChoice.change(e.currentTarget.checked) }),
      !phraseChoice?.enabled && field(t('passphrase'), password({ name: 'credential', autoComplete: 'off', required: true, placeholder: t('keyEnterPhrase'),
        onInput: () => { if (job.error === 'badKey') job.setError('') } })),
      remember && checkbox(t('rememberPhrase'), { name: 'rememberPassphrase', defaultChecked: false })))
}

function KeyLinks({ t, profiles }) {
  return h('ul', { className: 'ss-keyLinks', 'aria-label': t('keyLinks') }, profiles.map(p =>
    h('li', { key: p.id }, icon('server', 14), h('span', { dir: 'auto' }, p.folder ? `${p.folder} / ${p.name}` : p.name), code(endpoint(p)))))
}

const KeyRow = React.memo(function KeyRow({ t, item, profiles, busy, edit, remove }) {
  const [open, setOpen] = useState(false)
  const used = item.uses > 0
  const count = t('keyUses', { n: item.uses })
  const removeHint = t(used ? 'keyInUse' : 'keyRemove')
  return h('li', { className: 'ss-keyRow' },
    h('div', { className: 'ss-keyLine' }, icon('key'),
      h('div', { className: 'ss-keyMeta' }, keyHeading(t, item), h('small', null, keyStatus(t, item))),
      used ? h('button', { className: 'ss-btn ss-text ss-accent ss-keyCount', type: 'button', 'aria-expanded': open,
        'aria-label': `${item.name} · ${count}`, onClick: () => setOpen(!open), disabled: busy }, count, icon(open ? 'down' : 'step', 13)) :
        h('small', { className: 'ss-keyCount' }, count),
      ib('edit', `${t('keyEdit')} · ${item.name}`, () => edit(item), busy),
      h('span', { title: removeHint }, ib('bin', `${removeHint} · ${item.name}`, () => remove(item), used || busy))),
    h(PublicKey, { t, item, key: keyToken(item), busy }),
    used && open && h(Fragment, null, h(KeyLinks, { t, profiles }), hint(t('keyInUse'))))
})

function KeyList({ t, keys, profiles, query, setQuery, busy, edit, remove, openDataDir }) {
  const editKey = useViewEvent(edit), removeKey = useViewEvent(remove)
  const locale = t('sshKeys')
  const rows = React.useMemo(() => {
    const links = new Map()
    for (const p of profiles) if (p.keyId) {
      if (!links.has(p.keyId)) links.set(p.keyId, [])
      links.get(p.keyId).push(p)
    }
    const normalize = value => value.normalize('NFC').toLowerCase()
    return keys.map(item => {
      const linked = links.get(item.id) || []
      return { item, linked, terms: [normalize(item.name), normalize(item.keyType || ''), ...linked.map(p => normalize(`${p.folder} ${p.name} ${endpoint(p)}`))] }
    })
  }, [profiles, keys])
  const needle = query.trim().normalize('NFC').toLowerCase()
  const visible = needle ? rows.filter(row => row.terms.some(term => term.includes(needle))) : rows
  return h('div', { className: 'ss-stack ss-keyManager' }, hint(t('keyIntro')),
    bar(button(withIcon('folderOpen', t('openDataDir')), openDataDir, 'ss-small', busy),
      button(withIcon('plus', t('keyNew')), () => edit(), 'ss-primary', busy)),
    keys.length > 0 && h('label', { className: 'ss-search' }, icon('search', 15),
      input({ type: 'search', 'aria-label': t('keySearch'), placeholder: t('keySearch'), value: query, disabled: busy,
        'data-first': '', onChange: e => setQuery(e.currentTarget.value) })),
    visible.length ? h('ul', { className: 'ss-keyList', 'aria-label': locale },
      visible.map(({ item, linked }) => h(KeyRow, { key: keyToken(item), t, locale, item, profiles: linked, busy,
        edit: editKey, remove: removeKey }))) :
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
      setNotice([t(remove ? 'keyRemoved' : result.reusedKey ? 'keyReused' : 'keySaved'), saved?.name, saved?.keyType].filter(Boolean).join(' · '))
    })
  }
  return h('form', { className: 'ss-keyManager', onSubmit: submitKey, autoComplete: 'off' },
    h('fieldset', { className: 'ss-stack', disabled: busy },
      stale && alertBox(t('stale')),
      item && !stale && h(PublicKey, { t, item: keyByRef(keys, item), showType: true, busy, label: t('keyCurrent') }),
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
