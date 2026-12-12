Object.assign(words, {
  tgAdd: ['添加标签', 'Add tag'], tgReuse: ['已有标签', 'Use existing'],
  tgName: ['标签名称', 'Tag name'], tgRemove: ['移除标签', 'Remove tag'],
  tgEmpty: ['请输入标签名称，或移除此行。', 'Enter a tag name or remove this row.'],
  tgLong: ['标签名称最多 24 个字符（部分表情计 2 个）。', 'Use up to 24 characters. Some emoji count as two.'],
  tgUnsafe: ['标签名称不能包含控制符或换行。', 'Remove control characters and line breaks.'],
  tgDuplicate: ['此标签名称已使用，不区分大小写。', 'This tag name is already in use. Case is ignored.'],
  tgColor: ['颜色', 'Color'], tgCustom: ['自选色', 'Custom'],
  tgBlue: ['蓝色', 'Blue'], tgCyan: ['青色', 'Cyan'], tgTeal: ['青绿', 'Teal'], tgGreen: ['绿色', 'Green'],
  tgAmber: ['琥珀色', 'Amber'], tgOrange: ['橙色', 'Orange'], tgRed: ['红色', 'Red'],
  tgPink: ['粉色', 'Pink'], tgPurple: ['紫色', 'Purple'], tgGray: ['灰色', 'Gray'],
})

// These are tag data, never text or surface colors.
const ssTagPresets = [
  ['tgBlue', '#3b82f6'], ['tgCyan', '#06b6d4'], ['tgTeal', '#0d9488'], ['tgGreen', '#65a30d'],
  ['tgAmber', '#eab308'], ['tgOrange', '#f97316'], ['tgRed', '#ef4444'], ['tgPink', '#ec4899'],
  ['tgPurple', '#a855f7'], ['tgGray', '#64748b'],
]
const ssTagLimit = TAG_LIMIT
// Match profileTags on the Host, including normalization before the UTF-16 length check.
const ssTagPattern = /^(?=.*\S)[^\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+$/u
const ssTagName = name => name.trim().normalize('NFC')
const ssTagKey = name => ssTagName(name).toLowerCase()
function ssTagError(tags, index) {
  const { name, color } = tags[index]
  const value = ssTagName(name)
  if (!value) return 'tgEmpty'
  if (!ssTagPattern.test(name)) return 'tgUnsafe'
  if (value.length > 24) return 'tgLong'
  if (tags.some((other, i) => i !== index && ssTagKey(other.name) === value.toLowerCase())) return 'tgDuplicate'
  if (index >= ssTagLimit || !/^#[0-9a-f]{6}$/i.test(color)) return 'badTags'
  return ''
}

function ssKnownTags(profiles) {
  const known = new Map()
  for (const profile of profiles) for (const { name, color } of profile.tags || []) {
    const key = ssTagKey(name)
    if (!known.has(key)) known.set(key, { name: ssTagName(name), color })
  }
  return new Map([...known].sort(([a], [b]) => a.localeCompare(b)))
}

const ssTagDot = color => h('span', { className: 'ss-tagDot', 'aria-hidden': true, style: { backgroundColor: color } })

function TagBadges({ t, tags, compact }) {
  if (!tags?.length) return null
  const label = `${t('tags')} · ${tags.map(tag => tag.name).join(' · ')}`
  const shown = tags.slice(0, 2)
  return h('span', { className: 'ss-tagBadges', 'data-compact': !!compact, title: label, role: 'img', 'aria-label': label },
    shown.map(({ name, color }) => h('span', { key: name, className: 'ss-tagBadge' }, ssTagDot(color),
      !compact && h('span', { dir: 'auto' }, name))),
    tags.length > shown.length && h('span', { className: 'ss-tagMore' }, `+${tags.length - shown.length}`))
}

function TagEditor({ t, tags = [], onChange, profiles = [] }) {
  const id = React.useId(), names = useRef([]), addButton = useRef(null), nextFocus = useRef(null)
  const [palette, setPalette] = useState(null)
  const known = React.useMemo(() => ssKnownTags(profiles), [profiles])
  const used = new Set(tags.map(tag => ssTagKey(tag.name)))
  const choices = [...known.keys()].filter(key => !used.has(key))
  const full = tags.length >= ssTagLimit

  useLayoutEffect(() => {
    if (nextFocus.current === null) return
    const target = names.current[nextFocus.current] || addButton.current
    nextFocus.current = null
    target?.focus()
  }, [tags])

  function add(existing) {
    if (full) return
    nextFocus.current = tags.length
    setPalette(existing ? null : tags.length)
    const preset = ssTagPresets.find(([, color]) => !tags.some(tag => tag.color === color))
      ?? ssTagPresets[tags.length % ssTagPresets.length]
    onChange([...tags, existing ? { ...existing } : { name: '', color: preset[1] }])
  }
  function remove(index) {
    nextFocus.current = Math.min(index, tags.length - 2)
    setPalette(null)
    onChange(tags.filter((_, i) => i !== index))
  }

  function editRow(tag, i) {
    const { name, color } = tag, key = `${id}-${i}`, open = palette === i
    const update = patch => onChange(tags.map((item, j) => i === j ? { ...item, ...patch } : item))
    const problem = ssTagError(tags, i), error = problem && t(problem)
    const label = ssTagName(name) || `${i + 1}`
    const hue = t(ssTagPresets.find(([, hex]) => hex === color)?.[0] || 'tgCustom')
    const toggleLabel = `${t('tgColor')} · ${label} · ${hue} ${color}`
    return h('div', { className: 'ss-tagRow', key,
      onKeyDown(e) {
        if (e.nativeEvent.isComposing || e.keyCode === 229) return
        if (open && e.key === 'Escape') {
          e.preventDefault(); e.stopPropagation(); setPalette(null)
          e.currentTarget.querySelector('.ss-tagToggle').focus()
        }
      } },
      // Validate the trimmed NFC value, not the raw input: maxlength would silently cut pasted names.
      input({ value: name, required: true, pattern: ssTagPattern.source, dir: 'auto', placeholder: t('tgName'),
        'aria-label': `${t('tgName')} ${i + 1}`, 'aria-invalid': !!error, 'aria-describedby': error ? key + '-error' : undefined,
        ref(el) { names.current[i] = el; el?.setCustomValidity(error) },
        onChange: e => update({ name: e.currentTarget.value }),
        onBlur() { if (ssTagPattern.test(name) && name !== ssTagName(name)) update({ name: ssTagName(name) }) },
        onKeyDown(e) {
          if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.keyCode === 229) return
          e.preventDefault()
          if (!e.repeat && e.currentTarget.reportValidity()) e.currentTarget.nextElementSibling.focus()
        } }),
      h('button', { type: 'button', className: 'ss-btn ss-tagToggle', title: toggleLabel, 'aria-label': toggleLabel,
        'aria-expanded': open, 'aria-controls': open ? key + '-palette' : undefined, onClick: () => setPalette(open ? null : i) },
        ssTagDot(color), t('tgColor'), icon(open ? 'up' : 'down', 13)),
      open && h('div', { className: 'ss-tagPalette', id: key + '-palette' },
        h('div', { className: 'ss-tagPresets', role: 'radiogroup', 'aria-label': `${t('tgColor')} · ${label}` },
          ssTagPresets.map(([word, hex]) => h('label', { key: hex, title: `${t(word)} · ${hex}` },
            h('input', { type: 'radio', name: key + '-color', 'aria-label': t(word), value: hex, checked: color === hex,
              onChange: () => update({ color: hex }), onKeyDown(e) { if (e.key === 'Enter') { e.preventDefault(); update({ color: hex }) } } }),
            ssTagDot(hex)))),
        h('label', { className: 'ss-tagCustom', title: `${t('tgCustom')} · ${color}` },
          h('input', { type: 'color', value: color, 'aria-label': `${t('tgCustom')} · ${label}`,
            onKeyDown(e) {
              if (e.key !== 'Enter') return
              e.preventDefault()
              if (!e.repeat) e.currentTarget.click()
            },
            onChange: e => update({ color: e.currentTarget.value }) }), t('tgCustom'), code(color))),
      ib('bin', `${t('tgRemove')} · ${label}`, () => remove(i)),
      error && h('small', { role: 'status', className: 'ss-tagError', id: key + '-error' }, error))
  }

  return h('div', { className: 'ss-tagEditor', role: 'group', 'aria-label': t('tags') },
    h('div', { className: 'ss-tagHead' }, h('span', null, t('tags'), h('small', null, `${tags.length} / ${ssTagLimit}`)),
      !full && choices.length > 0 && h('div', { className: 'ss-tagReuse' },
        h(Choice, { label: t('tgReuse'), keys: choices, value: '', onChange: key => add(known.get(key)),
          t: key => key ? h(Fragment, null, ssTagDot(known.get(key).color), ' ', known.get(key).name) : t('tgReuse') })),
      h('button', { ref: addButton, type: 'button', className: 'ss-btn ss-small ss-accent', disabled: full,
        onClick: () => add() }, withIcon('plus', t('tgAdd'), 14))),
    tags.map(editRow))
}
