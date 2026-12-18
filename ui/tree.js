// Pure view model. A folder's count includes descendants, not just direct
// children. Map keys are exact paths; similar prefixes and names are distinct.
const compareFolderNames = new Intl.Collator(undefined, { numeric: true }).compare
const profileGraphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

// Limit only the visible label, never the searchable name or tooltip.
export function profileListName(name) {
  if (name.length <= 60) return name
  let count = 0
  for (const { index } of profileGraphemes.segment(name)) {
    if (count++ === 60) return name.slice(0, index) + '…'
  }
  return name
}

export function libraryTree(profiles, folders, section, query, tag = '') {
  const q = query.trim().normalize('NFC').toLowerCase()
  const requested = tag.trim().normalize('NFC').toLowerCase()
  const matches = value => value.toLowerCase().includes(q)
  const items = profiles.filter(p => {
    if (requested && !p.tags?.some(item => item.name.toLowerCase() === requested)) return false
    if (section === 'recent' && !p.lastUsed) return false
    if (section === 'ungrouped' && p.folder) return false
    if (!q) return true
    const host = p.host.includes(':') ? `[${p.host}]` : p.host
    return matches(`${p.name} ${p.folder} ${p.username}@${host}:${p.port} ${p.keyName || ''} ${p.keyType || ''}`) || p.tags?.some(item => matches(item.name))
  })
  const root = { path: '', items: [], folders: [], count: 0 }
  // Recent is a chronological list; all other grouped results keep context.
  if (section === 'recent') {
    root.items = items.sort((a, b) => b.lastUsed - a.lastUsed)
    root.count = items.length
    return root
  }
  const nodes = new Map([['', root]])
  const branch = path => {
    if (nodes.has(path)) return nodes.get(path)
    const i = path.lastIndexOf('/')
    const parent = branch(i < 0 ? '' : path.slice(0, i))
    const child = { path, name: path.slice(i + 1), items: [], folders: [], count: 0 }
    nodes.set(path, child)
    parent.folders.push(child)
    return child
  }
  if (section === 'all' && !tag) for (const path of folders) if (!q || matches(path)) branch(path)
  for (const p of items) branch(p.folder).items.push(p)
  function count(node) {
    if (node.folders.length > 1) node.folders.sort((a, b) => compareFolderNames(a.name, b.name))
    node.count = node.items.length + node.folders.reduce((sum, child) => sum + count(child), 0)
    return node.count
  }
  count(root)
  return root
}

export function profileCopyName(profiles, source, folder, suffix) {
  const names = new Set(profiles.filter(p => p.folder === folder).map(p => p.name))
  for (let i = 1; ; i++) {
    const tail = ` (${suffix}${i > 1 ? ' ' + i : ''})`
    const base = source.name.slice(0, 64 - tail.length).replace(/[\uD800-\uDBFF]$/, '').trimEnd()
    if (!names.has(base + tail)) return base + tail
  }
}

// Only a live reference from this manager may be used as a source. No
// clipboard content, browser drag payload or external text is deserialized.
export function referencedProfile(profiles, ref) {
  return ref && profiles.find(p => p.id === ref.id && p.revision === ref.revision)
}

// Derive intent from presence, never the password itself. Leaving an existing
// password blank is not consent to remove it or send it to a changed target.
export function profilePasswordMode(saved, changed, clear, populated) {
  if (clear) return 'clear'
  if (populated) return 'replace'
  if (!saved) return 'clear'
  return changed ? 'choose' : 'keep'
}

// Preserve the initial policy of manual/imported rules if an edit is undone.
// The origin is a local draft only. checkedRule projects just the wire fields.
export function editedForward(original, next) {
  const manual = original.manualOrigin || (!original.auto && original)
  if (!manual) return { ...next, auto: true }
  const changed = Number(next.localPort) !== Number(manual.localPort) ||
    Number(next.remotePort) !== Number(manual.remotePort) || next.remoteHost !== manual.remoteHost
  return { ...next, auto: changed, manualOrigin: manual }
}

export function duplicateForwardPorts(rules) {
  const seen = new Set(), repeated = new Set()
  for (const rule of rules) {
    const value = Number(rule.localPort)
    if (!value) continue
    if (seen.has(value)) repeated.add(value)
    seen.add(value)
  }
  return repeated
}

export function parseProxyAddress(text) {
  const parts = /^(https?|socks[45]):\/\/(\[[0-9a-f:.]+\]|[a-z0-9.-]+):(\d{1,5})\/?$/i.exec(text.trim())
  if (!parts || !+parts[3] || +parts[3] > 65535) return null
  const type = parts[1].toLowerCase(), port = Number(parts[3])
  let host = parts[2].toLowerCase()
  if (host.startsWith('[')) {
    try { host = new URL(`http://${host}`).hostname.slice(1, -1) } catch { return null }
  } else if (host.length > 253 || !host.replace(/\.$/, '').split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return null
  return { type, host, port }
}
