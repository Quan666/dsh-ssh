import { createCipheriv, createDecipheriv, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { check, SshError } from './validation.js'
import { DeviceKey, validDeviceRef } from './device-key.js'

export const VAULT_MAX_BYTES = 8 * 1024 * 1024
export const BACKUP_MAX_BYTES = 12 * 1024 * 1024

const RECORD = 'local-ssh-console/vault'
const HEADER = Object.freeze({ format: RECORD, version: 1, kdf: 'scrypt-131072-8-1', cipher: 'aes-256-gcm' })
const DEVICE = Object.freeze({ ...HEADER, version: 2, kdf: 'device' })
const derive = promisify(scrypt)
const params = { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 }
const b64 = bytes => bytes.toString('base64url')
const bytes = value => Buffer.from(value, 'base64url')
const invalid = () => { throw new SshError('vaultFormat') }

function masterPolicy(master) {
  check(typeof master === 'string' && master.length <= 1024 && master.isWellFormed() &&
    Buffer.byteLength(master) <= 1024 && [...master].length >= 10 && /\S/u.test(master) &&
    !master.includes('\0'), 'masterInvalid')
}

// Never use incoming metadata to configure the cipher, KDF or work factors.
function envelope(input, local = false) {
  if (typeof input === 'string') {
    check(Buffer.byteLength(input) <= BACKUP_MAX_BYTES, 'vaultTooLarge')
    try { input = JSON.parse(input) } catch { invalid() }
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) invalid()
  const device = local && input.version === DEVICE.version
  const header = device ? DEVICE : HEADER
  const fields = [...Object.keys(header), ...(device ? ['provider', 'token'] : ['salt']), 'iv', 'ciphertext', 'tag']
  if (Object.keys(input).length !== fields.length || fields.some(k => !Object.hasOwn(input, k))) invalid()
  for (const [key, value] of Object.entries(header)) if (input[key] !== value) invalid()
  if (device && !validDeviceRef(input)) invalid()
  const { salt, iv, ciphertext, tag } = input
  const binary = [[iv, 12], [tag, 16], [ciphertext, VAULT_MAX_BYTES]]
  if (!device) binary.push([salt, 32])
  for (const [field, size] of binary) {
    if (typeof field !== 'string' || field.length < 2) invalid()
    const length = Math.ceil(size * 4 / 3)
    if (size === VAULT_MAX_BYTES) check(field.length <= length, 'vaultTooLarge')
    else if (field.length !== length) invalid()
    // Node also accepts whitespace, invalid padding and standard base64. Do not.
    if (b64(bytes(field)) !== field) invalid()
  }
  return { ...input }
}

function same(record, expected) {
  if (expected === undefined) return record === undefined
  const fields = Object.keys(expected)
  const value = record?.payload
  return record?.kind === 'grant' && value && typeof value === 'object' &&
    Object.keys(value).length === fields.length && fields.every(k => Object.hasOwn(value, k) && value[k] === expected[k])
}

function aad({ format, version, kdf, cipher, salt, iv, provider, token }) {
  const context = version === HEADER.version ? [salt] : [provider, token]
  return Buffer.from(JSON.stringify([format, version, kdf, cipher, ...context, iv]))
}

function identity({ kdf, salt, provider, token }) {
  if (kdf === DEVICE.kdf) return { ...DEVICE, provider, token }
  return { ...HEADER, salt }
}

function seal(key, protection, clear) {
  const iv = randomBytes(12)
  const header = { ...identity(protection), iv: b64(iv) }
  const cipher = createCipheriv(HEADER.cipher, key, iv, { authTagLength: 16 })
  cipher.setAAD(aad(header))
  const ciphertext = b64(Buffer.concat([cipher.update(clear), cipher.final()]))
  return { ...header, ciphertext, tag: b64(cipher.getAuthTag()) }
}

function open(key, box, validate) {
  const cipher = createDecipheriv(HEADER.cipher, key, bytes(box.iv), { authTagLength: 16 })
  cipher.setAAD(aad(box))
  cipher.setAuthTag(bytes(box.tag))
  // GCM may return unauthenticated plaintext from update. Never decode it
  // before final succeeds, and wipe it on *both* success and failure.
  const clear = cipher.update(bytes(box.ciphertext))
  try {
    try { cipher.final() } catch { throw new SshError('vaultAuth') }
    try { return validate(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(clear))) }
    catch { invalid() }
  } finally { clear.fill(0) }
}

function encode(validate, data) {
  let json
  try { json = JSON.stringify(validate(data)) } catch { invalid() }
  if (typeof json !== 'string') invalid()
  check(Buffer.byteLength(json) <= VAULT_MAX_BYTES, 'vaultTooLarge')
  return Buffer.from(json)
}

// All credential provider failures, including errors that contain document
// text or file paths, stop at this boundary. No raw error is logged or chained.
async function storage(operation) {
  try { return await operation() } catch { throw new SshError('vaultStorage') }
}

export class Vault {
  #credentials
  #validate
  #device
  #controller
  #cleanupWarning = false
  #box
  #key
  #pending
  #epoch = 0
  #busy = false
  #disposed = false
  #failures = 0
  #retryAt = 0

  constructor(credentials, validate, device = new DeviceKey()) {
    this.#credentials = credentials
    this.#validate = validate
    this.#device = device
  }

  async exists() {
    check(!this.#disposed, 'vaultLocked')
    const info = await storage(() => this.#credentials.describeRecord(RECORD))
    check(!this.#disposed, 'vaultLocked')
    check(typeof info?.configured === 'boolean', 'vaultStorage')
    return info.configured
  }

  get unlocked() { return !!this.#key }
  get cleanupWarning() { return this.#cleanupWarning }

  get protection() {
    if (!this.unlocked) return 'none'
    return this.#box.kdf === DEVICE.kdf ? 'device' : 'master'
  }

  async #stored(epoch) {
    const record = await storage(() => this.#credentials.readRecord(RECORD))
    this.#live(epoch)
    check(record !== undefined, 'vaultMissing')
    check(record?.kind === 'grant' && typeof record.payload === 'object', 'vaultFormat')
    return envelope(record.payload, true)
  }

  // Durable mode only. Never consult the OS secret store on startup/status.
  async mode() {
    const epoch = this.#epoch
    if (!await this.exists()) return 'none'
    return (await this.#stored(epoch)).kdf === DEVICE.kdf ? 'device' : 'master'
  }

  lock() {
    ++this.#epoch
    this.#controller?.abort()
    this.#key?.fill(0)
    this.#pending?.fill(0)
    this.#key = this.#pending = this.#box = undefined
  }

  dispose() {
    this.#disposed = true
    this.lock()
  }

  #live(epoch) { check(!this.#disposed && this.#epoch === epoch, 'vaultLocked') }

  // No queued operations retaining passwords, or unbounded simultaneous KDFs.
  // Epoch invalidation is synchronous, including while a provider is committing.
  async #run(operation) {
    check(!this.#disposed, 'vaultLocked')
    check(!this.#busy, 'busy')
    this.#busy = true
    this.#controller = new AbortController()
    const epoch = this.#epoch
    try {
      const value = await operation(epoch)
      this.#live(epoch)
      return value
    } catch (error) {
      this.#live(epoch)
      if (!(error instanceof SshError)) throw new SshError('vaultStorage')
      if (error.code === 'vaultConflict') this.lock()
      if (error.code === 'vaultAuth' && ++this.#failures >= 3) {
        this.#retryAt = performance.now() + Math.min(60, 5 * 2 ** (this.#failures - 3)) * 1000
      }
      throw error
    } finally {
      this.#pending?.fill(0)
      this.#pending = undefined
      this.#controller = undefined
      this.#busy = false
    }
  }

  async #derive(epoch, master, salt) {
    this.#live(epoch)
    check(performance.now() >= this.#retryAt, 'vaultRetry')
    masterPolicy(master)
    const password = Buffer.from(master)
    try {
      const key = await derive(password, bytes(salt), 32, params)
      // scrypt cannot be aborted after submission. A lock during the KDF
      // must not even restore a transient reference to the resulting key.
      if (epoch !== this.#epoch || this.#disposed) {
        key.fill(0)
        throw new SshError('vaultLocked')
      }
      this.#pending = key
    } finally { password.fill(0) }
  }

  #activate(epoch, box) {
    this.#live(epoch)
    this.#key?.fill(0)
    this.#key = this.#pending
    this.#pending = undefined
    this.#box = box
    this.#retryAt = this.#failures = 0
  }

  async #current(epoch, box) {
    // Treat a missing/mismatched fast snapshot as a conflict, but never let a
    // stale matching cache authorize an unlock or export after a rotation.
    const snapshot = await storage(() => this.#credentials.readRecord(RECORD))
    this.#live(epoch)
    check(same(snapshot, box), 'vaultConflict')
    const stored = await storage(() => this.#credentials.modifyRecord(RECORD, async () => undefined))
    this.#live(epoch)
    check(same(stored, box), 'vaultConflict')
  }

  async #commit(epoch, previous, next, onAccepted, signal) {
    this.#live(epoch)
    let accepted = false
    const result = await storage(() => this.#credentials.modifyRecord(RECORD, async current => {
      if (epoch !== this.#epoch || this.#disposed || signal?.aborted) return undefined
      if (!same(current, previous)) return undefined
      accepted = true
      onAccepted?.()
      return { kind: 'grant', payload: { ...next } }
    }))
    this.#live(epoch)
    // After acceptance, the provider may have committed. Never report that
    // the transaction was cancelled or discard a key backing that record.
    check(accepted || !signal?.aborted, 'cancelled')
    check(accepted, previous ? 'vaultConflict' : 'vaultExists')
    check(same(result, next), 'vaultConflict')
  }

  async create(master, data) {
    return this.#run(async epoch => {
      check(!this.unlocked, 'vaultExists')
      masterPolicy(master)
      const salt = b64(randomBytes(32))
      const clear = encode(this.#validate, data)
      let next
      try {
        await this.#derive(epoch, master, salt)
        this.#live(epoch)
        next = seal(this.#pending, { salt }, clear)
      } finally { clear.fill(0) }
      await this.#commit(epoch, undefined, next)
      this.#activate(epoch, next)
    })
  }

  async unlock(master) {
    return this.#run(async epoch => {
      check(!this.unlocked, 'busy')
      const box = await this.#stored(epoch)
      check(box.kdf === HEADER.kdf, 'vaultMode')
      await this.#derive(epoch, master, box.salt)
      this.#live(epoch)
      open(this.#pending, box, this.#validate)
      await this.#current(epoch, box)
      this.#activate(epoch, box)
    })
  }

  // Do a read-only, lock-protected check, including when no record is expected.
  // Returning undefined from modifyRecord never adds or modifies any grant.
  async #ensureAbsent(epoch) {
    const current = await storage(() => this.#credentials.modifyRecord(RECORD, async () => undefined))
    this.#live(epoch)
    check(current === undefined, 'vaultExists')
  }

  async #recover(epoch, { provider, token }, signal = this.#controller.signal) {
    let key
    try {
      key = await this.#device.recover({ provider, token }, signal)
      this.#live(epoch)
      check(Buffer.isBuffer(key) && key.length === 32, 'deviceUnavailable')
      return Buffer.from(key)
    } catch { throw new SshError('deviceUnavailable') }
    finally { if (Buffer.isBuffer(key)) key.fill(0) }
  }

  async #forget({ provider, token }, signal = this.#controller.signal) {
    if (provider === 'dpapi') return
    try { await this.#device.forget({ provider, token }, signal) }
    catch { this.#cleanupWarning = true }
  }

  async #stageDevice(epoch, data, previous, signal = this.#controller.signal) {
    const clear = encode(this.#validate, data)
    let staged, accepted = false
    try {
      if (!previous) await this.#ensureAbsent(epoch)
      this.#live(epoch)
      check(!signal.aborted, 'cancelled')
      this.#pending = randomBytes(32)
      try {
        const ref = await this.#device.protect(this.#pending, signal)
        check(validDeviceRef(ref), 'deviceUnavailable')
        staged = { ...DEVICE, provider: ref.provider, token: ref.token }
      } catch { throw new SshError('deviceUnavailable') }
      this.#live(epoch)
      // Refuse to switch modes until the exact new OS item proves readable.
      check(!signal.aborted, 'cancelled')
      const back = await this.#recover(epoch, staged, signal)
      try {
        this.#live(epoch)
        check(timingSafeEqual(back, this.#pending), 'deviceUnavailable')
      } finally { back.fill(0) }
      const next = seal(this.#pending, staged, clear)
      await this.#commit(epoch, previous, next, () => { accepted = true }, signal)
      this.#activate(epoch, next)
    } catch (error) {
      if (!accepted && signal.aborted) throw new SshError('cancelled')
      throw error
    } finally {
      clear.fill(0)
      // Never delete a key the provider may have committed. There is no
      // cross-store transaction; ambiguous late failures may orphan an item.
      if (staged && !accepted) await this.#forget(staged, AbortSignal.timeout(5000))
    }
  }

  async createDevice(data, signal) {
    return this.#run(async epoch => {
      check(!this.unlocked, 'vaultExists')
      await this.#stageDevice(epoch, data, undefined, signal && AbortSignal.any([signal, this.#controller.signal]))
    })
  }

  async unlockDevice() {
    return this.#run(async epoch => {
      check(!this.unlocked, 'busy')
      const box = await this.#stored(epoch)
      check(box.kdf === DEVICE.kdf, 'vaultMode')
      const key = await this.#recover(epoch, box)
      try {
        this.#live(epoch)
        open(key, box, this.#validate)
        await this.#current(epoch, box)
        this.#live(epoch)
        this.#pending = Buffer.from(key)
        this.#activate(epoch, box)
      } finally { key.fill(0) }
    })
  }

  read() {
    check(this.unlocked, 'vaultLocked')
    // Only the sealed snapshot and derived key persist while unlocked. Every
    // caller receives a newly parsed, validated tree, never a shared cache.
    return open(this.#key, this.#box, this.#validate)
  }

  // Use the provider's read-under-write-lock path before reusing a credential.
  // A normal readRecord can still be showing the watcher's previous snapshot.
  async assertCurrent() {
    check(this.unlocked, 'vaultLocked')
    const epoch = this.#epoch
    const box = this.#box
    const actual = await storage(() => this.#credentials.modifyRecord(RECORD, async () => undefined))
    this.#live(epoch)
    check(this.#box === box && !this.#busy, 'busy')
    if (!same(actual, box)) {
      this.lock()
      throw new SshError('vaultConflict')
    }
  }

  async write(data, signal) {
    return this.#run(async epoch => {
      check(this.unlocked, 'vaultLocked')
      const clear = encode(this.#validate, data)
      let next
      try { next = seal(this.#key, this.#box, clear) } finally { clear.fill(0) }
      await this.#commit(epoch, this.#box, next, undefined, signal)
      this.#live(epoch)
      this.#box = next
    })
  }

  async change(currentMaster, newMaster) {
    return this.#run(async epoch => {
      check(this.unlocked, 'vaultLocked')
      check(this.protection === 'master', 'vaultMode')
      masterPolicy(newMaster)
      await this.#authenticate(epoch, currentMaster)
      await this.#replaceMaster(epoch, newMaster)
    })
  }

  async #authenticate(epoch, master) {
    await this.#derive(epoch, master, this.#box.salt)
    this.#live(epoch)
    check(timingSafeEqual(this.#pending, this.#key), 'vaultAuth')
    this.#pending.fill(0)
    this.#pending = undefined
  }

  async useDevice(currentMaster) {
    return this.#run(async epoch => {
      check(this.unlocked, 'vaultLocked')
      check(this.protection === 'master', 'vaultMode')
      await this.#authenticate(epoch, currentMaster)
      this.#live(epoch)
      await this.#stageDevice(epoch, this.read(), this.#box)
    })
  }

  async #portable(epoch, master) {
    const salt = b64(randomBytes(32))
    await this.#derive(epoch, master, salt)
    this.#live(epoch)
    const clear = encode(this.#validate, this.read())
    try { return seal(this.#pending, { salt }, clear) } finally { clear.fill(0) }
  }

  async #replaceMaster(epoch, master) {
    this.#live(epoch)
    const previous = this.#box
    const next = await this.#portable(epoch, master)
    await this.#commit(epoch, previous, next)
    this.#activate(epoch, next)
    if (previous.kdf === DEVICE.kdf) await this.#forget(previous)
  }

  async setMaster(newMaster) {
    return this.#run(async epoch => {
      check(this.unlocked, 'vaultLocked')
      check(this.protection === 'device', 'vaultMode')
      await this.#replaceMaster(epoch, newMaster)
    })
  }

  async export(backupPassword) {
    return this.#run(async epoch => {
      check(this.unlocked, 'vaultLocked')
      const backup = this.protection === 'master' ? this.#box : await this.#portable(epoch, backupPassword)
      this.#live(epoch)
      await this.#current(epoch, this.#box)
      this.#live(epoch)
      return { ...backup }
    })
  }

  async decode(backup, master) {
    return this.#run(async epoch => {
      const box = envelope(backup)
      await this.#derive(epoch, master, box.salt)
      this.#live(epoch)
      return open(this.#pending, box, this.#validate)
    })
  }
}
