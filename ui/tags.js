Object.assign(words, {
  tgEdit: ['编辑标签', 'Edit tags'], tgAdd: ['添加标签', 'Add tag'], tgRemove: ['移除标签', 'Remove tag'],
  tgSearch: ['搜索或新建标签', 'Find or create a tag'], tgName: ['标签名称', 'Tag name'],
  tgNew: ['新建', 'New'], tgCreate: ['创建', 'Create'], tgApply: ['完成', 'Done'], tgChooseColor: ['选颜色', 'Color'],
  tgMore: ['显示全部', 'Show all'], tgLess: ['收起', 'Show less'], tgAvailable: ['已有标签', 'Available tags'],
  tgFull: ['最多 16 个标签', '16 tags maximum'], tgEmpty: ['请输入标签名称。', 'Enter a tag name.'],
  tgLong: ['标签名最多 24 个字符。', 'Use up to 24 characters.'],
  tgUnsafe: ['请移除控制符和换行。', 'Remove control characters and line breaks.'],
  tgDuplicate: ['已选这个标签。', 'This tag is already selected.'], tgClear: ['清空标签搜索', 'Clear tag search'],
  tgUnresolved: ['请选择已有标签、创建新标签或清空搜索。', 'Pick an existing tag, create a new one or clear the search.'],
  tgColor: ['标签颜色', 'Tag color'], tgCustom: ['自选色', 'Custom'],
  tgBlue: ['蓝色', 'Blue'], tgCyan: ['青色', 'Cyan'], tgTeal: ['青绿', 'Teal'], tgGreen: ['绿色', 'Green'],
  tgAmber: ['琥珀色', 'Amber'], tgOrange: ['橙色', 'Orange'], tgRed: ['红色', 'Red'],
  tgPink: ['粉色', 'Pink'], tgPurple: ['紫色', 'Purple'], tgGray: ['灰色', 'Gray'],
})

const ssTagDot = color => h('span', { className: 'ss-tagDot', 'aria-hidden': true, style: { backgroundColor: color } })
const ssTagStyle = color => ({ '--ss-tag-color': color })

function TagBadges({ t, tags, compact }) {
  if (!tags?.length) return null
  const label = `${t('tags')} · ${tags.map(tag => tag.name).join(' · ')}`
  const shown = tags.slice(0, 2)
  return h('span', { className: 'ss-tagBadges', 'data-compact': !!compact, title: label, role: 'img', 'aria-label': label },
    shown.map(({ name, color }) => h('span', { key: name, className: 'ss-tagBadge', style: ssTagStyle(color) }, ssTagDot(color),
      !compact && h('span', { dir: 'auto' }, name))),
    tags.length > shown.length && h('span', { className: 'ss-tagMore' }, `+${tags.length - shown.length}`))
}

function TagFilter({ t, known, value, onChange }) {
  const label = key => known.get(key)?.name || t('allTags')
  const marker = key => {
    const item = known.get(key)
    if (!item) return icon('tag', 14)
    return h('span', { className: 'ss-tagMarks', 'aria-hidden': true }, item.colors.slice(0, 3).map(color =>
      h('span', { key: color, className: 'ss-tagDot', style: { backgroundColor: color } })))
  }
  return h('div', { className: 'ss-tagChoice' }, h(Choice, {
    label: t('filterTags'), keys: ['', ...known.keys()], t: label, leading: marker, minWidth: 190, value, onChange,
  }))
}

function TagPalette({ t, color, setColor }) {
  const group = React.useId()
  const custom = !ssTagPresets.some(([, hex]) => hex === color)
  return h('div', { className: 'ss-tagPalette' },
    h('div', { className: 'ss-tagPresets', role: 'radiogroup', 'aria-label': t('tgColor') },
      ssTagPresets.map(([word, hex]) => h('label', { key: hex, title: `${t(word)} · ${hex}` },
        h('input', { type: 'radio', name: group, 'aria-label': t(word), value: hex, checked: color === hex,
          onChange: () => setColor(hex), onKeyDown(e) { if (e.key === 'Enter') { e.preventDefault(); setColor(hex) } } }),
        ssTagDot(hex)))),
    h('label', { className: 'ss-tagCustom', 'data-selected': custom, title: `${t('tgCustom')} · ${color}` },
      h('input', { type: 'color', value: color, 'aria-label': t('tgCustom'), onChange: e => setColor(e.currentTarget.value),
        onKeyDown(e) { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) e.currentTarget.click() } } }),
      t('tgCustom')))
}

// The outer Save includes a pending edit, so changing a color takes only
// one confirmation. Never submit an ambiguous partial search as a new tag.
function TagEditor({ t, tags, onChange, profiles, draftRef, quick = false, profileName }) {
  const search = useRef(null), nameField = useRef(null), id = React.useId()
  const [query, setQuery] = useState(''), [expanded, setExpanded] = useState(false)
  const [cursor, setCursor] = useState(-1), [edit, setEdit] = useState(null)
  const [removed, setRemoved] = useState([])
  const known = React.useMemo(() => {
    const choices = ssKnownTags(profiles)
    for (const tag of removed) {
      const key = ssTagKey(tag.name)
      if (!choices.has(key)) choices.set(key, tag)
    }
    return choices
  }, [profiles, removed])
  const { options, canCreate, selected } = ssTagOptions(known, tags, query)
  const shown = expanded || query.trim() ? options : options.slice(0, 10)
  const full = tags.length >= TAG_LIMIT
  const text = ssTagName(query)
  const active = ssTagCursor(shown.length, cursor, text, selected)
  const pending = edit ? ssEditedTags(tags, edit) : ssSaveCandidate(tags, query, options, selected)
  const issue = edit ? ssTagError(pending, edit.index) : text && canCreate ? ssTagError([{ name: query, color: ssNextColor(tags) }], 0) : ''
  const exact = text && options[0]?.key === ssTagKey(text) ? options[0] : null
  const reset = () => { setQuery(''); setCursor(-1); setEdit(null) }
  function focusSearch() { search.current?.focus({ preventScroll: true }) }
  function add(item) {
    if (full || !item || tags.some(tag => ssTagKey(tag.name) === ssTagKey(item.name))) return
    onChange([...tags, { name: item.name, color: item.color }]); reset(); focusSearch()
  }
  function startEdit(index) {
    const item = tags[index] || { name: text, color: ssNextColor(tags) }
    setEdit({ index, ...item }); setCursor(-1)
  }
  function endEdit(apply) {
    if (apply && issue) { nameField.current?.reportValidity(); return }
    if (apply) onChange(pending)
    reset()
  }
  function remove(index) {
    setRemoved(items => [tags[index], ...items.filter(tag => ssTagKey(tag.name) !== ssTagKey(tags[index].name))].slice(0, TAG_LIMIT))
    onChange(tags.filter((_, i) => i !== index)); reset(); focusSearch()
  }
  function create() {
    if (exact) return add(exact)
    if (!text) return startEdit(tags.length)
    if (!issue && canCreate) add({ name: text, color: ssNextColor(tags) })
  }
  React.useImperativeHandle(draftRef, () => ({ read() {
    if (issue || !pending) fail('badTags')
    return pending
  } }), [tags, pending, issue])
  const wasEditing = useRef(false)
  useLayoutEffect(() => {
    if (edit) { nameField.current?.focus(); nameField.current?.select() }
    else if (wasEditing.current) focusSearch()
    wasEditing.current = !!edit
  }, [edit?.index])
  useLayoutEffect(() => {
    if (edit || full) return
    const list = search.current?.ownerDocument.getElementById(`${id}-options`)
    if (!list) return
    if (cursor < 0) { list.scrollTop = 0; return }
    const item = list.children[active]
    if (!item) return
    const top = item.getBoundingClientRect().top - list.getBoundingClientRect().top
    if (top < 0) list.scrollTop += top
    else if (top + item.offsetHeight > list.clientHeight) list.scrollTop += top + item.offsetHeight - list.clientHeight
  }, [cursor, active, query, edit, full, id])
  function keyDown(e) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    if (e.key === 'Escape' && (edit || query || expanded)) {
      e.stopPropagation(); e.preventDefault(); reset(); setExpanded(false); return
    }
    if (e.target !== search.current && e.target !== nameField.current) return
    if (e.key === 'Enter') {
      e.preventDefault(); e.stopPropagation()
      if (e.repeat) return
      if (edit) endEdit(true)
      else if (!full && active !== -1) add(shown[active])
      else if (!full && text && !selected) create()
    } else if (!edit && !full && shown.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      setCursor(ssTagStep(shown.length, active, e.key))
    } else if (!edit && e.key === 'Backspace' && !query && tags.length && !e.repeat) {
      e.preventDefault(); remove(tags.length - 1)
    }
  }
  function selectedChip({ name, color }, i) {
    return h('span', { className: 'ss-tagChip', key: name, style: ssTagStyle(color), 'data-editing': edit?.index === i },
      button(h(Fragment, null, ssTagDot(color), h('span', { dir: 'auto' }, name)), () => startEdit(i),
        'ss-tagName', !!edit, `${t('tgEdit')} · ${name}`),
      button(icon('close', 11), () => remove(i), 'ss-tagClear', !!edit, `${t('tgRemove')} · ${name}`))
  }
  const editor = edit && h('div', { className: 'ss-tagEdit' },
    h('div', { className: 'ss-tagLine' },
      h('div', { className: 'ss-tagText' }, ssTagDot(edit.color),
        input({ ref: el => { nameField.current = el; el?.setCustomValidity(issue ? t(issue) : '') }, value: edit.name,
          placeholder: t('tgName'), required: true, 'aria-label': t('tgName'), 'aria-invalid': !!issue,
          onChange(e) {
            const name = e.currentTarget.value
            const reuse = edit.index === tags.length && !edit.picked && known.get(ssTagKey(name))
            setEdit({ ...edit, name, color: reuse ? reuse.color : edit.color })
          } })),
      button(icon('check', 15), () => endEdit(true), 'ss-icon ss-tagAccept', !!issue, t('tgApply')),
      ib('close', t('cancel'), () => endEdit(false))),
    h(TagPalette, { t, color: edit.color, setColor: color => setEdit({ ...edit, color, picked: true }) }),
    issue && edit.name && h('small', { role: 'alert', className: 'ss-tagError' }, t(issue)))
  const suggestions = !edit && !full && h(Fragment, null,
    h('div', { className: 'ss-tagLine' },
      h('div', { className: 'ss-tagText' }, icon('search', 14),
        input({ ref: el => { search.current = el; el?.setCustomValidity(issue ? t(issue) : !pending ? t('tgUnresolved') : '') },
          value: query, 'data-first': quick ? '' : undefined, placeholder: t('tgSearch'),
          'aria-label': t('tgSearch'), role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': !!shown.length,
          'aria-controls': shown.length ? `${id}-options` : undefined, 'aria-activedescendant': active < 0 ? undefined : `${id}-${active}`,
          onChange: e => { setQuery(e.currentTarget.value); setCursor(-1) } }),
        query && ib('close', t('tgClear'), () => { reset(); focusSearch() })),
      !selected && (text && !exact ? button(h(Fragment, null, ssTagDot(ssNextColor(tags)), t('tgChooseColor')),
        () => startEdit(tags.length), 'ss-small ss-tagNew', !!issue) :
        button(withIcon('plus', t(exact ? 'tgAdd' : 'tgNew'), 13), () => exact ? add(exact) : startEdit(tags.length),
          'ss-small ss-tagNew', false, t(exact ? 'tgAdd' : 'tgNew')))),
    issue && h('small', { role: 'alert', className: 'ss-tagError' }, t(issue)),
    selected && hint(t('tgDuplicate')),
    shown.length > 0 && h('div', { className: 'ss-tagOptions', id: `${id}-options`, role: 'listbox', 'aria-label': t('tgAvailable'),
      'data-expanded': expanded || !!text },
      shown.map((item, i) => h('button', { type: 'button', key: item.key, id: `${id}-${i}`, tabIndex: -1, className: 'ss-btn ss-tagOption',
        style: ssTagStyle(item.color), title: item.name, role: 'option', 'aria-selected': false, 'data-cursor': i === active,
        onClick: () => add(item) }, ssTagDot(item.color), h('span', { dir: 'auto' }, item.name), icon('plus', 11)))),
    !!text && canCreate && !issue && h('button', { className: 'ss-btn ss-tagCreate', type: 'button', onClick: create },
      ssTagDot(ssNextColor(tags)), h('span', { dir: 'auto' }, `${t('tgCreate')} “${text}”`), !shown.length && h('kbd', null, '↵')),
    !text && options.length > 10 && button(`${t(expanded ? 'tgLess' : 'tgMore')} · ${options.length}`,
      () => { setExpanded(!expanded); setCursor(-1) }, 'ss-text ss-tagExpand'))
  return h('section', { className: 'ss-tagEditor', 'aria-label': t('tags'), onKeyDown: keyDown },
    h('div', { className: 'ss-tagHead' }, h('span', { title: profileName, dir: 'auto' }, quick ? profileName : t('tags')),
      h('small', { role: 'status' }, full ? t('tgFull') : `${tags.length} / ${TAG_LIMIT}`)),
    tags.length > 0 && h('div', { className: 'ss-tagChips' }, tags.map(selectedChip)), editor, suggestions)
}

function QuickTags({ t, profile, profiles, busy, save }) {
  const [tags, setTags] = useState(profile.tags || [])
  const draftRef = useRef(null)
  return h('form', { onSubmit(e) { e.preventDefault(); if (!busy) save(draftRef.current) } },
    h('fieldset', { className: 'ss-stack', disabled: busy },
      h(TagEditor, { t, profiles, tags, profileName: profile.name, onChange: setTags, draftRef, quick: true }),
      h('div', { className: 'ss-row ss-submitTools' }, submit(t('save'), busy))))
}
