// A watch can miss the locked interval between two unlocks. The Host catalog
// stamp is boot:generation:counter; a normal write changes only the counter.
export function feedBoundary(current, revision, data) {
  if (!current.unlocked || !data.unlocked) return false
  if (revision && revision.split(':', 1)[0] !== data.revision.split(':', 1)[0]) return true
  const epoch = stamp => typeof stamp === 'string' ? stamp.slice(0, stamp.lastIndexOf(':') + 1) : ''
  return epoch(current.catalogVersion) !== epoch(data.catalogVersion)
}

// A watch and an action may complete in either order. Only the subscription
// can establish a different Host boot; an action from a previous boot cannot.
export function feedStep(current, revision, data, source) {
  if (source === 'action' && current.error) return 'list'
  // Idle watches time out normally. Never skip an explicit list (it can
  // recover loadError), a change of access, or an unannounced input ack.
  if (source === 'watch' && revision && revision === data.revision && !current.error && !current.loading &&
      feedStatusFields.every(k => current[k] === data[k]) && !data.profiles &&
      current.terminals.length === (data.terminals?.length ?? 0) && current.terminals.every((e, i) => {
        const other = data.terminals[i]
        return e.terminalId === other.terminalId && e.generation === other.generation && e.inputSeq === other.inputSeq
      })) return 'skip'
  if (revision && revision !== data.revision) {
    const [boot, seq] = revision.split(':')
    const [nextBoot, nextSeq] = data.revision.split(':')
    if (boot === nextBoot) {
      if (Number(nextSeq) < Number(seq)) return 'skip'
    } else if (source === 'action' || (data.unlocked && !data.profiles)) return 'list'
  }
  if (source !== 'list' && data.unlocked && !data.profiles &&
      (!current.unlocked || data.catalogVersion !== current.catalogVersion || data.publicVersion !== current.publicVersion)) return 'list'
  return 'accept'
}

// Bounded public JSON from status/list, not action arguments or event text.
// A pin, lastUsed or key usage count can change without changing a row's id
// and revision. Compare the whole collection only when the Host supplied it.
function sameFeedData(a, b) {
  if (a === b) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameFeedData(item, b[i]))
  if (Array.isArray(b)) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && sameFeedData(a[k], b[k]))
}

const feedStatusFields = ['version', 'uiProtocol', 'configured', 'unlocked', 'protection', 'catalogVersion', 'publicVersion',
  'loadError', 'elsewhere', 'legacy', 'canResume', 'connected', 'migrationWarning', 'cleanupWarning']

// Project status only. Action feedback stays in the RPC result, the global
// revision is a transport cursor, and Activity follows its own events cursor.
export function feedStatus(current, data, defaultTimeout) {
  const next = { loading: false, error: '' }
  for (const field of feedStatusFields) next[field] = data[field]
  const partial = data.unlocked && !data.profiles && current.unlocked && data.catalogVersion === current.catalogVersion
  next.timeoutSec = partial ? current.timeoutSec : data.unlocked ? data.timeoutSec ?? defaultTimeout : defaultTimeout
  next.autoReconnect = partial ? current.autoReconnect : !data.unlocked || data.autoReconnect !== false
  for (const field of ['profiles', 'folders', 'keys']) {
    const rows = partial ? current[field] : (data.unlocked && data[field]) || []
    next[field] = sameFeedData(current[field], rows) ? current[field] : rows
  }
  const terminals = data.unlocked ? (data.terminals || []).map(({ lastEvent, ...entry }) => entry) : []
  next.terminals = sameFeedData(current.terminals, terminals) ? current.terminals : terminals
  return Object.keys(next).every(k => next[k] === current[k]) ? null : next
}

// Manager and Shortcut use connection indicators and exact profile bindings.
// Layout, PTY input, port and interruption details belong to the sidebar only.
export function feedLibrary(previous, state) {
  const { board, views, renderer, closed, terminals, ...next } = state
  next.terminals = terminals.map(({ terminalId, name, target, number, state, busy, focused, generation, profileId, profileRevision, keyType }) =>
    ({ terminalId, name, target, number, state, busy, focused, generation, profileId, profileRevision, ...(keyType && { keyType }) }))
  if (sameFeedData(previous?.terminals, next.terminals)) next.terminals = previous.terminals
  return previous && Object.keys(next).every(k => previous[k] === next[k]) ? previous : next
}
