// The original files/text and all manually entered passwords stay in native
// form controls. Only the selected rows leave the browser, on confirmation.
async function readImportForm(controls) {
  if (controls.pasted) return parseImportSources([{ text: controls.pasted.value }])
  const files = controls.sources.files
  if (files.length === 1 && files[0].size <= 65536 && !/\.(?:xts|zip)$/i.test(files[0].name)) {
    let text
    try { text = await privateKeyFileText(files[0]) } catch { /* legacy text encodings use the normal reader */ }
    if (text && privateKeyInput(text)) return parseImportSources([{ text, name: files[0].name }])
  }
  // Preserve the larger 12 MiB limit of portable DSH backups.
  if (files.length === 1 && /\.json$/i.test(files[0].name) && files[0].size > 8 * 1024 * 1024) {
    if (files[0].size > 12 * 1024 * 1024) fail('vaultTooLarge')
    let text
    try { text = await files[0].text() } catch { fail('importRead') }
    return parseImportSources([{ text }])
  }
  return parseImportSources(await readImportFiles(files))
}

function ImportLogin({ t, job, item, choice, change, saved, include, mode, labelledBy }) {
  const choices = ['importAskPassword', 'importAskKey', 'importEnterPassword', 'importAttachKey']
  if (include && item.login) choices.unshift('importFromPassword')
  if (include && item.keyKind) choices.unshift('importFromKey')
  const label = id => saved.has(id) ? keyCaption(t, saved.get(id)) : id.includes(':') ? t('stale') : t(id)
  const nameHint = (item.keyHint || item.name).replace(/[\\/]/g, '-').slice(0, 64).toWellFormed()
  return h('fieldset', { className: 'ss-stack ss-importLogin', name: `login${item.index}`, 'aria-labelledby': labelledBy },
    field(t('auth'), select([...choices, ...saved.keys()], label, mode, id =>
      change({ mode: id, ...(saved.has(id) && { keyRef: refOf(saved.get(id)) }) }))),
    saved.has(mode) && h(PublicKey, { t, item: saved.get(mode), key: mode, showType: !saved.get(mode).keyType }),
    mode === 'importEnterPassword' && field(t('loginPassword'), password({ name: 'loginPassword', required: true })),
    mode === 'importAttachKey' && h(KeyFileFields, { t, job, nameHint,
      phraseChoice: item.phrase === 'xshell' && { enabled: !!choice?.usePhrase, change: usePhrase => change({ mode, usePhrase }) } }),
    mode === 'importFromKey' && h(Fragment, null,
      field(t('keyName'), input({ name: 'keyName', required: true, maxLength: 64, defaultValue: nameHint })),
      item.keyKind === 'encrypted' && h(Fragment, null,
        field(t('passphrase'), password({ name: 'credential', required: !item.phrase,
          placeholder: t(item.phrase ? 'importKeepPhrase' : 'keyEnterPhrase') })),
        checkbox(t('rememberPhrase'), { name: 'rememberPassphrase' }))))
}

function ImportList({ t, state, job, rows, chosen, include, choices, setChoices, excluded, setExcluded, setPreferred, failed, readSourceKey }) {
  const baseId = React.useId()
  const problem = useRef(null)
  useLayoutEffect(() => {
    if (job.error && !job.busy) problem.current?.scrollIntoView({ block: 'nearest' })
  }, [job.error, job.busy, failed])
  const available = rows.filter(r => !r.error && !r.repeated)
  const all = chosen.length === available.length
  const selected = new Set(chosen.map(r => r.index))
  const repeated = new Set(rows.filter(r => r.repeated).map(r => r.id))
  const saved = React.useMemo(() => new Map((state.keys || []).map(key => [keyToken(key), key])), [state.keys])
  return h(Fragment, null,
    bar(checkbox(t('importSelectAll'), { disabled: !available.length, checked: all && !!available.length,
      onChange: () => {
        setExcluded(all ? new Set(rows.map(r => r.index)) : new Set())
        if (all) setChoices({})
      } }),
      h('small', { role: 'status' }, t('importSummary', { count: chosen.length, total: rows.length, skipped: rows.length - available.length }))),
    h('ul', { className: 'ss-importRows', 'aria-label': t('importReview') }, rows.map(item => {
      const { index, error, profile, source, file, line, keyHint } = item
      const active = selected.has(index), labelId = `${baseId}-${index}`
      const choice = choices[index], mode = importMode(item, choice, include)
      const useSource = active && mode === 'importFromKey'
      const origin = [source, file, line && t('importLine', { n: line })].filter(Boolean).join(' · ')
      const target = profile ? endpoint(profile) : item.host
      const credentials = [keyHint && `${t('keySourceName')}: ${keyHint}`, item.protectedLogin && t('importProtected'),
        (item.login === 'xshell' || item.phrase === 'xshell') && t('importXshellProtected'),
        item.login === 'plain' && t('importHasPassword'), item.keyKind && t('importHasKey')].filter(Boolean)
      const rejected = active && job.error && failed === index
      return h('li', { key: index, className: 'ss-importRow', 'data-selected': active, ref: rejected ? problem : null },
        h('div', { className: 'ss-importSource' }, h('label', { className: 'ss-check' }, h('input', { type: 'checkbox', checked: active, disabled: !!error, onChange() {
          const next = new Set(excluded)
          if (active) next.add(index); else next.delete(index)
          setExcluded(next)
          if (!active && repeated.has(item.id)) setPreferred(old => new Map(old).set(item.id, index))
          const previous = chosen.find(r => r.id === item.id)
          if (previous) setChoices(old => ({ ...old, [previous.index]: undefined }))
        } }), h('span', { className: 'ss-importDetail', id: labelId },
          item.name && h('strong', { dir: 'auto' }, [profile?.folder || item.folder, item.name].filter(Boolean).join(' / ')),
          target && code(target), h('small', null, origin),
          rejected && h('small', { className: 'ss-bad' }, t('importRowError')),
          error ? h('small', { className: 'ss-warn' }, t(error)) : !!credentials.length && h('small', null, credentials.join(' · ')),
          active && item.phrase === 'xshell' && mode !== 'importAttachKey' && h('small', null, t('importPhraseHint')),
          !error && !active && repeated.has(item.id) && h('small', null, t('importRepeated')))),
          item.keyKind && h(PublicKey, { t, key: useSource ? 'selected-source' : 'unused-source', item, showType: true,
            readDraft: useSource && (() => readSourceKey(item)), label: t(useSource ? 'keySource' : 'keySourceUnused') })),
        active && h(ImportLogin, { key: profile.username, labelledBy: labelId, t, job, item, saved, include, choice, mode,
          change(next) { job.setError(''); setChoices(old => ({ ...old, [index]: next })) } }))
    })))
}

function ImportProfiles({ t, state, feed, job, notice, paste }) {
  const [preview, setPreview] = useState(null)
  const [fallback, setFallback] = useState(''), [prefix, setPrefix] = useState('')
  const [excluded, setExcluded] = useState(new Set()), [choices, setChoices] = useState({})
  const [preferred, setPreferred] = useState(new Map())
  const [failed, setFailed] = useState(null)
  const [include, setInclude] = useState(false)
  const form = useRef(null)
  const rows = React.useMemo(() => importRows(preview?.rows || [], state.profiles, fallback, prefix),
    [preview, state.profiles, fallback, prefix])
  const chosen = selectedImportRows(rows, excluded, preferred)
  const mode = r => importMode(r, choices[r.index], include)
  const useMaster = chosen.some(r => needsXshellMaster(r, mode(r), choices[r.index]))
  const newKeys = chosen.filter(r => ['importFromKey', 'importAttachKey'].includes(mode(r))).length
  const passwords = chosen.filter(r => ['importFromPassword', 'importEnterPassword'].includes(mode(r))).length
  const manyKeys = newKeys > IMPORT_KEY_LIMIT
  const full = chosen.length + state.profiles.length > 200
  const stale = preview && preview.version !== state.catalogVersion
  const blocked = stale || (!preview?.backup && !preview?.key && (manyKeys || full || !chosen.length))
  function back() {
    setPreview(null); setChoices({}); setInclude(false); setExcluded(new Set()); setPreferred(new Map()); job.setError('')
  }
  useLayoutEffect(() => {
    const node = form.current
    node.querySelector(preview ? '[data-review]' : '[data-first]')?.focus({ preventScroll: true })
    node.closest('dialog')?.scrollTo(0, 0)
  }, [preview])
  async function readSourceKey(item) {
    const controls = form.current.elements
    const { entries } = await readImportForm(controls)
    const entry = entries?.[item.index]
    if (!entry?.privateKey || JSON.stringify(entry.meta) !== JSON.stringify(preview.rows[item.index])) fail('stale')
    const passphrase = controls.namedItem(`login${item.index}`)?.elements.credential?.value || entry.passphrase
    if (item.keyKind === 'encrypted' && !passphrase) fail('keyEnterPhrase')
    return { privateKey: entry.privateKey, passphrase }
  }
  async function readStandalone() {
    const controls = form.current.elements
    const { key, privateKey } = await readImportForm(controls)
    if (!key || JSON.stringify(key) !== JSON.stringify(preview.key)) fail('stale')
    const passphrase = controls.credential?.value
    if (key.keyKind === 'encrypted' && !passphrase) fail('keyEnterPhrase')
    return { privateKey, passphrase }
  }
  function submitImport(e) {
    e.preventDefault()
    if (preview && blocked) return
    const controls = e.currentTarget.elements
    job.run('working', async signal => {
      setFailed(null)
      if (preview?.key) {
        const secret = await readStandalone()
        if (signal.aborted) return
        const result = await feed.act('keySave', { name: readKeyName(controls), secret,
          rememberPassphrase: controls.rememberPassphrase?.checked === true, expectedProtection: state.protection }, signal)
        if (!signal.aborted) notice(t(result.reusedKey ? 'keyReused' : 'keySaved'))
        return
      }
      const { entries, backup, key } = await readImportForm(controls)
      if (signal.aborted) return
      const metadata = entries?.map(e => e.meta)
      if (!preview) {
        setPreview({ version: state.catalogVersion, rows: metadata, backup: !!backup, key })
        return
      }
      if (!!backup !== preview.backup || JSON.stringify(metadata) !== JSON.stringify(preview.rows)) fail('stale')
      const expectedProtection = state.protection
      let result
      if (backup) {
        const master = controls.master.value
        controls.master.value = ''
        result = await feed.act('import', { backup, master, expectedProtection }, signal)
      } else {
        const items = []
        for (const item of chosen) {
          const choice = choices[item.index], how = mode(item)
          const fields = controls.namedItem(`login${item.index}`).elements
          const supplied = {}
          if (how === 'importEnterPassword') supplied.password = fields.loginPassword.value
          if (how === 'importAttachKey' || how === 'importFromKey') {
            try {
              supplied.keyName = readKeyName(fields)
              supplied.rememberPassphrase = fields.rememberPassphrase?.checked === true
              if (how === 'importAttachKey') supplied.secret = await readKeyFile(fields, { suppliedPhrase: choice.usePhrase, keepDraft: true })
              else supplied.passphrase = fields.credential?.value
            } catch (error) { setFailed(item.index); throw error }
          }
          if (signal.aborted) return
          items.push(importPayload(item, entries[item.index], how, choice, supplied))
        }
        const xshellMaster = controls.xshellMaster?.value
        if (controls.xshellMaster) controls.xshellMaster.value = ''
        try {
          result = await feed.act('importProfiles', { items, xshellMaster, expectedProtection, version: preview.version }, signal)
        } catch (error) {
          if (!signal.aborted) setFailed(chosen[error.importIndex]?.index)
          throw error
        }
      }
      if (signal.aborted) return
      const skipped = result.skipped + rows.length - chosen.length
      notice(`${t('imported')} ${result.imported} · ${t('skipped')} ${skipped} · ${t('keyImported')} ${result.importedKeys || 0}`)
    })
  }
  return h('form', { ref: form, onSubmit: submitImport, autoComplete: 'off' },
    h('fieldset', { className: 'ss-stack', disabled: !!job.busy },
      h('div', { hidden: !!preview }, stack(
        hint(t(paste ? 'importPasteHint' : 'importFilesHint')),
        paste ? field(t('importText'), h('textarea', { name: 'pasted', rows: 6, className: 'ss-control ss-importText',
          spellCheck: false, autoComplete: 'off', autoCapitalize: 'none', autoCorrect: 'off', dir: 'ltr', required: true,
          placeholder: t('importExamples'), 'data-first': '' })) :
          field(t('importFiles'), input({ name: 'sources', type: 'file', multiple: true, required: true, 'data-first': '' })),
        h('details', { className: 'ss-settings' }, h('summary', null, icon('step', 12), t('importHelp')),
          stack(hint(t('importHelpFormats')), code('host,port,username,name,folder\nweb.example.com,22,dev,Web,Demo'), hint(t('importHelpXshell')))),
        hint(t('keyHint')), hint(t('importLocal')), submit(t('importReview'), job.busy))),
      preview && h(Fragment, null,
        bar(h('h3', { tabIndex: -1, 'data-review': '' }, t(preview.key ? 'keyNew' : preview.backup ? 'import' : 'importReview')),
          button(withIcon('back', t('importBack')), back, 'ss-text ss-accent')),
        preview.key ? h(Fragment, null,
          h(PublicKey, { t, item: preview.key, showType: true, readDraft: readStandalone }),
          field(t('keyName'), input({ name: 'keyName', required: true, maxLength: 64,
            defaultValue: preview.key.name || preview.key.keyType || '', placeholder: t('keyName') })),
          preview.key.keyKind === 'encrypted' && h(Fragment, null,
            field(t('passphrase'), password({ name: 'credential', required: true, placeholder: t('keyEnterPhrase') })),
            checkbox(t('rememberPhrase'), { name: 'rememberPassphrase' }))) :
        preview.backup ? h(Fragment, null, hint(t('backupHint')),
          field(t('backupPass'), password({ name: 'master', maxLength: 1024, required: true }))) :
          h(Fragment, null,
            h('div', { className: 'ss-grid2' }, folderInput({ label: t('importFolder'), value: prefix, folders: state.folders,
              onChange: setPrefix, placeholder: t('importKeepFolder') }),
              rows.some(r => r.host && !r.username) && field(t('importFallback'), input({ maxLength: 96, value: fallback,
                onChange: e => {
                  setFallback(e.target.value)
                  setChoices(old => Object.fromEntries(Object.entries(old).filter(([i]) => preview.rows[i].username)))
                } }))),
            rows.some(r => r.login || r.keyKind) && checkbox(t('importInclude'), { checked: include, onChange(e) {
              setInclude(e.target.checked); job.setError('')
              setChoices(old => Object.fromEntries(Object.entries(old).filter(([, c]) => !c?.mode.startsWith('importFrom'))))
            } }),
            hint(t('importVerify'), 'ss-warn'),
            h(ImportList, { t, state, job, rows, chosen, include, choices, setChoices, excluded, setExcluded, setPreferred, failed, readSourceKey }),
            useMaster && h(Fragment, null, field(t('importXshellMaster'), password({ name: 'xshellMaster', maxLength: 1024, required: true })),
              hint(t('importMasterHint'))),
            (passwords > 0 || newKeys > 0) && hint(t('importSecrets', { passwords, keys: newKeys })),
            manyKeys && alertBox(t('importKeyLimit')), full && alertBox(t('full'))),
        protectionHint(t, state.protection),
        stale && alertBox(t('importStale')),
        submit(preview.key ? t('keyNew') : preview.backup ? t('import') : t('importConfirm', { n: chosen.length }), job.busy || blocked))))
}

function protectionHint(t, mode) {
  return hint(t(mode === 'none' ? 'importFirstProtection' : mode === 'device' ? 'importDevice' : 'importMaster'))
}
