// Pure view model. A folder's count includes descendants, not just direct
// children. Map keys are exact paths; similar prefixes and names are distinct.
export function libraryTree(profiles, folders, section, query, tag = '') {
  const q = query.trim().normalize('NFC').toLowerCase()
  const requested = tag.trim().normalize('NFC').toLowerCase()
  const matches = value => value.toLowerCase().includes(q)
  const items = profiles.filter(p => {
    if (requested && !p.tags?.some(item => item.name.toLowerCase() === requested)) return false
    if (section === 'recent' && !p.lastUsed) return false
    if (section === 'ungrouped' && p.folder) return false
    const host = p.host.includes(':') ? `[${p.host}]` : p.host
    return !q || matches(`${p.name} ${p.folder} ${p.username}@${host}:${p.port}`) || p.tags?.some(item => matches(item.name))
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
    node.folders.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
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
