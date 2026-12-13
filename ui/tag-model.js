// Tag names are local to a profile. Use the same case-insensitive identity
// for suggestions and filtering, without rewriting another profile's color.
export const ssTagPresets = [
  ['tgBlue', '#3b82f6'], ['tgCyan', '#06b6d4'], ['tgTeal', '#0d9488'], ['tgGreen', '#65a30d'],
  ['tgAmber', '#eab308'], ['tgOrange', '#f97316'], ['tgRed', '#ef4444'], ['tgPink', '#ec4899'],
  ['tgPurple', '#a855f7'], ['tgGray', '#64748b'],
]
export const ssTagName = name => name.trim().normalize('NFC')
export const ssTagKey = name => ssTagName(name).toLowerCase()

export function ssTagError(tags, index) {
  const { name, color } = tags[index]
  const value = ssTagName(name)
  if (!value) return 'tgEmpty'
  if (/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(name)) return 'tgUnsafe'
  if (value.length > 24) return 'tgLong'
  if (tags.some((other, i) => i !== index && ssTagKey(other.name) === value.toLowerCase())) return 'tgDuplicate'
  if (!/^#[0-9a-f]{6}$/i.test(color)) return 'badTags'
  return ''
}

export function ssNextColor(tags) {
  const free = ssTagPresets.find(([, color]) => !tags.some(tag => tag.color === color))
  return (free ?? ssTagPresets[tags.length % ssTagPresets.length])[1]
}

export function ssEditedTags(tags, { index, name, color }) {
  const next = tags.slice()
  next[index] = { name: ssTagName(name), color }
  return next
}

// A finished name can be saved directly. Never guess what a partial search
// means: it might refer to one of several existing labels.
export function ssSaveCandidate(tags, query, options, selected) {
  const name = ssTagName(query)
  if (!name || selected) return tags
  const key = name.toLowerCase()
  const match = options.find(tag => tag.key === key)
  if (match) return [...tags, { name: match.name, color: match.color }]
  if (options.length) return null
  return [...tags, { name, color: ssNextColor(tags) }]
}

// Keep arrow selection distinct from the implicit first search match. Repeated
// Enter may never add a second item after the first one clears the search.
export function ssTagCursor(count, cursor, query, selected) {
  if (cursor >= 0 && cursor < count) return cursor
  return query && !selected && count ? 0 : -1
}

export function ssTagStep(count, active, direction) {
  if (!count) return -1
  if (direction === 'ArrowDown') return (active + 1) % count
  return active <= 0 ? count - 1 : active - 1
}

// Pin one edge while filtering, independent of how many results match.
// Prefer the space above the trigger, away from the sticky Save buttons.
export function ssTagPlacement(anchor, { width, height, offsetLeft = 0, offsetTop = 0 }) {
  const left = offsetLeft + 8, top = offsetTop + 8, bottom = offsetTop + height - 8
  const w = Math.min(350, width - 16)
  const above = anchor.top - 6 - top, below = bottom - anchor.bottom - 6
  const up = above >= 200 || above > below
  const room = Math.min(bottom - top, Math.max(120, up ? above : below))
  return {
    width: w + 'px', maxHeight: room + 'px',
    left: Math.max(left, Math.min(anchor.left, offsetLeft + width - 8 - w)) + 'px',
    top: (up ? top + room : bottom - room) + 'px', transform: up ? 'translateY(-100%)' : '',
  }
}

// Passing options to localeCompare constructs a new collator per comparison.
const compareTagNames = new Intl.Collator(undefined, { numeric: true }).compare

export function ssKnownTags(profiles) {
  const known = new Map()
  for (const profile of profiles) for (const { name, color } of profile.tags || []) {
    const normalized = ssTagName(name), key = normalized.toLowerCase()
    const tag = known.get(key) || { key, name: normalized, colors: new Map(), count: 0, recent: 0 }
    tag.colors.set(color, (tag.colors.get(color) || 0) + 1)
    tag.count++
    tag.recent = Math.max(tag.recent, profile.lastUsed || 0)
    known.set(key, tag)
  }
  const sorted = [...known.values()].sort((a, b) => b.count - a.count || b.recent - a.recent ||
    compareTagNames(a.name, b.name))
  return new Map(sorted.map(tag => {
    const colors = [...tag.colors.keys()].sort((a, b) => tag.colors.get(b) - tag.colors.get(a))
    return [tag.key, { name: tag.name, color: colors[0], colors, count: tag.count }]
  }))
}

// The manager and its editors share a read-only index of one immutable public
// profile snapshot. New snapshots never borrow an old catalog by profile ID.
const tagCatalogs = new WeakMap()
export function tagCatalog(profiles) {
  if (!tagCatalogs.has(profiles)) tagCatalogs.set(profiles, ssKnownTags(profiles))
  return tagCatalogs.get(profiles)
}

export function ssTagOptions(known, tags, query, preview = false) {
  const used = new Set(tags.map(tag => ssTagKey(tag.name)))
  const q = ssTagKey(query)
  const options = [], prefixes = [], partial = []
  for (const [key, item] of known) {
    if (used.has(key)) continue
    const at = q ? key.indexOf(q) : 0
    if (at === -1) continue
    const group = !q || key === q ? options : at === 0 ? prefixes : partial
    group.push({ key, name: item.name, color: item.color })
    if (!q && preview && options.length === 10) break
  }
  // Preserve frequency/recency within each group, without sorting on every input.
  if (q) options.push(...prefixes, ...partial)
  let count = options.length
  if (!q && preview) {
    count = known.size
    for (const key of used) if (known.has(key)) count--
  }
  return { options, count, canCreate: !!q && !known.has(q) && !used.has(q), selected: used.has(q) }
}
