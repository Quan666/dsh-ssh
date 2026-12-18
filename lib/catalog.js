import { randomUUID } from 'node:crypto'
import { check, credentials, fields, fingerprint, pinKey, profile, timeoutSeconds, uuid } from './validation.js'
import { DEFAULT_TIMEOUT_SEC } from './protocol.js'
import { networkOptions, networkView } from './network.js'
import { addKey, byCatalogName, defaultKeyName, findKey, keyViews, loginSecret, markKeyPublic, migrateKey, setLocalPassphrase, storedKey, validateKeys } from './keys.js'

// Paths describe a logical tree only. Never resolve them on a filesystem.
export function folderPath(path) {
  if (path === '') return ''
  check(typeof path === 'string' && path.length <= 240, 'badFolder')
  const parts = path.split('/').map(s => s.trim())
  check(parts.length <= 6 && parts.every(s => s && s.length <= 48 && s !== '.' && s !== '..' &&
    !/[\\\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(s)), 'badFolder')
  return parts.join('/')
}

function folders(paths) {
  const all = new Set()
  for (const path of paths) {
    if (path === '') continue
    const parts = folderPath(path).split('/')
    for (let i = 0; i < parts.length; i++) all.add(parts.slice(0, i + 1).join('/'))
    check(all.size <= 400, 'full')
  }
  return [...all].sort((a, b) => a.localeCompare(b))
}

function draft(input, stored = false) {
  check(input && typeof input === 'object')
  const { folder = '', ...raw } = input
  return { ...profile(raw, stored), folder: folderPath(folder) }
}

// Rebuild from the allowed schema after every decryption, including imported
// backups. A malformed item invalidates the entire operation before any write.
export function validateCatalog(data) {
  const shared = data?.version === 4
  fields(data, ['version', 'profiles', 'folders', 'pins', 'timeoutSec', ...(shared ? ['keys', 'autoReconnect'] : [])])
  check([2, 3, 4].includes(data.version) && Array.isArray(data.profiles) && data.profiles.length <= 200 &&
    Array.isArray(data.folders) && data.folders.length <= 400, 'vaultFormat')
  const keys = shared ? validateKeys(data.keys) : []
  const keyIds = new Set(keys.map(key => key.id))
  const seen = new Set()
  const profiles = data.profiles.map(record => {
    const { secret, keyId, network, lastUsed = 0, ...raw } = record
    const p = draft(raw, true)
    check(!seen.has(p.id) && Number.isSafeInteger(lastUsed) && lastUsed >= 0 && lastUsed <= 8640000000000000, 'vaultFormat')
    seen.add(p.id)
    const item = { ...p, lastUsed }
    if (network !== undefined) item.network = networkOptions(network)
    if (keyId !== undefined) {
      check(shared && p.auth === 'key' && secret === undefined && keyIds.has(uuid(keyId)), 'vaultFormat')
      item.keyId = keyId
    } else if (secret !== undefined) {
      if (p.auth === 'password') item.secret = credentials('password', secret)
      else {
        check(!shared, 'vaultFormat')
        item.keyId = migrateKey(keys, p, secret)
      }
    }
    return item
  })
  const pins = {}
  check(data.pins && typeof data.pins === 'object' && !Array.isArray(data.pins) && Object.keys(data.pins).length <= 4096, 'vaultFormat')
  for (const [key, pin] of Object.entries(data.pins)) {
    check(/^[0-9a-f]{64}$/.test(key), 'vaultFormat')
    pins[key] = fingerprint(pin)
  }
  const timeoutSec = timeoutSeconds(data.timeoutSec === undefined ? DEFAULT_TIMEOUT_SEC : data.timeoutSec)
  const { autoReconnect = true } = data
  check(typeof autoReconnect === 'boolean', 'vaultFormat')
  return { version: 4, keys, profiles, folders: folders([...data.folders, ...profiles.map(p => p.folder)]), pins, timeoutSec, autoReconnect }
}

export function legacyCatalog(domain) {
  const profiles = Array.from(domain.table('profiles').entries(), ([id, p]) => {
    check(p.id === id, 'vaultFormat')
    return p
  })
  return validateCatalog({ version: 2, profiles, folders: [], pins: Object.fromEntries(domain.table('pins').entries()) })
}

// Only clean up v1 rows after an encrypted commit, and only if the exact rows
// are present in that commit. A partial cleanup can be retried on next unlock.
export async function removeMigrated(domain, catalog) {
  const old = domain.table('profiles')
  const pins = domain.table('pins')
  const ids = catalog.profiles.filter(p => old.get(p.id)?.revision === p.revision).map(p => p.id)
  const keys = Object.keys(catalog.pins).filter(k => pins.get(k) === catalog.pins[k])
  if (ids.length) await old.deleteMany(ids)
  if (keys.length) await pins.deleteMany(keys)
  return old.size + pins.size
}

export function findProfile(data, ref) {
  const id = uuid(ref.id)
  const p = data.profiles.find(p => p.id === id)
  check(p && p.revision === uuid(ref.revision), 'stale')
  return p
}

export function publicProfile(p) {
  // Positive projection: adding secret fields cannot expand the wire schema.
  const { id, revision, name, host, port, username, auth, tags, folder } = p
  return { id, revision, name, host, port, username, auth, tags, folder }
}

export function catalogView(data, publicKeys) {
  // Only the authenticated local UI gets these names and opaque references.
  // The agent and all live transport snapshots still use publicProfile().
  const keys = keyViews(data, publicKeys), byId = new Map(keys.map(k => [k.id, k]))
  const profiles = data.profiles.map(p => {
    const key = byId.get(p.keyId)
    return { ...publicProfile(p), pin: data.pins[pinKey(p)] ?? null, lastUsed: p.lastUsed,
      saved: !!(p.secret || key), hasPassphrase: !!key?.hasPassphrase,
      ...(key && { keyId: key.id, keyName: key.name, keyRevision: key.revision, keyType: key.keyType,
        publicPreview: key.publicPreview, needsPassphrase: key.encrypted && !key.hasPassphrase }),
      ...(p.network ? { network: networkView(p.network) } : {}),
    }
  }).sort(byCatalogName)
  return { timeoutSec: data.timeoutSec, autoReconnect: data.autoReconnect, folders: data.folders, keys, profiles }
}

export function sameLogin(a, b) {
  return a.host === b.host && a.port === b.port && a.username === b.username && a.auth === b.auth
}

export function saveProfile(data, input, { mode = 'keep', secret, network, keyRef, keyName, verifiedPublic } = {}) {
  const p = draft(input)
  const old = p.id && findProfile(data, p)
  if (old && input.tags === undefined) p.tags = old.tags
  if (old && input.folder === undefined) p.folder = old.folder
  if (network !== undefined || old?.network) p.network = networkOptions(network, old?.network)
  const unchanged = old && sameLogin(old, p)
  check(['keep', 'replace', 'clear', 'passphrase', 'useKey'].includes(mode))
  check(mode === 'replace' || mode === 'passphrase' || secret === undefined)
  check(mode === 'useKey' || keyRef === undefined)
  check(keyName === undefined || (mode === 'replace' && p.auth === 'key'))
  // New endpoints require a deliberate, revision-bound choice, not implicit
  // retention. Passwords never enter the shared library.
  if (mode === 'keep' && (old?.secret || old?.keyId)) {
    check(unchanged, 'credentialBound')
    if (old.keyId) p.keyId = old.keyId
    else p.secret = old.secret
  } else if (mode === 'useKey') {
    check(p.auth === 'key', 'credentialBound')
    p.keyId = findKey(data, keyRef).id
  } else if (mode === 'replace') {
    if (p.auth === 'key') p.keyId = addKey(data.keys, keyName ?? defaultKeyName(p), storedKey(secret)).key.id
    else p.secret = credentials('password', secret)
  } else if (mode === 'passphrase') {
    check(unchanged && old.keyId && p.auth === 'key', 'credentialBound')
    fields(secret, ['passphrase'])
    check(typeof secret.passphrase === 'string')
    const { privateKey } = loginSecret(data, old)
    p.keyId = setLocalPassphrase(data, old, storedKey({ privateKey, passphrase: secret.passphrase }))
  }
  markKeyPublic(data, p.keyId, verifiedPublic)
  p.lastUsed = unchanged ? old.lastUsed : 0
  p.revision = randomUUID()
  if (old) data.profiles[data.profiles.indexOf(old)] = p
  else {
    check(data.profiles.length < 200, 'full')
    p.id = randomUUID()
    data.profiles.push(p)
  }
  data.folders = folders([...data.folders, p.folder])
  return publicProfile(p)
}

// A copied or imported profile cannot open listeners automatically.
function copiedNetwork({ proxy, forwards }) {
  return { proxy: { ...proxy }, forwards: forwards.map(rule => ({ ...rule, auto: false })) }
}

// A clipboard reference never carries credentials. Even an explicit local
// copy of a login cannot override its endpoint, identity or proxy destination.
export function copyProfile(data, source, folder, name, includeCredentials) {
  check(typeof includeCredentials === 'boolean')
  const { host, port, username, auth, tags, network } = source
  const options = {}
  if (network) {
    options.network = copiedNetwork(network)
    if (!includeCredentials) {
      delete options.network.proxy.username
      delete options.network.proxy.password
    }
  }
  if (includeCredentials && source.secret) {
    options.mode = 'replace'
    options.secret = source.secret
  } else if (includeCredentials && source.keyId) {
    const { id, revision } = data.keys.find(k => k.id === source.keyId)
    options.mode = 'useKey'
    options.keyRef = { id, revision }
  }
  return saveProfile(data, { name, folder, host, port, username, auth, tags }, options)
}

export function changeFolder(data, from, to) {
  const path = folderPath(to)
  check(from || path, 'badFolder')
  if (path) check(!data.folders.includes(path), 'duplicate')
  if (!from) { data.folders = folders([...data.folders, path]); return [] }
  check(data.folders.includes(from) && !path.startsWith(from + '/'), 'badFolder')
  const inside = s => s === from || s.startsWith(from + '/')
  const changes = []
  // Removing a folder ungroups its contents; it never deletes connections.
  for (const p of data.profiles) {
    if (!inside(p.folder)) continue
    const previous = p.revision
    p.folder = path ? folderPath(path + p.folder.slice(from.length)) : ''
    p.revision = randomUUID()
    changes.push({ previous, saved: publicProfile(p) })
  }
  data.folders = folders(data.folders.flatMap(s => !inside(s) ? [s] : path ? [path + s.slice(from.length)] : []))
  return changes
}

export function mergeBackup(current, backup) {
  // Imported files may originate elsewhere. Never add or replace trust pins,
  // never overwrite a local credential and never reuse a live revision.
  const ids = new Set(current.profiles.map(p => p.id))
  const fresh = backup.profiles.filter(p => !ids.has(p.id))
  check(current.profiles.length + fresh.length <= 200, 'full')
  // Never bind by a backup's id or name alone, even if it collides with a
  // local key. Restore standalone entries too, but not obsolete credentials
  // used exclusively by skipped profiles. Re-importing the same file is safe.
  const linked = new Set(backup.profiles.map(p => p.keyId))
  const needed = new Set(fresh.map(p => p.keyId))
  // Two separate entries may now have identical content (e.g. after forgetting
  // a passphrase). Preserve their independent future rotation boundaries.
  const mapped = new Map(), claimed = new Set(), before = current.keys.length
  for (const item of backup.keys) {
    if (linked.has(item.id) && !needed.has(item.id)) continue
    const { key } = addKey(current.keys, item.name, item.secret, { claimed })
    mapped.set(item.id, key.id)
    claimed.add(key.id)
  }
  for (const p of fresh) {
    const copy = { ...p, revision: randomUUID(), lastUsed: 0 }
    if (p.keyId) {
      check(mapped.has(p.keyId), 'vaultFormat')
      copy.keyId = mapped.get(p.keyId)
    }
    if (p.network) copy.network = copiedNetwork(p.network)
    current.profiles.push(copy)
  }
  current.folders = folders([...current.folders, ...backup.folders])
  return { imported: fresh.length, skipped: backup.profiles.length - fresh.length, importedKeys: current.keys.length - before }
}
