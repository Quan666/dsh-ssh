import { createHash, timingSafeEqual } from 'node:crypto'
import { check, credentials, fields, profile, SshError } from './validation.js'
import { folderPath, saveProfile } from './catalog.js'
import { isEncryptedKey, verifyKeyFile } from './key-file.js'
import { storedKey } from './keys.js'
import { IMPORT_KEY_LIMIT, importIdentity } from './protocol.js'

// Read-only compatibility with the master-password variant of Xshell exports.
// This is not the vault cipher. Do not enable OpenSSL's legacy provider for the
// process. Only accept a user-supplied master and a verified UTF-8 result; no
// machine identity, built-in key, password guessing or plaintext fallback.
function unlockExportField(value, key) {
  check(typeof value === 'string' && value.length <= 22000, 'importUnlock')
  const bytes = Buffer.from(value, 'base64')
  const clear = bytes.subarray(0, -32)
  const state = Uint8Array.from({ length: 256 }, (_, i) => i)
  try {
    check(bytes.toString('base64') === value && clear.length > 0, 'importUnlock')
    // Legacy RC4, reset for each field. The trailing SHA-256 checksum checks
    // the password, NOT the destination; that needs separate user review.
    const swap = (i, j) => { const x = state[i]; state[i] = state[j]; state[j] = x }
    for (let i = 0, j = 0; i < 256; i++) {
      j = (j + state[i] + key[i % key.length]) & 255
      swap(i, j)
    }
    for (let n = 0, i = 0, j = 0; n < clear.length; n++) {
      i = (i + 1) & 255
      j = (j + state[i]) & 255
      swap(i, j)
      clear[n] ^= state[(state[i] + state[j]) & 255]
    }
    check(timingSafeEqual(createHash('sha256').update(clear).digest(), bytes.subarray(-32)), 'importUnlock')
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(clear)
    check(text.length <= 4096 && !text.includes('\0'), 'importUnlock')
    return text
  } catch { throw new SshError('importUnlock') }
  finally { bytes.fill(0); state.fill(0) }
}

function importEntry(item, key) {
  fields(item, ['profile', 'secret', 'keyRef', 'keyName', 'rememberPassphrase', 'xshell'])
  fields(item.profile, ['name', 'host', 'port', 'username', 'auth', 'folder'])
  const { folder = '', ...input } = item.profile
  const p = { ...profile(input), folder: folderPath(folder) }
  const { secret, keyRef, keyName, rememberPassphrase, xshell } = item
  if (keyRef !== undefined) {
    check(p.auth === 'key' && secret === undefined && xshell === undefined && keyName === undefined && rememberPassphrase === undefined)
    return { p, options: { mode: 'useKey', keyRef } }
  }
  if (p.auth === 'key' && secret !== undefined) {
    check(typeof rememberPassphrase === 'boolean' && typeof keyName === 'string')
    const file = credentials('key', secret)
    if (xshell !== undefined) {
      check(!file.passphrase && isEncryptedKey(file))
      file.passphrase = unlockExportField(xshell, key)
    }
    return { p, options: { mode: 'replace', keyName, secret: storedKey(file, rememberPassphrase) }, file }
  }
  check(rememberPassphrase === undefined && keyName === undefined)
  if (secret === undefined && xshell === undefined) return { p, options: {} }
  check(p.auth === 'password' && (secret === undefined || xshell === undefined))
  const login = xshell === undefined ? secret : { password: unlockExportField(xshell, key) }
  return { p, options: { mode: 'replace', secret: credentials('password', login) } }
}

// Include the selected row's position, never its name, source or material.
function rowError(error, index) {
  if (error instanceof SshError && !['busy', 'cancelled'].includes(error.code)) error.importIndex = index
  throw error
}

// Return a write operation, never a list of decrypted credentials. No writes
// until every selected key and every selected password has been validated.
export async function prepareProfileImport({ items, xshellMaster }, signal) {
  check(Array.isArray(items) && items.length > 0 && items.length <= 200, 'importLimit')
  check(items.filter(item => item?.profile?.auth === 'key' && item.secret !== undefined).length <= IMPORT_KEY_LIMIT, 'importKeyLimit')
  let key, entries
  if (items.some(item => item?.xshell !== undefined)) {
    check(typeof xshellMaster === 'string' && xshellMaster.length && xshellMaster.length <= 1024 &&
      xshellMaster.isWellFormed() && !xshellMaster.includes('\0'), 'importUnlock')
    key = createHash('sha256').update(xshellMaster).digest()
  } else check(xshellMaster === undefined)
  try {
    entries = items.map((item, index) => {
      try { return importEntry(item, key) } catch (e) { rowError(e, index) }
    })
  }
  finally { key?.fill(0) }
  for (const [index, entry] of entries.entries()) {
    if (!entry.file) continue
    try { entry.options.verifiedPublic = await verifyKeyFile(entry.file, signal) }
    catch (e) { rowError(e, index) }
    delete entry.file
  }
  check(!signal.aborted, 'cancelled')
  return data => {
    const seen = new Set(data.profiles.map(importIdentity)), before = data.keys.length
    let imported = 0
    for (const [index, { p, options }] of entries.entries()) {
      const id = importIdentity(p)
      if (seen.has(id)) continue
      try { saveProfile(data, p, options) } catch (e) { rowError(e, index) }
      seen.add(id)
      imported++
    }
    return { imported, skipped: entries.length - imported, importedKeys: data.keys.length - before }
  }
}
