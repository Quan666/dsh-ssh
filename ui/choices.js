const select = (keys, t, value, change) => h(Choice, { keys, t, value, onChange: change })
const folderInput = ({ value, onChange, folders, placeholder, label }) =>
  h(Choice, { value, onChange, folders, placeholder, label })

// A top-layer list escapes scrolling panels but stays inside its own modal and
// theme. On engines without popovers it expands in the field's normal flow.
function mountChoice(field, control, list, close, minWidth) {
  const doc = control.ownerDocument, view = doc.defaultView, viewport = view.visualViewport
  const events = new view.AbortController()
  const { signal } = events
  doc.addEventListener('pointerdown', e => { if (!e.composedPath().includes(field)) close() }, { capture: true, signal })
  view.addEventListener('blur', close, { signal })
  if (!list.showPopover) return () => events.abort()

  function style(name, value) {
    if (list.style[name] !== value) list.style[name] = value
  }
  function align(e, opening = false) {
    if (e?.target === list) return
    const b = control.getBoundingClientRect()
    const x = viewport?.offsetLeft || 0, y = viewport?.offsetTop || 0
    const width = viewport?.width || view.innerWidth, height = viewport?.height || view.innerHeight
    const w = Math.min(Math.max(b.width, minWidth), width - 16)
    const above = b.top - y - 12, below = y + height - b.bottom - 12
    // Set the final width while hidden. Only a short list near the bottom
    // needs a layout read to decide direction (rows are at least 30px).
    const canFlip = above > below && below < 248
    const measure = canFlip && below >= list.childElementCount * 30
    style('width', w + 'px')
    if (opening && measure) list.showPopover()
    const up = canFlip && (!measure || below < list.scrollHeight + 2)
    style('left', Math.max(x + 8, Math.min(b.left, x + width - w - 8)) + 'px')
    style('maxHeight', Math.max(0, Math.min(248, up ? above : below)) + 'px')
    style('top', (up ? b.top - 4 : b.bottom + 4) + 'px')
    style('transform', up ? 'translateY(-100%)' : '')
    if (opening && !measure) list.showPopover()
  }
  align(null, true)
  const resize = new view.ResizeObserver(() => align())
  resize.observe(control)
  resize.observe(list)
  const visible = new view.IntersectionObserver(([entry]) => { if (!entry.isIntersecting) close() })
  visible.observe(control)
  view.addEventListener('scroll', align, { capture: true, signal })
  view.addEventListener('resize', align, { signal })
  viewport?.addEventListener('scroll', align, { signal })
  viewport?.addEventListener('resize', align, { signal })
  return () => {
    events.abort(); resize.disconnect(); visible.disconnect()
    if (list.matches(':popover-open')) list.hidePopover()
  }
}

// A longer folder prefix often produces exactly the same ordered matches.
// Compare the renderer too: it carries selection, labels, markers and click.
const ChoiceRows = React.memo(({ items, render }) => items.map(render), (a, b) =>
  a.render === b.render && (a.items === b.items || (a.items.length === b.items.length && a.items.every((k, i) => k === b.items[i]))))

function Choice({ keys, t, value = '', onChange, folders = [], placeholder, label, leading, minWidth = 150, retainRows = false }) {
  const id = React.useId(), field = useRef(null), control = useRef(null), list = useRef(null)
  const [state, setMenu] = useState(null)
  const menu = state?.closed ? null : state
  const editable = !keys
  const query = menu?.filter && value.trim().toLowerCase()
  const search = query && editable ? folders : null
  const folded = React.useMemo(() => search?.map(path => path.toLowerCase()), [search])
  const items = React.useMemo(() => keys || (folded ? folders.filter((_, i) => folded[i].includes(query)) : ['', ...folders]),
    [keys, folders, folded, query])
  const open = !!menu && items.length > 0
  // The key wins over the cached position after a catalog update or reorder.
  const active = !open || menu.cursor == null ? -1 : items[menu.index] === menu.cursor ? menu.index : items.indexOf(menu.cursor)
  const selected = React.useMemo(() => open && editable && !items.includes(value) ? null : value, [open, editable, items, value])
  const pick = useViewEvent(choose)
  const text = React.useCallback(key => editable ? key || placeholder : t(key), [editable, placeholder, t, label])
  const render = React.useCallback((key, i) => h('div', { key, id: id + '-' + i, role: 'option',
    className: 'ss-choiceOption', 'aria-selected': key === selected, onClick: () => pick(key) }, leading?.(key),
    h('span', { dir: 'auto', className: leading ? 'ss-choiceCaption' : undefined }, text(key)),
    key === selected && h('span', { className: 'ss-choiceTick', 'aria-hidden': true }, '✓')), [id, selected, leading, text, pick])
  // Keep an already-opened large tag list on the same mounted surface only.
  // Never pre-render hidden choices or retain drafts from editable controls.
  const keep = retainRows && !editable && items.length >= 100
  const close = React.useCallback(() => setMenu(old => {
    if (!old || old.closed) return old
    return keep ? { closed: true } : null
  }), [keep])
  const disabled = () => control.current.matches(':disabled')
  function toggle() {
    if (disabled()) return
    control.current.focus({ preventScroll: true })
    if (open) close()
    else setMenu({ cursor: value })
  }
  function choose(key) {
    if (!open || disabled()) return
    close()
    control.current.focus({ preventScroll: true })
    if (key !== value) onChange(key)
  }
  useLayoutEffect(() => {
    if (!open) return
    const el = list.current
    const unmount = mountChoice(field.current, control.current, el, close, minWidth)
    // Reopening a retained list starts at the top before revealing selection,
    // just like mounting a fresh list. Arrow navigation does not reset scroll.
    if (keep) el.scrollTop = 0
    return unmount
  }, [open, minWidth, close, keep])
  useLayoutEffect(() => { if (menu && disabled()) close() })
  useLayoutEffect(() => {
    // Scroll only the list, not the surrounding dialog or composer.
    if (!open) return
    const el = list.current, item = el.children[active]
    if (!item) { el.scrollTop = 0; return }
    const top = item.offsetTop, height = item.offsetHeight, scroll = el.scrollTop, visible = el.clientHeight
    if (top < scroll || height >= visible) el.scrollTop = top
    else if (top + height > scroll + visible) el.scrollTop = top + height - visible
    // Only the old and new cursor need painting; don't reconcile every row.
    item.classList.add('ss-cursor')
    return () => item.classList.remove('ss-cursor')
  }, [open, active, query, menu?.cursor, keep])

  function keyDown(e) {
    e.stopPropagation()
    if (disabled() || e.nativeEvent.isComposing || e.keyCode === 229) return
    const key = e.key
    if (key === 'Tab') return close()
    if (key === 'Escape') {
      if (menu || e.repeat) { e.preventDefault(); close() }
    } else if (key === 'Enter' || (!editable && key === ' ')) {
      e.preventDefault()
      if (e.repeat) return
      if (active >= 0) choose(items[active])
      else if (editable) close() // Free text is already committed; never pick a match implicitly.
      else toggle()
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      e.preventDefault()
      if (!items.length) return toggle()
      const from = open ? active : items.indexOf(value)
      const next = key === 'ArrowDown' ? from + 1 : from <= 0 ? items.length - 1 : from - 1
      const index = next % items.length
      setMenu({ ...menu, cursor: items[index], index })
    } else if (!editable && (key === 'Home' || key === 'End')) {
      e.preventDefault()
      const index = key === 'Home' ? 0 : items.length - 1
      setMenu({ cursor: items[index], index })
    }
  }
  const popup = { 'aria-haspopup': 'listbox', 'aria-expanded': open, 'aria-controls': open ? id + '-list' : undefined }
  const combo = { ...popup, id, ref: control, role: 'combobox', 'aria-labelledby': id + '-label',
    'aria-activedescendant': active < 0 ? undefined : id + '-' + active }
  const arrow = icon(open ? 'up' : 'down', 14)
  const current = !editable && text(value)
  const caption = !editable && h('span', { dir: 'auto' }, current)
  const keepFocus = e => e.preventDefault()
  return h('div', { className: 'ss-field ss-choice', ref: field, onKeyDown: keyDown, onKeyUp: cancelEvent,
    onBlur(e) { if (!e.currentTarget.contains(e.relatedTarget)) close() } },
    h('label', { id: id + '-label', htmlFor: id }, label),
    editable ? h('div', { className: 'ss-choiceBox' },
      input({ ...combo, 'aria-autocomplete': 'list', value, placeholder, maxLength: 240,
        onClick() { if (!open) toggle() },
        onChange(e) { setMenu({ filter: true, cursor: null }); onChange(e.currentTarget.value) } }),
      h('button', { ...popup, type: 'button', tabIndex: -1, 'aria-label': label, onMouseDown: keepFocus, onClick: toggle }, arrow)) :
      h('button', { ...combo, className: 'ss-control ss-choiceButton', type: 'button', title: current, onClick: toggle },
        leading ? h('span', { className: 'ss-choiceCaption' }, leading(value), caption) : caption, arrow),
    (open || (keep && state?.closed)) && h('div', { ref: list, id: id + '-list', hidden: !open,
      className: 'ss-choiceList', role: 'listbox', tabIndex: -1, popover: 'manual',
      'aria-labelledby': id + '-label', onMouseDown: keepFocus }, h(ChoiceRows, { items, render })))
}
