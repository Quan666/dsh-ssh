import assert from 'node:assert/strict'
import { createDecipheriv, randomBytes, scrypt } from 'node:crypto'
import test from 'node:test'
import { promisify } from 'node:util'
import { BACKUP_MAX_BYTES, VAULT_MAX_BYTES, Vault } from '../lib/vault.js'
import { SshError } from '../lib/validation.js'

// All values, credentials and storage here are synthetic and process-local.
const master = ' 密码🔐-test-only complex passphrase '
const other = 'another-fixture-password'
const address = 'local-ssh-console/vault'
const sample = { profiles: [{ host: 'host.example', secret: 'secret-not-on-disk' }], pins: ['demo-pin'] }
function validate(data) {
  if (!Array.isArray(data?.profiles) || !Array.isArray(data.pins)) throw new Error('untrusted validation diagnostic')
  return { profiles: data.profiles, pins: data.pins }
}
function expect(code) {
  return error => {
    assert.ok(error instanceof SshError)
    assert.equal(error.code, code)
    assert.equal(error.message, code)
    assert.equal(error.cause, undefined)
    return true
  }
}

class MemoryCredentials {
  record
  reads = 0
  writes = 0
  tail = Promise.resolve()
  async describeRecord(key) {
    assert.equal(key, address)
    return { configured: this.record !== undefined, writable: true }
  }
  async readRecord(key) {
    assert.equal(key, address)
    ++this.reads
    return this.record
  }
  async modifyRecord(key, mutate) {
    assert.equal(key, address)
    const commit = this.tail.then(async () => {
      await this.before?.()
      const next = await mutate(this.record)
      if (next !== undefined) {
        await this.after?.()
        this.record = JSON.parse(JSON.stringify(next))
        ++this.writes
      }
      return this.record
    })
    this.tail = commit.catch(() => {})
    return commit
  }
}

test('startup is metadata-only; no implicit creation, no credentials while locked, bounded Unicode passwords', async () => {
  const store = new MemoryCredentials()
  const v = new Vault(store, validate)
  assert.equal(await v.exists(), false)
  assert.equal(store.reads, 0)
  assert.equal(v.unlocked, false)
  assert.throws(() => v.read(), expect('vaultLocked'))
  await assert.rejects(v.export(), expect('vaultLocked'))
  await assert.rejects(v.write(sample), expect('vaultLocked'))
  await assert.rejects(v.change(master, other), expect('vaultLocked'))
  await assert.rejects(v.unlock(master), expect('vaultMissing'))
  for (const password of [undefined, null, 42, 'x'.repeat(9), '🔑'.repeat(9), ' '.repeat(10),
    '☃'.repeat(342), 'a'.repeat(1025), 'x'.repeat(15) + '\ud800', master + '\0']) {
    await assert.rejects(v.create(password, sample), expect('masterInvalid'))
  }
  await assert.rejects(v.create(master, {}), expect('vaultFormat'))
  await assert.rejects(v.create(master, { profiles: ['x'.repeat(VAULT_MAX_BYTES)], pins: [] }), expect('vaultTooLarge'))
  assert.equal(store.writes, 0)
  assert.equal(v.unlocked, false)
})

test('single ciphertext record, independent GCM/AAD verification, fresh IV, immutable snapshots and restart', async t => {
  const store = new MemoryCredentials()
  const v = new Vault(store, validate)
  t.after(() => v.dispose())
  const input = structuredClone(sample)
  const creating = v.create(master, input)
  input.profiles.length = 0
  await creating
  const box = await v.export()
  assert.ok(v.unlocked && await v.exists())
  assert.deepEqual(store.record, { kind: 'grant', payload: box })
  assert.deepEqual(Object.keys(box).sort(), ['format', 'version', 'kdf', 'cipher', 'salt', 'iv', 'ciphertext', 'tag'].sort())
  assert.equal(box.format, address)
  assert.equal(box.kdf, 'scrypt-131072-8-1')
  assert.equal(box.version, 1)
  assert.equal(box.cipher, 'aes-256-gcm')
  const b = val => Buffer.from(val, 'base64url')
  assert.equal(b(box.salt).length, 32)
  assert.equal(b(box.iv).length, 12)
  assert.equal(b(box.tag).length, 16)
  const key = await promisify(scrypt)(master, b(box.salt), 32, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 })
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, b(box.iv), { authTagLength: 16 })
    decipher.setAuthTag(b(box.tag))
    decipher.setAAD(Buffer.from(JSON.stringify([address, 1, box.kdf, box.cipher, box.salt, box.iv])))
    const data = Buffer.concat([decipher.update(b(box.ciphertext)), decipher.final()])
    assert.deepEqual(JSON.parse(data.toString('utf8')), sample)
    data.fill(0)
  } finally { key.fill(0) }
  assert.doesNotMatch(JSON.stringify(store.record), /secret-not-on-disk|host\.example|demo-pin|passphrase|profiles/)
  assert.equal(JSON.stringify(v), '{}')
  v.read().profiles[0].secret = 'changed'
  assert.deepEqual(v.read(), sample)
  await v.write({ ...sample, extra: 'discard' })
  const next = await v.export()
  assert.equal(next.salt, box.salt)
  for (const key of ['iv', 'ciphertext', 'tag']) assert.notEqual(next[key], box[key])
  next.salt = 'changed'
  assert.deepEqual(v.read(), sample)
  assert.equal((await v.export()).salt, box.salt)
  v.lock()
  assert.equal(v.unlocked, false)
  const restarted = new Vault(store, validate)
  t.after(() => restarted.dispose())
  assert.equal(await restarted.exists(), true)
  assert.equal(restarted.unlocked, false)
  await assert.rejects(restarted.create(other, sample), expect('vaultExists'))
  assert.equal(store.writes, 2)
  await assert.rejects(restarted.unlock(master.trim()), expect('vaultAuth'))
  await restarted.unlock(master)
  assert.deepEqual(restarted.read(), sample)
  await assert.rejects(restarted.unlock(master), expect('busy'))
})

test('rotation authenticates old master, changes salt, preserves old encrypted backup, import never installs data', async t => {
  const store = new MemoryCredentials()
  const v = new Vault(store, validate)
  t.after(() => v.dispose())
  await v.create(master, sample)
  const backup = await v.export()
  const updated = { profiles: [], pins: ['retained'] }
  await v.write(updated)
  await assert.rejects(v.change(other, other), expect('vaultAuth'))
  await assert.rejects(v.change(master, 'short'), expect('masterInvalid'))
  assert.equal(store.writes, 2)
  assert.deepEqual(v.read(), updated)
  await v.change(master, other)
  assert.notEqual((await v.export()).salt, backup.salt)
  assert.deepEqual(v.read(), updated)
  v.lock()
  await assert.rejects(v.unlock(master), expect('vaultAuth'))
  await v.unlock(other)
  assert.deepEqual(v.read(), updated)
  const imported = await v.decode(JSON.stringify(backup), master)
  assert.deepEqual(imported, sample)
  imported.profiles.length = 0
  assert.deepEqual(v.read(), updated)
  v.lock()
  assert.deepEqual(await v.decode(backup, master), sample)
  assert.equal(v.unlocked, false)
  assert.equal(store.writes, 3)
})

test('backup header, canonical base64url, exact lengths, size and validation failures are rejected safely', async t => {
  const store = new MemoryCredentials()
  const v = new Vault(store, validate)
  t.after(() => v.dispose())
  await v.create(master, sample)
  const box = await v.export()
  for (const patch of [{ untrusted: true }, { salt: 1 }, { version: '1' }, { version: 2 }, { cipher: 'aes-128-gcm' },
    { format: 'external' }, { kdf: 'scrypt-4294967296-8-1' }, { ciphertext: '' }, { ciphertext: box.ciphertext + '=' },
    { salt: box.salt.slice(0, -1) }, { tag: box.tag.slice(1) }, { iv: box.iv + '!' }, { iv: 'a'.repeat(15) + ' ' }]) {
    await assert.rejects(v.decode({ ...box, ...patch }, master), expect('vaultFormat'))
  }
  for (const bad of ['"bad"', '{secret-syntax', [], {}, null]) await assert.rejects(v.decode(bad, master), expect('vaultFormat'))
  await assert.rejects(v.decode(' '.repeat(BACKUP_MAX_BYTES + 1), master), expect('vaultTooLarge'))
  await assert.rejects(v.decode({ ...box, ciphertext: 'x'.repeat(BACKUP_MAX_BYTES) }, master), expect('vaultTooLarge'))
  const incompatible = new Vault(store, () => { throw new Error('sensitive diagnostic') })
  await assert.rejects(incompatible.unlock(master), expect('vaultFormat'))
  assert.equal(incompatible.unlocked, false)
  const changed = s => (s[0] === 'A' ? 'B' : 'A') + s.slice(1)
  for (const key of ['iv', 'tag', 'ciphertext']) {
    await assert.rejects(v.decode({ ...box, [key]: changed(box[key]) }, master), expect('vaultAuth'))
  }
  assert.deepEqual(v.read(), sample)
  await assert.rejects(v.decode(box, master), expect('vaultRetry'))
  v.lock()
  await assert.rejects(v.unlock(master), expect('vaultRetry'))
  assert.equal(store.writes, 1)
  assert.equal(v.unlocked, false)
})

test('compare-and-swap rejects stale writes, exports and post-KDF record swaps without overwriting', async t => {
  const store = new MemoryCredentials()
  const first = new Vault(store, validate)
  const second = new Vault(store, validate)
  t.after(() => { first.dispose(); second.dispose() })
  await first.create(master, sample)
  await second.unlock(master)
  const updated = { profiles: [{ host: 'new.example' }], pins: [] }
  const a = first.write(updated)
  const b = second.write(sample)
  await Promise.all([a, assert.rejects(b, expect('vaultConflict'))])
  assert.equal(second.unlocked, false)
  assert.deepEqual(first.read(), updated)
  assert.equal(store.writes, 2)
  const saved = store.record
  store.record = { kind: 'api-key', key: 'do not modify' }
  await assert.rejects(first.export(), expect('vaultConflict'))
  assert.equal(first.unlocked, false)
  await assert.rejects(second.unlock(master), expect('vaultFormat'))
  store.record = saved
  const pending = second.unlock(master)
  store.record = undefined
  await assert.rejects(pending, expect('vaultConflict'))
  assert.equal(second.unlocked, false)
  assert.equal(store.writes, 2)
})

test('stale provider cache cannot authorize unlock or export after a different instance rotates protection', async t => {
  const store = new MemoryCredentials()
  const original = new Vault(store, validate), newer = new Vault(store, validate)
  t.after(() => { original.dispose(); newer.dispose() })
  await original.create(master, sample)
  const previous = structuredClone(store.record)
  await newer.unlock(master)
  await newer.change(master, other)
  store.readRecord = async () => previous
  await assert.rejects(original.export(), expect('vaultConflict'))
  assert.equal(original.unlocked, false)
  await assert.rejects(original.unlock(master), expect('vaultConflict'))
  assert.equal(original.unlocked, false)
  assert.equal(store.writes, 2)
})

test('failed provider writes keep the previous snapshot and never propagate sensitive diagnostics', async t => {
  const store = new MemoryCredentials()
  const v = new Vault(store, validate)
  t.after(() => v.dispose())
  const fail = () => { throw new Error('private path or raw secret') }
  await v.create(master, sample)
  const old = await v.export()
  store.after = fail
  await assert.rejects(v.write({ profiles: [], pins: [] }), expect('vaultStorage'))
  assert.deepEqual(v.read(), sample)
  assert.deepEqual(await v.export(), old)
  await assert.rejects(v.change(master, other), expect('vaultStorage'))
  assert.deepEqual(v.read(), sample)
  assert.equal(store.writes, 1)
  store.describeRecord = store.readRecord = fail
  await assert.rejects(v.exists(), expect('vaultStorage'))
  await assert.rejects(v.export(), expect('vaultStorage'))
  v.lock()
  await assert.rejects(v.unlock(master), expect('vaultStorage'))
  assert.equal(v.unlocked, false)
})

test('an exact 8 MiB snapshot fits the backup cap and an extra byte cannot replace it', async t => {
  const store = new MemoryCredentials()
  const v = new Vault(store, validate)
  t.after(() => v.dispose())
  const input = { profiles: [''], pins: [] }
  const length = VAULT_MAX_BYTES - Buffer.byteLength(JSON.stringify(input))
  input.profiles[0] = 'x'.repeat(length)
  await v.create('🔒'.repeat(256), input) // exact 1024 UTF-8 bytes
  const backup = JSON.stringify(await v.export(), null, 2)
  assert.ok(Buffer.byteLength(backup) < BACKUP_MAX_BYTES)
  input.profiles[0] += 'y'
  await assert.rejects(v.write(input), expect('vaultTooLarge'))
  assert.equal(v.read().profiles[0].length, length)
  assert.equal(store.writes, 1)
  v.lock()
  assert.equal((await v.decode(backup, '🔒'.repeat(256))).profiles[0].length, length)
  assert.equal(v.unlocked, false)
})

test('locking during backup decryption or password rotation suppresses the result without switching keys', async t => {
  const store = new MemoryCredentials()
  const v = new Vault(store, validate)
  t.after(() => v.dispose())
  await v.create(master, sample)
  const box = await v.export()
  const changing = v.change(master, other)
  v.lock()
  await assert.rejects(changing, expect('vaultLocked'))
  const importing = v.decode(box, master)
  v.lock()
  await assert.rejects(importing, expect('vaultLocked'))
  assert.equal(v.unlocked, false)
  assert.equal(store.writes, 1)
  await v.unlock(master)
  assert.deepEqual(v.read(), sample)
})

test('lock invalidates a pending KDF or queued mutation, dispose cannot be undone by a late provider commit', async () => {
  const store = new MemoryCredentials()
  const v = new Vault(store, validate)
  const first = v.create(master, sample)
  await assert.rejects(v.create(master, sample), expect('busy'))
  v.lock()
  await assert.rejects(first, expect('vaultLocked'))
  assert.equal(store.writes, 0)
  assert.equal(v.unlocked, false)
  await v.create(master, sample)
  const waiting = Promise.withResolvers(), release = Promise.withResolvers()
  store.before = () => { waiting.resolve(); return release.promise }
  const write = v.write({ profiles: [], pins: [] })
  await waiting.promise
  assert.deepEqual(v.read(), sample)
  v.lock()
  release.resolve()
  await assert.rejects(write, expect('vaultLocked'))
  assert.equal(store.writes, 1)
  await v.unlock(master)
  const started = Promise.withResolvers(), done = Promise.withResolvers()
  store.after = () => { started.resolve(); return done.promise }
  const committing = v.write({ profiles: [], pins: [] })
  await started.promise
  v.dispose()
  done.resolve()
  await assert.rejects(committing, expect('vaultLocked'))
  assert.equal(store.writes, 2) // the provider had already accepted this ciphertext
  assert.equal(v.unlocked, false)
  assert.throws(() => v.read(), expect('vaultLocked'))
  await assert.rejects(v.unlock(master), expect('vaultLocked'))
  await assert.rejects(v.exists(), expect('vaultLocked'))
})

class FakeDevice {
  items = new Map()
  recovered = 0
  staged = 0
  removed = 0
  async protect(key, signal) {
    ++this.staged
    assert.equal(signal.aborted, false)
    assert.equal(key.length, 32)
    const token = randomBytes(24).toString('hex')
    this.items.set(token, Buffer.from(key))
    return { provider: 'keychain', token }
  }
  async recover({ provider, token }, signal) {
    ++this.recovered
    assert.equal(provider, 'keychain')
    await this.beforeRead?.(signal)
    const key = this.items.get(token)
    if (!key) throw Error('raw diagnostic: missing secret')
    return (this.reply = Buffer.from(key))
  }
  async forget({ provider, token }) {
    ++this.removed
    assert.equal(provider, 'keychain')
    this.items.get(token)?.fill(0)
    this.items.delete(token)
  }
}

test('empty status does not create a vault; device writes persist across lock and reject stale credentials', async t => {
  const store = new MemoryCredentials(), device = new FakeDevice()
  const v = new Vault(store, validate, device)
  t.after(() => v.dispose())
  assert.equal(await v.mode(), 'none')
  assert.equal(v.protection, 'none')
  assert.equal(store.reads, 0)
  await assert.rejects(v.unlockDevice(), expect('vaultMissing'))
  assert.equal(store.writes, 0)
  assert.equal(device.staged + device.recovered, 0)
  await v.createDevice(sample)
  await v.assertCurrent()
  const data = { profiles: [{ id: 'saved', secret: 'not-on-disk' }], pins: [] }
  store.after = async () => { throw Error('disk failure') }
  await assert.rejects(v.write(data), expect('vaultStorage'))
  assert.deepEqual(v.read(), sample)
  store.after = undefined
  await v.write(data)
  assert.equal(store.writes, 2)
  assert.doesNotMatch(JSON.stringify(store.record), /not-on-disk|"saved"/)
  for (const pw of [undefined, '', 'too short']) await assert.rejects(v.export(pw), expect('masterInvalid'))
  v.lock()
  assert.equal(v.protection, 'none')
  assert.equal(await v.mode(), 'device')
  assert.equal(device.recovered, 1)
  assert.throws(() => v.read(), expect('vaultLocked'))
  await assert.rejects(v.export(master), expect('vaultLocked'))
  await v.unlockDevice()
  assert.deepEqual(v.read(), data)
  store.record = undefined
  await assert.rejects(v.assertCurrent(), expect('vaultConflict'))
  assert.equal(v.unlocked, false)
  assert.equal(store.writes, 2)
})

test('device mode uses a verifiable random key, authenticated routing metadata and a distinct export password', async t => {
  const store = new MemoryCredentials(), device = new FakeDevice()
  const v = new Vault(store, validate, device)
  t.after(() => v.dispose())
  await v.createDevice(sample)
  assert.equal(v.protection, 'device')
  assert.equal(device.recovered, 1)
  assert.ok(device.reply.every(b => !b))
  const box = structuredClone(store.record.payload)
  assert.deepEqual(Object.keys(box).sort(), ['format', 'version', 'cipher', 'kdf', 'iv', 'ciphertext', 'tag', 'provider', 'token'].sort())
  assert.equal(box.provider, 'keychain')
  assert.equal(box.kdf, 'device')
  assert.equal(box.version, 2)
  const key = device.items.get(box.token)
  assert.ok(!JSON.stringify(store.record).includes(key.toString('base64url')))
  assert.doesNotMatch(JSON.stringify(store.record), /secret-not-on-disk|host.example|demo-pin/)
  const dec = createDecipheriv('aes-256-gcm', key, Buffer.from(box.iv, 'base64url'))
  dec.setAAD(Buffer.from(JSON.stringify([address, 2, 'device', box.cipher, box.provider, box.token, box.iv])))
  dec.setAuthTag(Buffer.from(box.tag, 'base64url'))
  assert.deepEqual(JSON.parse(Buffer.concat([dec.update(Buffer.from(box.ciphertext, 'base64url')), dec.final()])), sample)
  await v.write(sample)
  assert.equal(store.record.payload.token, box.token)
  assert.notEqual(store.record.payload.iv, box.iv)
  await assert.rejects(v.decode(box, master), expect('vaultFormat'))
  const copy = await v.export(other)
  assert.ok(!Object.hasOwn(copy, 'token') && !Object.hasOwn(copy, 'provider'))
  assert.equal(copy.version, 1)
  assert.equal(copy.kdf, 'scrypt-131072-8-1')
  assert.doesNotMatch(JSON.stringify(copy), /secret-not-on-disk|host\.example|demo-pin/)
  assert.equal(device.staged, 1)
  assert.equal(store.writes, 2)
  v.dispose()
  const fresh = new Vault(store, validate, device)
  t.after(() => fresh.dispose())
  assert.equal(await fresh.mode(), 'device')
  assert.equal(fresh.protection, 'none')
  assert.equal(device.recovered, 1) // checking mode alone never consults the OS
  await assert.rejects(fresh.unlock(master), expect('vaultMode'))
  await assert.rejects(fresh.createDevice(sample), expect('vaultExists'))
  await fresh.unlockDevice()
  assert.equal(device.recovered, 2)
  assert.deepEqual(fresh.read(), sample)
  assert.equal(JSON.stringify(fresh), '{}')
  await assert.rejects(fresh.change(other, master), expect('vaultMode'))
  await assert.rejects(fresh.useDevice(), expect('vaultMode'))
  await assert.rejects(fresh.decode(copy, master), expect('vaultAuth'))
  assert.deepEqual(await fresh.decode(copy, other), sample)
  await fresh.setMaster(master)
  assert.equal(device.items.size, 0)
  assert.equal(device.removed, 1)
  assert.equal(fresh.protection, 'master')
  fresh.lock()
  await fresh.unlock(master)
  assert.deepEqual(fresh.read(), sample)
})

test('master protection cannot be bypassed or silently replaced; downgrade verifies the old password before touching the OS adapter', async t => {
  const store = new MemoryCredentials(), device = new FakeDevice()
  const v = new Vault(store, validate, device)
  t.after(() => v.dispose())
  await v.create(master, sample)
  const original = structuredClone(store.record)
  v.lock()
  await assert.rejects(v.createDevice(sample), expect('vaultExists'))
  await assert.rejects(v.unlockDevice(), expect('vaultMode'))
  await assert.rejects(v.useDevice(master), expect('vaultLocked'))
  await assert.rejects(v.setMaster(master), expect('vaultLocked'))
  await v.unlock(master)
  await assert.rejects(v.setMaster(other), expect('vaultMode'))
  await assert.rejects(v.useDevice(), expect('masterInvalid'))
  await assert.rejects(v.useDevice(other), expect('vaultAuth'))
  assert.equal(device.staged + device.recovered, 0)
  assert.deepEqual(store.record, original)
  await v.useDevice(master)
  assert.equal(v.protection, 'device')
  assert.equal(store.writes, 2)
  v.lock()
  await assert.rejects(v.unlock(master), expect('vaultMode'))
  await v.unlockDevice()
  assert.deepEqual(v.read(), sample)
})

test('unavailable OS protection, invalid metadata and missing keys fail without a fallback or replacement', async t => {
  const store = new MemoryCredentials(), device = new FakeDevice()
  const v = new Vault(store, validate, device)
  t.after(() => v.dispose())
  const protect = device.protect
  device.protect = async () => { throw Error('access denied') }
  await assert.rejects(v.createDevice(sample), expect('deviceUnavailable'))
  assert.equal(await v.mode(), 'none')
  assert.equal(v.unlocked, false)
  device.protect = protect
  const recover = device.recover
  device.recover = async () => { throw Error('secret diagnostic') }
  await assert.rejects(v.createDevice(sample), expect('deviceUnavailable'))
  assert.equal(device.items.size, 0)
  assert.equal(store.writes, 0)
  assert.equal(v.unlocked, false)
  device.recover = async () => Buffer.alloc(32)
  await assert.rejects(v.createDevice(sample), expect('deviceUnavailable'))
  device.recover = recover
  await v.createDevice(sample)
  const box = store.record.payload
  v.lock()
  for (const bad of [{ token: 'bad' }, { token: 'g'.repeat(48) }, { provider: 'fake-helper' }, { injected: true },
    { kdf: 'unknown' }, { kdf: 'scrypt-131072-8-1' }, { cipher: 'aes-192-gcm' }, { version: 3 }]) {
    store.record.payload = { ...box, ...bad }
    await assert.rejects(v.unlockDevice(), expect('vaultFormat'))
    await assert.rejects(v.mode(), expect('vaultFormat'))
    await assert.rejects(v.createDevice(sample), expect('vaultExists'))
  }
  // Changing the pointer is rejected even if the other OS item contains the same key.
  const replacement = randomBytes(24).toString('hex')
  device.items.set(replacement, Buffer.from(device.items.get(box.token)))
  store.record.payload = { ...box, token: replacement }
  await assert.rejects(v.unlockDevice(), expect('vaultAuth'))
  device.items.clear()
  store.record.payload = box
  await assert.rejects(v.unlockDevice(), expect('deviceUnavailable'))
  assert.equal(v.unlocked, false)
  assert.equal(store.writes, 1)
})

test('failed device migration preserves master protection and a stale retry cannot overwrite a newer record', async t => {
  const store = new MemoryCredentials(), device = new FakeDevice()
  const v = new Vault(store, validate, device), second = new Vault(store, validate, device)
  t.after(() => { v.dispose(); second.dispose() })
  await v.create(master, sample)
  const original = structuredClone(store.record)
  device.beforeRead = async () => { throw Error('access denied') }
  await assert.rejects(v.useDevice(master), expect('deviceUnavailable'))
  assert.equal(v.protection, 'master')
  assert.deepEqual(v.read(), sample)
  assert.deepEqual(store.record, original)
  assert.equal(device.items.size, 0)
  device.beforeRead = undefined
  await second.unlock(master)
  const updated = { profiles: [], pins: ['newer'] }
  await second.write(updated)
  await assert.rejects(v.useDevice(master), expect('vaultConflict'))
  assert.equal(v.unlocked, false)
  assert.equal(device.items.size, 0)
  assert.equal(store.writes, 2)
  await v.unlock(master)
  assert.deepEqual(v.read(), updated)
})

test('OS operations cannot reactivate a locked vault, and a failed or stale commit never destroys the previous key', async t => {
  const store = new MemoryCredentials(), device = new FakeDevice()
  const v = new Vault(store, validate, device), second = new Vault(store, validate, device)
  t.after(() => { v.dispose(); second.dispose() })
  await v.createDevice(sample)
  const token = store.record.payload.token
  store.after = async () => { throw Error('disk failure') }
  await assert.rejects(v.setMaster(master), expect('vaultStorage'))
  assert.equal(v.protection, 'device')
  assert.ok(device.items.has(token))
  store.after = undefined
  const waiting = Promise.withResolvers(), returned = Promise.withResolvers()
  device.beforeRead = async signal => { waiting.resolve(signal); await returned.promise }
  const recovering = second.unlockDevice()
  const signal = await waiting.promise
  second.lock()
  assert.ok(signal.aborted)
  returned.resolve()
  await assert.rejects(recovering, expect('vaultLocked'))
  assert.ok(device.reply.every(b => !b))
  assert.equal(second.unlocked, false)
  device.beforeRead = undefined
  await second.unlockDevice()
  await v.write(sample)
  await assert.rejects(second.setMaster(other), expect('vaultConflict'))
  assert.ok(device.items.has(token))
  assert.equal(device.removed, 0)
  device.forget = async () => { throw Error('OS denied cleanup') }
  await v.setMaster(other)
  assert.equal(v.cleanupWarning, true)
  assert.equal(await v.mode(), 'master')
  v.lock()
  await v.unlock(other)
  assert.deepEqual(v.read(), sample)
})

test('locking while checking a new device key still cleans up the definitely uncommitted OS item', async t => {
  const store = new MemoryCredentials(), device = new FakeDevice()
  const v = new Vault(store, validate, device)
  t.after(() => v.dispose())
  const begun = Promise.withResolvers(), finish = Promise.withResolvers()
  device.beforeRead = async () => { begun.resolve(); await finish.promise }
  const original = device.forget.bind(device)
  device.forget = async (item, signal) => {
    signal.throwIfAborted()
    await original(item)
  }
  const pending = v.createDevice(sample)
  await begun.promise
  v.lock()
  finish.resolve()
  await assert.rejects(pending, expect('vaultLocked'))
  assert.equal(store.writes, 0)
  assert.equal(device.items.size, 0)
  assert.equal(v.cleanupWarning, false)
})

test('cancelled import during device verification or before provider acceptance cannot commit', async t => {
  const store = new MemoryCredentials(), device = new FakeDevice()
  const v = new Vault(store, validate, device)
  t.after(() => v.dispose())
  const first = new AbortController()
  device.beforeRead = signal => { first.abort(); assert.equal(signal.aborted, true) }
  await assert.rejects(v.createDevice(sample, first.signal), expect('cancelled'))
  assert.equal(store.writes, 0)
  assert.equal(device.items.size, 0)
  device.beforeRead = undefined
  await v.createDevice(sample)
  const second = new AbortController()
  store.before = () => second.abort()
  await assert.rejects(v.write({ profiles: [], pins: [] }, second.signal), expect('cancelled'))
  assert.equal(store.writes, 1)
  assert.deepEqual(v.read(), sample)
})

test('two device creators use different slots and clean only the losing staged slot', async t => {
  const store = new MemoryCredentials(), device = new FakeDevice()
  const first = new Vault(store, validate, device), second = new Vault(store, validate, device)
  t.after(() => { first.dispose(); second.dispose() })
  const waiting = Promise.withResolvers(), returned = Promise.withResolvers()
  device.beforeRead = async () => { if (device.recovered === 1) { waiting.resolve(); await returned.promise } }
  const create = first.createDevice(sample)
  await waiting.promise
  await second.createDevice(sample)
  returned.resolve()
  await assert.rejects(create, expect('vaultExists'))
  assert.equal(device.items.size, 1)
  assert.ok(device.items.has(store.record.payload.token))
  assert.equal(device.removed, 1)
  assert.equal(store.writes, 1)
  second.lock()
  await first.unlockDevice()
  assert.deepEqual(first.read(), sample)
})
