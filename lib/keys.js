// Keys and profile references live inside the same authenticated vault record.
// No filename, source path, key material or derived key hash is an identifier.
import { createHash, randomUUID } from 'node:crypto'
import { check, credentials, fields, uuid } from './validation.js'
import { isEncryptedKey } from './key-file.js'
import { keyFileInfo, publicKeyPreview } from './key-kind.js'

const LIMIT = 400
const nameKey = name => name.normalize('NFC').toLowerCase()

function keyName(name) {
  check(typeof name === 'string' && name.trim() && name.length <= 64 && name.isWellFormed() &&
    !/[\\/\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(name), 'badKeyName')
  return name.trim()
}

function availableName(keys, raw) {
  const name = keyName(raw)
  const taken = new Set(keys.map(k => nameKey(k.name)))
  if (!taken.has(nameKey(name))) return name
  for (let i = 2; ; i++) {
    const suffix = ` (${i})`
    const candidate = name.slice(0, 64 - suffix.length).replace(/[\ud800-\udbff]$/, '') + suffix
    if (!taken.has(nameKey(candidate))) return candidate
  }
}

export const defaultKeyName = profile => profile.name.replace(/[\\/]/gu, '-').toWellFormed()
const sameKey = (a, b) => a.privateKey === b.privateKey && a.passphrase === b.passphrase

function normalizedKey(input) {
  const secret = credentials('key', input)
  secret.privateKey = secret.privateKey.replace(/\r\n/g, '\n')
  return secret
}

// Use only for newly submitted/verified key files. A previously stored key
// must remain recoverable even if the current parser no longer supports it.
export function storedKey(input, rememberPassphrase = true) {
  const secret = normalizedKey(input)
  if (!rememberPassphrase || !isEncryptedKey(secret)) delete secret.passphrase
  return secret
}

export function validateKeys(keys) {
  check(Array.isArray(keys) && keys.length <= LIMIT, 'vaultFormat')
  const ids = new Set(), names = new Set()
  return keys.map(item => {
    fields(item, ['id', 'revision', 'name', 'secret'])
    const name = keyName(item.name)
    check(!ids.has(item.id) && !names.has(nameKey(name)), 'vaultFormat')
    ids.add(item.id); names.add(nameKey(name))
    return { id: uuid(item.id), revision: uuid(item.revision), name, secret: normalizedKey(item.secret) }
  })
}

export function findKey(data, ref) {
  fields(ref, ['id', 'revision'])
  const id = uuid(ref.id), revision = uuid(ref.revision)
  const item = data.keys.find(k => k.id === id)
  check(item && item.revision === revision, 'stale')
  return item
}

export function boundKey(data, p) {
  if (!p.keyId) return undefined
  const item = data.keys.find(k => k.id === p.keyId)
  check(item && p.auth === 'key', 'vaultFormat')
  return item
}

export function loginSecret(data, p) {
  return boundKey(data, p)?.secret ?? p.secret
}

export function addKey(keys, rawName, secret, { legacy, claimed } = {}) {
  const name = keyName(rawName)
  // Never turn a prompt-at-login key into a remembered one merely because
  // the same file exists in the library with a different retention policy.
  const matches = keys.filter(k => !claimed?.has(k.id) && sameKey(k.secret, secret))
  const existing = matches.find(k => k.name === name) ?? matches[0]
  if (existing) return { key: existing, reused: true }
  check(keys.length < LIMIT, 'full')
  const key = { id: legacy?.id ?? randomUUID(), revision: legacy?.revision ?? randomUUID(),
    name: availableName(keys, name), secret }
  keys.push(key)
  return { key, reused: false }
}

// The old per-session passphrase action never authorized a change for any
// *other* profile. Preserve this even if a migrated key has multiple users.
export function setLocalPassphrase(data, p, secret) {
  const item = boundKey(data, p)
  check(item && secret.privateKey === item.secret.privateKey, 'credentialBound')
  if (sameKey(item.secret, secret)) return item.id
  if (data.profiles.some(other => other.id !== p.id && other.keyId === item.id)) {
    return addKey(data.keys, item.name, secret).key.id
  }
  item.secret = secret
  item.revision = randomUUID()
  return item.id
}

// validateCatalog runs on every read; a legacy inline key must have the same
// immutable reference across reads before the first explicit durable write.
function legacyId(source) {
  const h = createHash('sha256').update('dsh-ssh/key/' + source).digest('hex')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`
}
export function migrateKey(keys, p, secret) {
  const legacy = { id: legacyId(p.id), revision: legacyId(p.revision) }
  return addKey(keys, defaultKeyName(p), normalizedKey(secret), { legacy }).key.id
}

const compareNames = new Intl.Collator(undefined, { numeric: true }).compare
export const byCatalogName = (a, b) => compareNames(a.name, b.name)

// Presentation only. Carry verified public data across a single vault write
// without adding fields to the encrypted format or trusting client metadata.
// The ephemeral cache is scoped to one unlocked console, never to a filename.
const verifiedPublic = new WeakMap()
export const publicCacheId = key => `${key.id}:${key.revision}`
export function markKeyPublic(data, id, info) {
  if (info && id) verifiedPublic.set(data.keys.find(key => key.id === id), info)
}

export function committedPublicKeys(keys, previous) {
  const result = new Map()
  for (const key of keys) {
    const token = publicCacheId(key)
    const info = verifiedPublic.get(key) || previous.get(token)
    if (info) result.set(token, info)
  }
  return result
}

export function keyViews(data, publicKeys) {
  const usage = new Map()
  for (const p of data.profiles) if (p.keyId) usage.set(p.keyId, (usage.get(p.keyId) || 0) + 1)
  return data.keys.map(({ id, revision, name, secret }) => {
    const { keyType, publicKey } = publicKeys?.get(publicCacheId({ id, revision })) || keyFileInfo(secret.privateKey)
    return { id, revision, name, keyType, publicPreview: publicKeyPreview(publicKey),
      encrypted: isEncryptedKey(secret), hasPassphrase: !!secret.passphrase, uses: usage.get(id) ?? 0 }
  }).sort(byCatalogName)
}

export function removeKey(data, ref) {
  const item = findKey(data, ref)
  check(!data.profiles.some(p => p.keyId === item.id), 'keyInUse')
  data.keys.splice(data.keys.indexOf(item), 1)
}

export function editKey(data, key, name, secret) {
  const next = keyName(name)
  check(!data.keys.some(k => k !== key && nameKey(k.name) === nameKey(next)), 'keyNameTaken')
  const rotated = secret && !sameKey(key.secret, secret)
  const changes = []
  if (rotated) {
    key.secret = secret
    for (const p of data.profiles) if (p.keyId === key.id) {
      changes.push({ previous: p.revision, id: p.id })
      p.revision = randomUUID()
    }
  }
  if (rotated || next !== key.name) key.revision = randomUUID()
  key.name = next
  return changes
}

export function keyRefOf(input) {
  return { id: input.id, revision: input.revision }
}

export function keyUpdateSecret(item, { secret, passphrase }) {
  check(secret === undefined || passphrase === undefined)
  if (secret !== undefined) return storedKey(secret)
  if (passphrase === undefined) return undefined
  // Older clients accepted a passphrase even for unencrypted or unsupported
  // files. Forgetting it must not require decryption or changing the file.
  if (passphrase === '') return { privateKey: item.secret.privateKey }
  check(typeof passphrase === 'string' && isEncryptedKey(item.secret), 'badKey')
  return storedKey({ privateKey: item.secret.privateKey, passphrase })
}

export function saveKey(data, body) {
  if (body.id === undefined) {
    check(body.revision === undefined && body.passphrase === undefined)
    const { key, reused } = addKey(data.keys, body.name, storedKey(body.secret))
    markKeyPublic(data, key.id, body.verifiedPublic)
    return { selectedKey: key.id, reusedKey: reused, changes: [] }
  }
  const key = findKey(data, keyRefOf(body))
  const changes = editKey(data, key, body.name, keyUpdateSecret(key, body))
  markKeyPublic(data, key.id, body.verifiedPublic)
  return { selectedKey: key.id, reusedKey: false, changes }
}

// Resolve only inside the trusted UI login path. An explicitly chosen key
// is never a fallback if the selected revision has disappeared.
export function resolveLogin(data, profile, body) {
  const { keyRef, secret, passphrase, keyName: name, rememberPassphrase } = body
  if (profile.auth === 'password') {
    check(keyRef === undefined && name === undefined && rememberPassphrase === undefined && passphrase === undefined)
    return secret === undefined ? profile.secret : credentials('password', secret)
  }
  check(name === undefined || secret !== undefined)
  if (name !== undefined) keyName(name)
  check(rememberPassphrase === undefined || typeof rememberPassphrase === 'boolean')
  if (secret !== undefined) {
    check(passphrase === undefined && keyRef === undefined)
    return credentials('key', secret)
  }
  const selected = keyRef === undefined ? boundKey(data, profile) : findKey(data, keyRef)
  if (passphrase === undefined) return selected?.secret
  check(selected && typeof passphrase === 'string', 'badKey')
  return credentials('key', { privateKey: selected.secret.privateKey, passphrase })
}

// Called only after SSH has authenticated with this exact material. A shared
// passphrase change needs an explicit, version-bound choice, never a default
// from a legacy login form. Return no credential data to the commit callback.
export function rememberLogin(data, p, body, secret) {
  let changes = []
  if (p.auth === 'password') p.secret = secret
  else if (body.secret !== undefined) {
    p.keyId = addKey(data.keys, body.keyName ?? defaultKeyName(p), storedKey(secret, body.rememberPassphrase === true)).key.id
  } else if (body.keyRef !== undefined) {
    const key = findKey(data, body.keyRef)
    p.keyId = key.id
    if (body.passphrase && body.rememberPassphrase === true) {
      changes = editKey(data, key, key.name, storedKey(secret))
    }
  } else if (body.passphrase !== undefined && body.rememberPassphrase !== false) {
    p.keyId = setLocalPassphrase(data, p, storedKey(secret))
  }
  markKeyPublic(data, p.keyId, body.verifiedPublic)
  if (!changes.some(change => change.id === p.id)) p.revision = randomUUID()
  const stored = loginSecret(data, p)
  const reusable = p.auth === 'password' || (!!stored && sameKey(stored, storedKey(secret)))
  return { revision: p.revision, changes, reusable }
}
