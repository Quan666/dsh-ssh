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

const TagFilter = React.memo(function TagFilter({ t, known, value, onChange }) {
  const keys = React.useMemo(() => ['', ...known.keys()], [known])
  const all = t('allTags')
  const label = React.useCallback(key => known.get(key)?.name || all, [known, all])
  const marker = React.useCallback(key => {
    const item = known.get(key)
    if (!item) return icon('tag', 14)
    if (item.colors.length === 1) return h('span', { className: 'ss-tagMarks ss-tagDot', 'aria-hidden': true,
      style: { backgroundColor: item.color } })
    return h('span', { className: 'ss-tagMarks', 'aria-hidden': true }, item.colors.slice(0, 3).map(color =>
      h('span', { key: color, className: 'ss-tagDot', style: { backgroundColor: color } })))
  }, [known])
  return h('div', { className: 'ss-tagChoice' }, h(Choice, {
    label: t('filterTags'), keys, t: label, leading: marker, minWidth: 190, value, onChange, retainRows: true,
  }))
})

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

// Keep the picker in its form for validation and keyboard navigation. Like
// Choice, use the top layer to escape the scrolling dialog and sticky footer.
function mountTagPicker(anchor, panel, dismiss) {
  const doc = panel.ownerDocument, view = doc.defaultView, viewport = view.visualViewport
  const dialog = panel.closest('dialog'), events = new view.AbortController()
  const capture = { capture: true, signal: events.signal }
  const popup = panel.hasAttribute('popover')
  const floating = popup && !!panel.showPopover
  function align(e) {
    if (!floating || (e?.target?.nodeType && panel.contains(e.target))) return
    const box = ssTagPlacement(anchor.getBoundingClientRect(), viewport || { width: view.innerWidth, height: view.innerHeight })
    for (const key in box) if (panel.style[key] !== box[key]) panel.style[key] = box[key]
  }
  // A native close request can arrive even if the focus has left the input.
  dialog?.addEventListener('cancel', e => {
    if (e.target !== dialog) return
    e.preventDefault(); e.stopImmediatePropagation(); dismiss(true)
  }, capture)
  function outside(e) {
    if (panel.contains(e.target) || anchor.contains(e.target)) return
    // The modal dismisses itself on backdrop mousedown. A first outside
    // press belongs to the picker, not to the profile underneath it.
    if (e.target === dialog && e.type === 'pointerdown') e.preventDefault()
    dismiss(false)
  }
  if (popup) {
    doc.addEventListener('pointerdown', outside, capture)
    doc.addEventListener('focusin', outside, capture)
  }
  let resize
  if (floating) {
    align(); panel.showPopover()
    resize = new view.ResizeObserver(() => align())
    resize.observe(panel.parentElement)
    if (dialog) resize.observe(dialog)
    view.addEventListener('scroll', align, capture)
    view.addEventListener('resize', align, capture)
    viewport?.addEventListener('scroll', align, capture)
    viewport?.addEventListener('resize', align, capture)
  }
  return { align, dispose() {
    events.abort(); resize?.disconnect()
    if (floating && panel.matches(':popover-open')) panel.hidePopover()
  } }
}

// The outer Save includes a pending edit, so changing a color takes only
// one confirmation. Never submit an ambiguous partial search as a new tag.
const TagEditor = React.memo(function TagEditor({ t, tags, onChange, profiles, draftRef, quick = false, profileName }) {
  const search = useRef(null), nameField = useRef(null), listRef = useRef(null), id = React.useId()
  const chips = useRef(null), trigger = useRef(null), panel = useRef(null), picker = useRef(null), restore = useRef(null)
  // On an untagged row the user has already pressed “Add tag”. QuickTags
  // provides its own anchored dialog; never put another popover inside it.
  const [open, setOpen] = useState(quick && !tags.length)
  const [query, setQuery] = useState(''), [expanded, setExpanded] = useState(false)
  const [cursor, setCursor] = useState(-1), [edit, setEdit] = useState(null)
  const [removed, setRemoved] = useState([])
  const known = React.useMemo(() => {
    if (!open) return null
    const base = tagCatalog(profiles)
    let choices = base
    for (const tag of removed) {
      const key = ssTagKey(tag.name)
      if (choices.has(key)) continue
      if (choices === base) choices = new Map(base)
      choices.set(key, tag)
    }
    return choices
  }, [open, profiles, removed])
  const { options, count, canCreate, selected } = React.useMemo(() => known && !edit ? ssTagOptions(known, tags, query, !expanded) : { options: [] },
    [known, tags, query, expanded, !!edit])
  const full = tags.length >= TAG_LIMIT
  const editingChip = !!edit && edit.index < tags.length
  const anchorIndex = editingChip ? edit.index : -1
  const text = ssTagName(query)
  const active = ssTagCursor(options.length, cursor, text, selected)
  const pending = React.useMemo(() => edit ? ssEditedTags(tags, edit) : ssSaveCandidate(tags, query, options, selected),
    [tags, edit, query, options, selected])
  const issue = edit ? ssTagError(pending, edit.index) : text && canCreate ? ssTagError([{ name: query, color: ssNextColor(tags) }], 0) : ''
  const exact = text && options[0]?.key === ssTagKey(text) ? options[0] : null
  const reset = () => { setQuery(''); setCursor(-1); setEdit(null) }
  function focusSearch() { search.current?.focus({ preventScroll: true }) }
  function close(index = -1) {
    restore.current = index
    reset(); setExpanded(false); setOpen(false)
  }
  const dismiss = useViewEvent(cancel => {
    if (!open) return
    // Losing focus must not erase a query or silently turn it into a tag.
    // Keep the visible draft and its native validity until resolved or cancelled.
    if (!cancel && (text || edit)) return
    if (cancel && edit && !editingChip) { setEdit(null); return }
    close(anchorIndex)
    if (!cancel) restore.current = null
  })
  const add = React.useCallback(item => {
    if (full || !item || tags.some(tag => ssTagKey(tag.name) === ssTagKey(item.name))) return
    onChange([...tags, { name: item.name, color: item.color }])
    if (tags.length + 1 === TAG_LIMIT) return close(tags.length)
    reset(); focusSearch()
  }, [tags, full, onChange])
  function startEdit(index) {
    const item = tags[index] || { name: text, color: ssNextColor(tags) }
    setEdit({ index, ...item }); setCursor(-1); setOpen(true)
  }
  function endEdit(apply) {
    if (apply && issue) { nameField.current?.reportValidity(); return }
    if (apply) onChange(pending)
    if (editingChip || (apply && pending.length === TAG_LIMIT)) return close(edit.index)
    if (apply) reset()
    else setEdit(null)
  }
  function remove(index) {
    setRemoved(items => [tags[index], ...items.filter(tag => ssTagKey(tag.name) !== ssTagKey(tags[index].name))].slice(0, TAG_LIMIT))
    onChange(tags.filter((_, i) => i !== index))
    if (open) focusSearch()
    else restore.current = Math.min(index, tags.length - 2)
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
  useLayoutEffect(() => {
    if (!open) return
    const anchor = anchorIndex < 0 ? trigger.current : chips.current.querySelectorAll('.ss-tagName')[anchorIndex]
    picker.current = mountTagPicker(anchor, panel.current, dismiss)
    return () => { picker.current.dispose(); picker.current = null }
  }, [open, anchorIndex, dismiss])
  useLayoutEffect(() => {
    if (!open) return
    const field = nameField.current || search.current
    field?.focus({ preventScroll: !quick && !!panel.current.showPopover })
    if (edit) field?.select()
  }, [open, edit?.index, quick])
  useLayoutEffect(() => {
    if (open) return picker.current.align()
    if (restore.current == null) return
    const next = chips.current.querySelectorAll('.ss-tagName')[restore.current] || trigger.current
    restore.current = null
    next.focus()
  }, [open, tags])
  const showOptions = open && !edit && !full && options.length > 0
  const suggestionsList = React.useMemo(() => showOptions && options.map((item, i) =>
    h('button', { type: 'button', key: item.key, id: `${id}-${i}`, tabIndex: -1, className: 'ss-btn ss-tagOption',
      style: ssTagStyle(item.color), title: item.name, role: 'option', 'aria-selected': false,
      onClick: () => add(item) }, ssTagDot(item.color), h('span', { dir: 'auto' }, item.name), icon('plus', 11))),
  [showOptions, options, id, add])
  // Do not scroll an expanded palette back to the top on every mouse pick.
  // Only a changed query/cursor should move the list's viewport.
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const item = list.children[active]
    if (cursor < 0) list.scrollTop = 0
    else if (item) {
      const top = item.getBoundingClientRect().top - list.getBoundingClientRect().top
      const overflow = top + item.offsetHeight - list.clientHeight
      if (top < 0 || overflow > 0) list.scrollTop += top < 0 ? top : overflow
    }
  }, [cursor, active, query, showOptions])
  useLayoutEffect(() => {
    const item = listRef.current?.children[active]
    if (!item) return
    item.dataset.cursor = 'true'
    return () => { delete item.dataset.cursor }
  }, [active, showOptions, options])
  function keyDown(e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && (open || e.repeat)) {
      e.stopPropagation(); e.preventDefault()
      if (!e.repeat && !e.nativeEvent.isComposing && e.keyCode !== 229) dismiss(true)
      return
    }
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    if (e.target !== search.current && e.target !== nameField.current) return
    if (e.key === 'Enter') {
      e.preventDefault(); e.stopPropagation()
      if (e.repeat) return
      if (edit) endEdit(true)
      else if (!full && active !== -1) add(options[active])
      else if (!full && text && !selected) create()
    } else if (!edit && !full && options.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      setCursor(ssTagStep(options.length, active, e.key))
    } else if (!edit && e.key === 'Backspace' && !query && tags.length && !e.repeat) {
      e.preventDefault(); remove(tags.length - 1)
    }
  }
  function selectedChip({ name, color }, i) {
    return h('span', { className: 'ss-tagChip', key: name, style: ssTagStyle(color), 'data-editing': edit?.index === i },
      button(h(Fragment, null, ssTagDot(color), h('span', { dir: 'auto' }, name)), () => startEdit(i),
        'ss-tagName', !!edit || !!text, `${t('tgEdit')} · ${name}`),
      button(icon('close', 11), () => remove(i), 'ss-tagClear', !!edit || !!text, `${t('tgRemove')} · ${name}`))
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
  const suggestions = open && !edit && !full && h(Fragment, null,
    h('div', { className: 'ss-tagLine' },
      h('div', { className: 'ss-tagText' }, icon('search', 14),
        input({ ref: el => { search.current = el; el?.setCustomValidity(issue ? t(issue) : !pending ? t('tgUnresolved') : '') },
          value: query, 'data-first': quick ? '' : undefined, placeholder: t('tgSearch'),
          'aria-label': t('tgSearch'), role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': showOptions,
          'aria-controls': showOptions ? `${id}-options` : undefined, 'aria-activedescendant': active < 0 ? undefined : `${id}-${active}`,
          onChange: e => { setQuery(e.currentTarget.value); setCursor(-1) } }),
        query && ib('close', t('tgClear'), () => { reset(); focusSearch() })),
      !selected && (text && !exact ? button(h(Fragment, null, ssTagDot(ssNextColor(tags)), t('tgChooseColor')),
        () => startEdit(tags.length), 'ss-small ss-tagNew', !!issue) :
        button(withIcon('plus', t(exact ? 'tgAdd' : 'tgNew'), 13), () => exact ? add(exact) : startEdit(tags.length),
          'ss-small ss-tagNew', false, t(exact ? 'tgAdd' : 'tgNew'))),
      !query && ib('close', t('close'), () => close())),
    issue && h('small', { role: 'alert', className: 'ss-tagError' }, t(issue)),
    selected && hint(t('tgDuplicate')),
    showOptions && h('div', { className: 'ss-tagOptions', id: `${id}-options`, role: 'listbox', 'aria-label': t('tgAvailable'),
      ref: listRef, 'data-expanded': expanded || !!text }, suggestionsList),
    !!text && canCreate && !issue && h('button', { className: 'ss-btn ss-tagCreate', type: 'button', onClick: create },
      ssTagDot(ssNextColor(tags)), h('span', { dir: 'auto' }, `${t('tgCreate')} “${text}”`), !options.length && h('kbd', null, '↵')),
    !text && count > 10 && button(`${t(expanded ? 'tgLess' : 'tgMore')} · ${count}`,
      () => { setExpanded(!expanded); setCursor(-1) }, 'ss-text ss-tagExpand'))
  return h('section', { className: 'ss-tagEditor', 'aria-label': t('tags'), onKeyDown: keyDown },
    h('div', { className: 'ss-tagHead' }, h('span', { title: profileName, dir: 'auto' }, quick ? profileName : t('tags')),
      h('small', { role: 'status' }, full ? t('tgFull') : `${tags.length} / ${TAG_LIMIT}`)),
    h('div', { ref: chips, className: 'ss-tagChips' }, tags.map(selectedChip),
      h('button', { ref: trigger, type: 'button', className: 'ss-btn ss-small ss-tagAdd', disabled: full || !!edit,
        'data-first': quick && !open && !full ? '' : undefined, 'aria-haspopup': quick ? undefined : 'dialog',
        'aria-expanded': open && !editingChip, 'aria-controls': open && !editingChip ? id : undefined,
        onClick() { if (!open) setOpen(true); else if (text) focusSearch(); else close() } }, withIcon('plus', t('tgAdd'), 13))),
    open && h('div', { id, ref: panel, className: 'ss-tagPicker', role: quick ? 'group' : 'dialog',
      popover: quick ? undefined : 'manual', 'aria-label': t(editingChip ? 'tgEdit' : 'tgAdd') }, editor, suggestions))
})

function QuickTags({ t, profile, profiles, busy, save }) {
  const [tags, setTags] = useState(profile.tags || [])
  const draftRef = useRef(null)
  return h('form', { onSubmit(e) { e.preventDefault(); if (!busy) save(draftRef.current) } },
    h('fieldset', { className: 'ss-stack', disabled: busy },
      h(TagEditor, { t, locale: t('tags'), profiles, tags, profileName: profile.name, onChange: setTags, draftRef, quick: true }),
      h('div', { className: 'ss-row ss-submitTools' }, submit(t('save'), busy))))
}
