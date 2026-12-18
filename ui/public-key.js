// An owner-only view. The library holds short previews; a full saved public
// line is fetched on demand, never sent through the shared status feed.
const KeyFeed = React.createContext(null)
const keyTypeText = (t, key) => key.keyType || t(key.encrypted || key.keyKind === 'encrypted' ? 'keyTypeLocked' : 'keyTypeUnknown')
const keyBadge = (t, key) => h('span', { className: 'ss-keyType', dir: 'ltr', title: t('keyAlgorithm') }, keyTypeText(t, key))
const profileKeyInfo = p => p?.keyId && ({ id: p.keyId, revision: p.keyRevision, name: p.keyName,
  keyType: p.keyType, publicPreview: p.publicPreview, hasPassphrase: p.hasPassphrase,
  encrypted: p.hasPassphrase || p.needsPassphrase })

function PublicKey({ t, item, readDraft, label, showType = false, afterImport = false, busy = false }) {
  const feed = React.useContext(KeyFeed)
  const [opened, setOpened] = useState(null), [asking, setAsking] = useState(false)
  const [feedback, setFeedback] = useState(''), [loading, setLoading] = useState(false)
  const request = useRef(null), phrase = useRef(null), id = React.useId()
  const saved = !!(item.id && item.revision)
  const token = saved ? keyToken(item) : item
  const details = opened?.token === token ? opened : null
  const current = details?.publicKey
  const preview = item.publicPreview || details?.preview || publicKeyPreview(item.publicKey)
  const available = !!(saved || readDraft || (item.publicKey && !item.verifyPoint))
  const needsUnlock = saved && !preview && item.encrypted && !item.hasPassphrase
  const disabled = busy || loading
  const caption = [label, item.name].filter(Boolean).map(s => ` · ${s}`).join('')
  useLayoutEffect(() => {
    setOpened(null); setAsking(false); setFeedback(''); setLoading(false)
    return () => { request.current?.abort(); request.current = null }
  }, [token])
  useEffect(() => {
    if (asking && !loading) phrase.current?.focus()
  }, [asking, loading])
  useEffect(() => {
    if (feedback !== 'copiedPublicKey') return
    const timer = setTimeout(() => setFeedback(''), 1800)
    return () => clearTimeout(timer)
  }, [feedback])
  function close() {
    request.current?.abort(); request.current = null
    setOpened(old => old && { ...old, publicKey: null }); setAsking(false); setLoading(false); setFeedback('')
  }
  async function view() {
    if (disabled || request.current) return
    if (current) return close()
    if (needsUnlock && !asking) return setAsking(true)
    const controller = request.current = new AbortController()
    const { signal } = controller
    setLoading(true); setFeedback('')
    try {
      let info = item
      if (!item.publicKey || item.verifyPoint) {
        const state = feed.get()
        const expectedProtection = state.protection
        if (saved) {
          if (!state.unlocked || !keyByRef(state.keys, item)) fail('stale')
          const passphrase = phrase.current?.value
          if (asking && !passphrase) fail('keyEnterPhrase')
          if (phrase.current) phrase.current.value = ''
          info = await feed.act('viewPublicKey', { ...refOf(item), passphrase, expectedProtection, version: state.catalogVersion }, signal)
          if (signal.aborted) return
          const latest = feed.get()
          if (!latest.unlocked || latest.catalogVersion !== state.catalogVersion || !keyByRef(latest.keys, item)) fail('stale')
        } else {
          const secret = await readDraft()
          if (signal.aborted) return
          info = await feed.act('previewPublicKey', { secret, expectedProtection }, signal)
        }
      }
      if (signal.aborted) return
      const checked = publicKeyInfo(info.publicKey)
      if (!checked || (item.publicKey && item.publicKey !== checked.publicKey) ||
          (item.publicPreview && publicKeyPreview(checked.publicKey) !== item.publicPreview)) fail('publicKeyUnavailable')
      setOpened({ token, ...checked, preview: publicKeyPreview(checked.publicKey) }); setAsking(false)
    } catch (error) {
      if (!signal.aborted) {
        const code = errCode(error)
        if (saved && ['keyEnterPhrase', 'badKey'].includes(code) && item.encrypted) setAsking(true)
        setFeedback(code)
      }
    } finally {
      if (request.current === controller) { request.current = null; setLoading(false) }
    }
  }
  async function copy() {
    const line = current
    if (!line || !publicKeyInfo(line)) return
    try { await navigator.clipboard.writeText(line); setFeedback('copiedPublicKey') }
    catch { setFeedback('copyFailed') }
  }
  const action = t(asking || loading ? 'cancel' : current ? 'hidePublicKey' : needsUnlock ? 'unlockPublicKey' : 'showPublicKey')
  return h('div', { className: 'ss-publicKey' },
    h('div', { className: 'ss-publicBar' },
      label && h('small', null, label),
      showType && keyBadge(t, details || item),
      !current && preview ? h('code', { dir: 'ltr', 'aria-label': `${t('publicKey')}: ${preview}` }, preview) :
        available && h('small', null, t('publicKey')),
      !available && h('small', null, t(afterImport ? 'publicKeyAfterImport' : 'publicKeySelect')),
      available && h('button', { type: 'button', className: 'ss-btn ss-text ss-accent', disabled: busy,
        'aria-controls': id, 'aria-expanded': !!current || asking || loading, 'aria-label': action + caption,
        onClick: asking || loading ? close : view }, action),
      current && ib(feedback === 'copiedPublicKey' ? 'check' : 'copy', t('copyPublicKey') + caption, copy, disabled)),
    h('div', { id, hidden: !asking && !current && !loading },
      asking && h('div', { className: 'ss-row' },
        password({ ref: phrase, placeholder: t('publicKeyOnce'), 'aria-label': t('passphrase') + caption,
          disabled, onKeyDown(e) {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Enter' || e.key === 'Escape') {
              e.preventDefault(); e.stopPropagation()
              if (e.key === 'Enter') view(); else close()
            }
          } }), button(t('unlockPublicKey'), view, 'ss-small', disabled)),
      loading && progress(t('keyReading')),
      current && h('code', { className: 'ss-publicFull', dir: 'ltr', tabIndex: 0 }, current)),
    !preview && readDraft && (item.encrypted || item.keyKind === 'encrypted') && hint(t('publicKeyDraft')),
    feedback && (feedback === 'copiedPublicKey' ? h('small', { role: 'status' }, t(feedback)) : alertBox(t(feedback))))
}
