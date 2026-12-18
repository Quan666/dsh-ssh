function SshSettings({ t, state, busy, save, openDataDir }) {
  const [seconds, setSeconds] = useState(state.timeoutSec ?? DEFAULT_TIMEOUT_SEC)
  const [autoReconnect, setAutoReconnect] = useState(state.autoReconnect !== false)
  const help = React.useId()
  return h('form', { className: 'ss-stack', onSubmit(e) { e.preventDefault(); save({ timeoutSec: Number(seconds), autoReconnect }) } },
    field(t('timeout'), input({ type: 'number', min: 1, max: 300, step: 1, required: true, inputMode: 'numeric',
      disabled: busy, value: seconds, 'data-first': '', onChange: e => setSeconds(e.currentTarget.value) })),
    hint(t('timeoutHint')),
    checkbox(t('autoReconnect'), { checked: autoReconnect, disabled: busy, 'aria-describedby': help,
      onChange: e => setAutoReconnect(e.currentTarget.checked) }),
    h('p', { id: help, className: 'ss-hint' }, t('reconnectHint')),
    bar(button(t('resetTimeout'), () => { setSeconds(DEFAULT_TIMEOUT_SEC); setAutoReconnect(true) }, 'ss-text', busy), submit(t('save'), busy)),
    h('div', { className: 'ss-settings' },
      button(withIcon('folderOpen', t('openDataDir')), openDataDir, 'ss-small ss-ghost ss-accent', busy)))
}

// Keep the folder available when the storage document is unavailable or the
// vault is locked. Never reuse a notice containing a previously visible name.
function LockedDataFolder({ t, feed }) {
  const job = useJob()
  const [opened, setOpened] = useState(false)
  function open() {
    setOpened(false)
    job.run('working', async signal => {
      await feed.act('openDataDir', {}, signal)
      if (!signal.aborted) setOpened(true)
    })
  }
  return h('div', { className: 'ss-stack ss-settings' },
    button(withIcon('folderOpen', t('openDataDir')), open, 'ss-small ss-ghost ss-accent', !!job.busy),
    job.busy && progress(t('working')), alertBox(job.error && t(job.error)),
    opened && h('small', { role: 'status' }, t('dataDirOpened')))
}

function OrganizeProfile({ t, state, busy, source, folder, copy, save }) {
  const [to, setTo] = useState(folder)
  const [editedName, setEditedName] = useState(null)
  const [login, setLogin] = useState(false)
  const destinations = React.useMemo(() => ['', ...state.folders], [state.folders])
  const unfiled = t('ungrouped')
  const folderLabel = React.useCallback(key => key || unfiled, [unfiled])
  const name = editedName ?? profileCopyName(state.profiles, source, to, t('copySuffix'))
  const current = (!to || state.folders.includes(to)) && referencedProfile(state.profiles, source)
  return h('form', { className: 'ss-stack', onSubmit(e) {
    e.preventDefault()
    if (!current || busy || (!copy && source.folder === to)) return
    save({ ...refOf(source), to, ...(copy ? { name, includeCredentials: login } : {}) })
  } },
  row(icon('server'), title(source.name), code(endpoint(source))),
  current?.keyId && h(PublicKey, { t, item: profileKeyInfo(current), showType: true, busy, label: t('keySource') }),
  copy && field(t('name'), input({ value: name, maxLength: 64, required: true, 'data-first': '', disabled: busy,
    onChange: e => setEditedName(e.currentTarget.value) })),
  h('fieldset', { disabled: busy }, field(t('destination'), select(destinations, folderLabel, to, setTo))),
  copy && (source.saved || source.network?.proxyAuth) && checkbox(t('copyLogin'), { checked: login,
    disabled: busy, onChange: e => setLogin(e.currentTarget.checked) }),
  copy && hint(t('copyHint')),
  !current && alertBox(t('stale')),
  submit(t(copy ? 'pasteProfile' : 'moveProfile'), busy || !current || (copy ? !name.trim() : source.folder === to)))
}

// Store only a revision-bound reference in this mounted manager. The native
// drag payload has no host, credential, profile ID or even a plain-text flavor.
function useOrganization({ state, a, view, t }) {
  const [reference, setReference] = useState(null)
  const [hover, setHover] = useState(null)
  const drag = useRef(null), expand = useRef(null)
  const copied = referencedProfile(state.profiles, reference)
  const enabled = state.unlocked && !a.dialog && !a.busy
  function clearDrag() {
    clearTimeout(expand.current)
    drag.current = null
    setHover(null)
  }
  useEffect(() => () => clearTimeout(expand.current), [])
  useEffect(() => {
    if (!enabled) clearDrag()
    if (!copied || !state.unlocked) setReference(null)
  }, [enabled, copied, state.unlocked])
  function copy(p) {
    setReference(refOf(p))
    a.dismiss()
  }
  function paste(folder) {
    if (copied && enabled) a.show('pasteProfile', copied, { folder: folder ?? (view.section === 'ungrouped' ? '' : copied.folder) })
  }
  function shortcuts(e, source, folder) {
    if (!enabled || e.defaultPrevented || e.repeat || e.nativeEvent.isComposing) return
    if (e.key === 'Escape') { setReference(null); return }
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return
    const key = e.key.toLowerCase()
    if (key === 'c' && source && !e.currentTarget.ownerDocument.getSelection()?.toString()) {
      e.preventDefault(); e.stopPropagation(); copy(source)
    } else if (key === 'v' && copied) {
      e.preventDefault(); e.stopPropagation(); paste(folder)
    }
  }
  function sourceProps(p) {
    return { draggable: enabled && state.folders.length > 0, onKeyDown: e => shortcuts(e, p, p.folder),
      onDragStart(e) {
        if (!enabled || !e.dataTransfer) { e.preventDefault(); return }
        e.stopPropagation()
        e.dataTransfer.clearData()
        e.dataTransfer.setData('application/x-dsh-ssh-profile', 'move')
        e.dataTransfer.effectAllowed = 'move'
        drag.current = { ...refOf(p), folder: p.folder, version: state.catalogVersion }
      },
      onDragEnd(e) { e.stopPropagation(); clearDrag() } }
  }
  function dropProps(folder) {
    const accept = e => enabled && drag.current && drag.current.folder !== folder &&
      e.dataTransfer?.types.includes('application/x-dsh-ssh-profile')
    return { 'data-drop': hover === folder || undefined,
      onDragOver(e) {
        if (!accept(e)) return
        e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'move'
        if (hover === folder) return
        clearTimeout(expand.current)
        setHover(folder)
        if (view.folded.has(folder)) expand.current = setTimeout(() => {
          if (drag.current) view.setFolded(old => { const next = new Set(old); next.delete(folder); return next })
        }, 550)
      },
      onDragLeave(e) {
        if (e.currentTarget.contains(e.relatedTarget) || hover !== folder) return
        clearTimeout(expand.current); setHover(null)
      },
      onDrop(e) {
        if (!accept(e)) return
        e.preventDefault(); e.stopPropagation()
        const { id, revision, version } = drag.current
        clearDrag()
        a.organize('move', { id, revision, version, to: folder })
      } }
  }
  const clipboard = copied && h('div', { className: 'ss-clipboard ss-row', role: 'status' },
    icon('copy', 14), h('span', { title: copied.name }, `${t('copyReady')} · ${copied.name}`),
    button(withIcon('paste', t('pasteProfile'), 14), () => paste(), 'ss-small ss-ghost ss-accent', a.busy),
    ib('close', t('clearCopy'), () => setReference(null), a.busy))
  return { copy, copied, paste, clipboard, shortcuts, sourceProps, dropProps }
}
