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

  function align(e) {
    if (e?.target === list) return
    const b = control.getBoundingClientRect()
    const x = viewport?.offsetLeft || 0, y = viewport?.offsetTop || 0
    const width = viewport?.width || view.innerWidth, height = viewport?.height || view.innerHeight
    const w = Math.min(Math.max(b.width, minWidth), width - 16)
    list.style.width = w + 'px'
    list.style.left = Math.max(x + 8, Math.min(b.left, x + width - w - 8)) + 'px'
    const above = b.top - y - 12, below = y + height - b.bottom - 12
    const up = below < Math.min(248, list.scrollHeight + 2) && above > below
    list.style.maxHeight = Math.max(0, Math.min(248, up ? above : below)) + 'px'
    list.style.top = (up ? b.top - 4 : b.bottom + 4) + 'px'
    list.style.transform = up ? 'translateY(-100%)' : ''
  }
  list.showPopover()
  align()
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

function Choice({ keys, t, value = '', onChange, folders = [], placeholder, label, leading, minWidth = 150 }) {
  const id = React.useId(), field = useRef(null), control = useRef(null), list = useRef(null)
  const [menu, setMenu] = useState(null)
  const editable = !keys
  const text = key => editable ? key || placeholder : t(key)
  const content = key => leading ? h('span', { className: 'ss-choiceCaption' }, leading(key),
    h('span', { dir: 'auto' }, text(key))) : h('span', { dir: 'auto' }, text(key))
  const query = menu?.filter && value.trim().toLowerCase()
  const items = keys || (query ? folders.filter(path => path.toLowerCase().includes(query)) : ['', ...folders])
  const open = !!menu && items.length > 0
  const active = open ? items.indexOf(menu.cursor) : -1
  const close = () => setMenu(null)
  const disabled = () => control.current.matches(':disabled')
  function toggle() {
    if (disabled()) return
    control.current.focus({ preventScroll: true })
    setMenu(open ? null : { cursor: value })
  }
  function choose(key) {
    if (disabled()) return
    close()
    control.current.focus({ preventScroll: true })
    if (key !== value) onChange(key)
  }
  useLayoutEffect(() => {
    if (open) return mountChoice(field.current, control.current, list.current, close, minWidth)
  }, [open, minWidth])
  useLayoutEffect(() => { if (menu && disabled()) close() })
  useLayoutEffect(() => {
    // Scroll only the list, not the surrounding dialog or composer.
    if (!open) return
    const el = list.current, item = el.children[active]
    if (!item) { el.scrollTop = 0; return }
    const top = item.offsetTop, bottom = top + item.offsetHeight
    if (top < el.scrollTop || item.offsetHeight >= el.clientHeight) el.scrollTop = top
    else if (bottom > el.scrollTop + el.clientHeight) el.scrollTop = bottom - el.clientHeight
  }, [open, active, query])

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
      setMenu({ ...menu, cursor: items[next % items.length] })
    } else if (!editable && (key === 'Home' || key === 'End')) {
      e.preventDefault()
      setMenu({ cursor: items[key === 'Home' ? 0 : items.length - 1] })
    }
  }
  const popup = { 'aria-haspopup': 'listbox', 'aria-expanded': open, 'aria-controls': open ? id + '-list' : undefined }
  const combo = { ...popup, id, ref: control, role: 'combobox', 'aria-labelledby': id + '-label',
    'aria-activedescendant': active < 0 ? undefined : id + '-' + active }
  const arrow = icon(open ? 'up' : 'down', 14)
  const keepFocus = e => e.preventDefault()
  return h('div', { className: 'ss-field ss-choice', ref: field, onKeyDown: keyDown, onKeyUp: cancelEvent,
    onBlur(e) { if (!e.currentTarget.contains(e.relatedTarget)) close() } },
    h('label', { id: id + '-label', htmlFor: id }, label),
    editable ? h('div', { className: 'ss-choiceBox' },
      input({ ...combo, 'aria-autocomplete': 'list', value, placeholder, maxLength: 240,
        onClick() { if (!open) toggle() },
        onChange(e) { setMenu({ filter: true, cursor: null }); onChange(e.currentTarget.value) } }),
      h('button', { ...popup, type: 'button', tabIndex: -1, 'aria-label': label, onMouseDown: keepFocus, onClick: toggle }, arrow)) :
      h('button', { ...combo, className: 'ss-control ss-choiceButton', type: 'button', title: text(value), onClick: toggle },
        content(value), arrow),
    open && h('div', { ref: list, id: id + '-list', className: 'ss-choiceList', role: 'listbox', tabIndex: -1, popover: 'manual',
      'aria-labelledby': id + '-label', onMouseDown: keepFocus },
      items.map((key, i) => h('div', { key, id: id + '-' + i, role: 'option', 'aria-selected': key === value,
        className: i === active ? 'ss-choiceOption ss-cursor' : 'ss-choiceOption', onClick: () => choose(key) },
        content(key), key === value && h('span', { 'aria-hidden': true }, '✓')))))
}
