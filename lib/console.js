import { randomUUID } from 'node:crypto'
import manifest from '../package.json' with { type: 'json' }
import { StringDecoder } from 'node:string_decoder'
import { isDeepStrictEqual } from 'node:util'
import { DEFAULT_TIMEOUT_SEC, SHELL_INPUT_BYTES, UI_PROTOCOL } from './protocol.js'
import { Link } from './link.js'
import { Vault } from './vault.js'
import { redactor } from './redact.js'
import { PortRules, resolveRoute } from './network.js'
import { check, codeOf, command, credentials, fields, fingerprint, pinKey, SshError, target, timeoutSeconds } from './validation.js'
import { catalogView, changeFolder, copyProfile, findProfile, folderPath, legacyCatalog, mergeBackup, publicProfile, removeMigrated, sameLogin, saveProfile, validateCatalog } from './catalog.js'
import { boundKey, committedPublicKeys, findKey, keyRefOf, keyUpdateSecret, loginSecret, publicCacheId, rememberLogin, removeKey, resolveLogin, saveKey, storedKey } from './keys.js'
import { verifyKeyFile } from './key-file.js'
import { keyDisplayInfo } from './key-kind.js'
import { prepareProfileImport } from './profile-import.js'
import { openDataDir } from './data-dir.js'

const IDLE = 30 * 60 * 1000
const VERSION = manifest.version
const RETRIES = [1000, 3000, 8000, 18000, 30000]
const retryable = new Set(['lost', 'refused', 'dns', 'timedOut', 'proxyConnect', 'busy', 'handshake',
  'hostKeyMismatch', 'kexMismatch', 'cipherMismatch', 'macMismatch', 'compressionMismatch'])
const protectedProfile = p => !!(p.secret || p.keyId || p.network)
// saveProfile shares the secret object only for a retained credential. Compare
// transport policy in the write slot, never cache it on a terminal.
// Forwarding rules already belong to the live terminal. Recovery is global.
const sameBinding = (old, next) => sameLogin(old, next) && old.secret === next.secret && old.keyId === next.keyId &&
  isDeepStrictEqual(old.network?.proxy ?? { type: 'direct' }, next.network?.proxy ?? { type: 'direct' })

function applySettings(data, { timeoutSec, autoReconnect }) {
  data.timeoutSec = timeoutSeconds(timeoutSec)
  // Older clients and the timeout-only agent action omit this user preference.
  if (autoReconnect !== undefined) {
    check(typeof autoReconnect === 'boolean')
    data.autoReconnect = autoReconnect
  }
}
const MAX_LINKS = 16
const MAX_HISTORY = 256 * 1024
const MAX_ITEMS = 1200
const prefix = (text, limit) => new StringDecoder('utf8').write(Buffer.from(text).subarray(0, limit))
const allowedSignals = new Set(['ABRT', 'ALRM', 'FPE', 'HUP', 'ILL', 'INT', 'KILL', 'PIPE', 'QUIT', 'SEGV', 'TERM', 'USR1', 'USR2'])
const requireSession = scope => check(scope.session && scope.session !== 'manager', 'missingAgent')
const matches = (e, scope) => e.session === scope.session && e.peer === scope.peer
const visible = e => ({ terminalId: e.id, name: e.profile.name, target: target(e.profile),
  number: e.number, busy: !!e.executing, since: e.since, state: e.state, generation: e.generation,
  ...(e.interruption ? { interruption: { ...e.interruption } } : {}) })

// This service is kept in the plugin closure, not exposed as a public Remote.
// Only the authenticated UI can unlock, change trust or start an SSH login.
export class SshConsole {
  constructor(domain, agents, store, options = {}) {
    this.domain = domain
    this.agents = agents
    this.vault = new Vault(store, validateCatalog, options.device)
    this.publicKeys = new Map()
    this.publicVersion = 0
    this.openDataDir = options.openDataDir ?? (signal => openDataDir(store, signal))
    this.operations = new AbortController()
    this.retries = options.retries ?? RETRIES
    this.links = new Map()
    this.checking = new Set()
    this.focus = new Map()
    this.recent = new Map()
    this.challenges = new Map()
    this.closing = new Set()
    this.waiters = new Set()
    this.seq = 0
    this.catalogVersion = 0
    this.timeoutSec = DEFAULT_TIMEOUT_SEC
    this.autoReconnect = true
    this.boot = randomUUID()
    this.counter = 0
    this.generation = 0
    this.tail = Promise.resolve()
  }

  async init() {
    try {
      this.mode = await this.vault.mode()
      this.loadError = null
    } catch (error) {
      // A damaged envelope is not an empty catalog. Leave it intact and
      // available for recovery; never offer an overwrite as first-time setup.
      this.mode = 'unavailable'
      this.loadError = codeOf(error)
    }
    this.configured = this.mode !== 'none'
  }
  get revision() { return `${this.boot}:${this.seq}` }
  get unlocked() { return !this.disposed && !!this.owner && this.vault.unlocked }
  assertOwner(scope) {
    check(this.unlocked && this.owner === scope.peer && !scope.life.aborted, 'vaultLocked')
  }
  changed() {
    ++this.seq
    for (const wake of this.waiters) wake()
  }
  catalogSlot(fn) {
    const task = this.tail.then(fn)
    this.tail = task.then(() => {}, () => {})
    return task
  }
  // One serialized durable commit at a time. Re-read inside the write slot;
  // no plaintext pending writes can outlive a lock or apply to a new unlock.
  async update(fn, access, committed) {
    check(this.unlocked, 'vaultLocked')
    check(!this.migrationWarning, 'migrationWarning')
    check(!this.rotating, 'busy')
    const gen = this.generation
    const mode = this.vault.protection
    return this.catalogSlot(async () => {
      check(this.unlocked && gen === this.generation, 'vaultLocked')
      check(!this.rotating && this.vault.protection === mode, 'vaultMode')
      // Approval can expire or the caller can be cancelled while queued.
      // Check again before reading the catalog or starting the commit.
      access?.verify()
      this.writing = true
      try {
        const data = this.vault.read()
        const result = fn(data)
        await this.vault.write(data, access?.signal)
        check(gen === this.generation, 'vaultLocked')
        this.publicKeys = committedPublicKeys(data.keys, this.publicKeys)
        this.timeoutSec = data.timeoutSec
        committed?.(result)
        ++this.catalogVersion
        this.changed()
        return result
      } catch (error) {
        if (error.code === 'vaultConflict') this.lock()
        throw error
      } finally { this.writing = false }
    })
  }

  async cleanupLegacy() {
    try { this.migrationWarning = !!(await removeMigrated(this.domain, this.vault.read())) }
    catch { this.migrationWarning = true }
  }

  async unlock(scope, action, master, signal, initial) {
    check(!this.owner && !this.rotating && !this.disposed, 'busy')
    check(!signal.aborted && !scope.life.aborted, 'cancelled')
    check(!this.loadError, this.loadError)
    const gen = this.generation
    this.rotating = true
    try {
      switch (action) {
        case 'create': await this.vault.create(master, legacyCatalog(this.domain)); break
        case 'createDevice': await this.vault.createDevice(initial ?? legacyCatalog(this.domain), AbortSignal.any([signal, scope.life])); break
        case 'unlockDevice': await this.vault.unlockDevice(); break
        case 'unlock': await this.vault.unlock(master); break
        default: check(false)
      }
      this.mode = this.vault.protection
      this.configured = this.mode !== 'none'
      check(!this.disposed && !scope.life.aborted && !signal.aborted && gen === this.generation, 'cancelled')
      const settings = this.vault.read()
      if (initial) this.publicKeys = committedPublicKeys(initial.keys, this.publicKeys)
      this.timeoutSec = settings.timeoutSec
      this.autoReconnect = settings.autoReconnect
      this.owner = scope.peer
      this.explicitLock = false
      this.ownerLife = scope.life
      this.logout = () => this.lock()
      scope.life.addEventListener('abort', this.logout, { once: true })
      await this.cleanupLegacy()
      this.assertOwner(scope)
      this.changed()
    } catch (e) {
      if (!this.owner) this.vault.lock()
      if (['vaultExists', 'vaultMissing', 'vaultMode'].includes(e.code)) { await this.init(); this.changed() }
      throw e
    } finally { this.rotating = false }
  }

  lock() {
    this.explicitLock = true
    this.operations.abort()
    this.operations = new AbortController()
    this.timeoutSec = DEFAULT_TIMEOUT_SEC
    this.autoReconnect = true
    ++this.generation
    this.ownerLife?.removeEventListener('abort', this.logout)
    this.owner = this.ownerLife = this.logout = undefined
    this.vault.lock()
    this.publicKeys.clear()
    this.challenges.clear()
    this.checking.clear()
    this.focus.clear()
    for (const e of this.links.values()) this.disconnect(e)
    for (const id of this.recent.keys()) this.dropRecent(id)
    this.changed()
  }

  status(scope, full = false) {
    const authorized = this.unlocked && scope.peer === this.owner && !scope.life.aborted
    const base = { version: VERSION, uiProtocol: UI_PROTOCOL, revision: this.revision, configured: this.configured, unlocked: authorized,
      protection: authorized ? this.vault.protection : this.mode,
      catalogVersion: authorized ? this.catalogStamp : null }
    if (!authorized) {
      const legacy = !this.configured && !!(this.domain.table('profiles').size || this.domain.table('pins').size)
      return { ...base, loadError: this.loadError, elsewhere: this.unlocked, legacy,
        canResume: !this.unlocked && !this.explicitLock && (this.mode === 'device' || legacy) }
    }
    const terminals = []
    for (const e of this.links.values()) {
      if (!e.ready || !matches(e, scope)) continue
      terminals.push({ ...visible(e), profileId: e.profile.id, profileRevision: e.profile.revision,
        ...(e.link.keyType && { keyType: e.link.keyType }),
        shellId: e.shell?.ready ? e.shell.id : null,
        route: e.route, retryAt: e.retryAt, attempt: e.attempt, reason: e.reason, reusable: e.reusable,
        forwards: e.ports.list(),
        inputSeq: e.shell?.input ?? 0, lastEvent: e.cursor, focused: this.focus.get(scope.session) === e.id })
    }
    return { ...base, terminals, publicVersion: this.publicVersion,
      connected: [...this.links.values()].filter(e => e.ready).length,
      migrationWarning: !!this.migrationWarning, cleanupWarning: !!this.vault.cleanupWarning,
      ...(full ? catalogView(this.vault.read(), this.publicKeys) : {}) }
  }

  async wait(revision, signal) {
    if (revision !== this.revision || signal.aborted) return
    check(this.waiters.size < 64, 'busy')
    await new Promise(resolve => {
      const done = () => {
        clearTimeout(timer)
        this.waiters.delete(done)
        signal.removeEventListener('abort', done)
        resolve()
      }
      const timer = setTimeout(done, 24000)
      this.waiters.add(done)
      signal.addEventListener('abort', done, { once: true })
    })
  }

  requireUnused(match) {
    for (const e of this.links.values()) check(!match(e.profile), 'inUse')
  }
  publicList() {
    check(this.unlocked, 'vaultLocked')
    const { profiles, folders } = this.vault.read()
    return { profiles: profiles.map(publicProfile), folders, timeoutSec: this.timeoutSec }
  }
  // Only after a durable commit, and only from its exact predecessor. An old
  // tab must stay detached even if the user later restores the same address.
  advanceProfile(previous, saved, compatible) {
    for (const e of this.links.values()) {
      if (e.detached || e.profile.id !== saved.id || e.profile.revision !== previous) continue
      if (compatible) {
        e.profile = publicProfile(saved)
        continue
      }
      e.detached = true
      e.reusable = false
      if (e.state === 'waiting') {
        clearTimeout(e.timer)
        e.retryAt = null
        e.state = 'offline'
      }
      // Invalidate a pending handshake, never an established connection.
      if (!e.ready || e.state === 'reconnecting') e.link.close('stale')
    }
  }
  save(input, options, access) {
    let previous, compatible
    return this.update(data => {
      const old = input?.id && findProfile(data, input)
      if (old && access?.assistant) {
        this.requireUnused(p => p.id === old.id)
        check(!protectedProfile(old), 'userOnly')
      }
      const saved = saveProfile(data, input, options)
      if (old) {
        previous = old.revision
        compatible = options?.mode !== 'passphrase' && sameBinding(old, findProfile(data, saved))
      }
      return saved
    }, access, saved => {
      if (previous) this.advanceProfile(previous, saved, compatible)
    })
  }
  // Expensive parsing happens in a bounded, abortable worker before entering
  // the serialized vault write. Recheck the owner, target and revisions in the
  // write slot as well: the user can switch profiles or lock during validation.
  async verifyKeyChange(scope, body, signal) {
    let secret
    if (body.action === 'connect') {
      secret = storedKey(body.secret)
    } else if (body.action === 'save') {
      if (body.mode === 'replace') secret = storedKey(body.secret)
      else if (body.mode === 'passphrase') {
        const data = this.vault.read(), old = findProfile(data, body.profile)
        check(sameLogin(old, body.profile) && old.keyId, 'credentialBound')
        fields(body.secret, ['passphrase'])
        if (body.secret.passphrase === '') return
        secret = keyUpdateSecret(boundKey(data, old), body.secret)
      }
    } else if (body.action === 'keySave') {
      if (body.id === undefined) secret = storedKey(body.secret)
      else {
        check(body.version === this.catalogStamp, 'stale')
        if (body.secret === undefined && body.passphrase === '') return
        secret = keyUpdateSecret(findKey(this.vault.read(), keyRefOf(body)), body)
      }
    }
    if (!secret) return
    const checkSignal = AbortSignal.any([this.operations.signal, signal, scope.life])
    const info = await verifyKeyFile(secret, checkSignal)
    check(!checkSignal.aborted && !this.disposed, 'cancelled')
    return info
  }

  async fileForVault(scope, body, signal) {
    const { rememberPassphrase, ...args } = body
    const file = body.action === 'keySave' ? body.secret !== undefined :
      body.profile?.auth === 'key' && body.mode === 'replace'
    check(rememberPassphrase === undefined || (file && typeof rememberPassphrase === 'boolean'))
    if (file || body.action === 'keySave' || body.mode === 'passphrase') {
      args.verifiedPublic = await this.verifyKeyChange(scope, args, signal)
      if (body.action === 'keySave' && body.id && !file && !args.verifiedPublic) {
        // Renaming or forgetting a passphrase does not change the key pair.
        args.verifiedPublic = this.publicKeys.get(publicCacheId(body))
      } else if (body.mode === 'passphrase' && !args.verifiedPublic) {
        const data = this.vault.read()
        const key = boundKey(data, findProfile(data, body.profile))
        if (key) args.verifiedPublic = this.publicKeys.get(publicCacheId(key))
      }
    }
    // The existing file password must be used to verify the actual private
    // key even when the user does not want it in the vault or backup.
    if (file) args.secret = storedKey(body.secret, rememberPassphrase === true)
    return args
  }

  keyChanges(changes) {
    for (const { previous, id } of changes) this.advanceProfile(previous, { id }, false)
  }

  // The full public line is only returned to a local owner on explicit request.
  // Never run a KDF while listing the catalog, or keep a private key in cache.
  async viewPublicKey(scope, body, signal, access) {
    const checkCurrent = async () => {
      access.verify()
      check(!this.rotating && !this.writing, 'busy')
      check(this.catalogStamp === body.version, 'stale')
      await this.vault.assertCurrent()
      access.verify()
      check(!this.rotating && this.catalogStamp === body.version, 'stale')
    }
    const item = await this.catalogSlot(async () => {
      await checkCurrent()
      return findKey(this.vault.read(), keyRefOf(body))
    })
    access.verify()
    const token = publicCacheId(item)
    const cached = this.publicKeys.get(token)
    if (cached) return cached
    const { verifyPoint, ...hint } = keyDisplayInfo(item.secret.privateKey)
    let info = hint
    if (!hint.publicKey || verifyPoint) {
      const secret = body.passphrase === undefined ? item.secret : { privateKey: item.secret.privateKey, passphrase: body.passphrase }
      info = await verifyKeyFile(secret, AbortSignal.any([signal, scope.life, this.operations.signal]))
    }
    return this.catalogSlot(async () => {
      await checkCurrent()
      this.publicKeys.set(token, info)
      if (!hint.publicKey) { ++this.publicVersion; this.changed() }
      return info
    })
  }

  async manageKey(body, access) {
    const result = await this.update(data => {
      if (body.id !== undefined || body.action === 'keyRemove') check(body.version === this.catalogStamp, 'stale')
      if (body.action === 'keyRemove') {
        removeKey(data, keyRefOf(body))
        return { changes: [] }
      }
      return saveKey(data, body)
    }, access, result => this.keyChanges(result.changes))
    return result.selectedKey ? { selectedKey: result.selectedKey, reusedKey: result.reusedKey } : {}
  }
  remove(ref, access) {
    return this.update(data => {
      const p = findProfile(data, ref)
      this.requireUnused(r => r.id === p.id)
      if (access?.assistant) check(!protectedProfile(p), 'userOnly')
      data.profiles.splice(data.profiles.indexOf(p), 1)
      return { removed: p.id }
    }, access)
  }
  get catalogStamp() { return `${this.boot}:${this.generation}:${this.catalogVersion}` }
  setDefaults(settings, version, access) {
    if (access?.assistant) check(settings.autoReconnect === undefined, 'userOnly')
    return this.update(data => {
      check(version === this.catalogStamp, 'stale')
      applySettings(data, settings)
      return { timeoutSec: data.timeoutSec }
    }, access, () => {
      if (settings.autoReconnect === undefined) return
      this.autoReconnect = settings.autoReconnect
      if (this.autoReconnect) return
      // Apply only after the durable write. Do not interrupt established
      // transports, manual reconnects or commands in any conversation.
      for (const e of this.links.values()) {
        if (e.state === 'waiting') {
          clearTimeout(e.timer)
          e.retryAt = null
          e.state = 'offline'
        } else if (e.state === 'reconnecting') e.autoRetry?.abort()
      }
    })
  }
  organize(action, ref, { to, version, name, includeCredentials = false }, access) {
    return this.update(data => {
      check(version === this.catalogStamp, 'stale')
      const p = findProfile(data, ref)
      if (access?.assistant) check(!protectedProfile(p) && !includeCredentials, 'userOnly')
      const folder = folderPath(to)
      check(!folder || data.folders.includes(folder), 'badFolder')
      if (action === 'copy') return copyProfile(data, p, folder, name, includeCredentials)
      check(action === 'move' && name === undefined && !includeCredentials)
      check(p.folder !== folder, 'sameFolder')
      if (access?.assistant) for (const e of this.links.values()) {
        if (e.profile.id === p.id) check(e.ready && e.state !== 'reconnecting' && e.profile.revision === p.revision, 'busy')
      }
      p.folder = folder
      p.revision = randomUUID()
      return publicProfile(p)
    }, access, saved => {
      if (action === 'move') this.advanceProfile(ref.revision, saved, true)
    })
  }
  folder(from, to, version, access) {
    let changes
    return this.update(data => {
      if (version !== undefined) check(version === this.catalogStamp, 'stale')
      const inside = p => p.folder === from || p.folder.startsWith(from + '/')
      if (access?.assistant && from) check(!data.profiles.some(p => protectedProfile(p) && inside(p)), 'userOnly')
      if (from && (access?.assistant || !to)) {
        const ids = new Set(data.profiles.filter(inside).map(p => p.id))
        this.requireUnused(p => ids.has(p.id) || inside(p))
      }
      changes = changeFolder(data, from, to)
      return { from, to, changed: true }
    }, access, () => {
      for (const { previous, saved } of changes) this.advanceProfile(previous, saved, true)
    })
  }
  trust(scope, body) {
    return this.update(data => {
      const p = findProfile(data, body)
      const proof = this.challenges.get(body.token)
      const key = pinKey(p)
      check(proof && matches(proof, scope) && proof.key === key && proof.revision === p.revision &&
        proof.pin === body.pin && proof.expires > Date.now(), 'expired')
      check(!data.pins[key], 'stale')
      this.invalidate(key)
      data.pins[key] = fingerprint(proof.pin)
    })
  }
  invalidate(key) {
    for (const [token, proof] of this.challenges) {
      if (proof.key === key || proof.expires <= Date.now()) this.challenges.delete(token)
    }
  }
  forget(body) {
    return this.update(data => {
      const p = findProfile(data, body)
      const key = pinKey(p)
      check(body.confirmHost === p.host && fingerprint(body.pin) === data.pins[key], 'stale')
      this.requireUnused(r => r.id === p.id || pinKey(r) === key)
      this.invalidate(key)
      delete data.pins[key]
    })
  }

  // No command, trust or output is routed via an implicit last target.
  active(scope, id) {
    this.assertOwner(scope)
    const e = this.links.get(id)
    check(e?.ready && matches(e, scope), 'notConnected')
    return e
  }
  online(scope, body) {
    const e = this.active(scope, body.terminalId)
    this.checkGeneration(e, body.generation)
    return e
  }
  checkGeneration(e, generation) {
    check(e.state === 'online' && !e.link.closed, 'notConnected')
    check((generation === undefined && e.generation === 1) || generation === e.generation, 'staleGeneration')
  }
  shared(agent, id) {
    const e = this.links.get(id)
    return this.unlocked && e?.ready && e.agent === agent && e.session === agent.id &&
      e.peer === this.owner && this.agents.get(agent.id) === agent ? e : undefined
  }
  forAgent(agent) {
    const terminals = []
    for (const e of this.links.values()) {
      if (this.shared(agent, e.id)) terminals.push({ ...visible(e), focused: this.focus.get(agent.id) === e.id })
    }
    return { version: VERSION, terminals, focused: terminals.find(t => t.focused)?.terminalId ?? null }
  }
  // DSH records changes at the next model step, including after compaction.
  // This does not start a new turn, and never interpolates untrusted content.
  context(session) {
    if (!session || !this.unlocked) return ''
    const agent = this.agents.get(session.id)
    if (!agent || agent.session !== session) return ''
    const notices = []
    for (const e of this.links.values()) {
      if (!e.interruption || !this.shared(agent, e.id)) continue
      const { at, generation, outcomeUnknown, shellLost } = e.interruption
      notices.push(`#${e.number} ${e.id}: generation ${generation} disconnected at ${new Date(at).toISOString()}; now ${e.state} generation ${e.generation}.` +
        (shellLost ? ' Previous interactive shell and working state lost.' : '') +
        (outcomeUnknown ? ' An in-flight command may have run. Its outcome is UNKNOWN. Verify remote state before any retry.' : ''))
    }
    return notices.length ? `SSH connection change in this chat. Refresh ssh_remote status before acting. Never assume previous shell state or replay a command automatically.\n${notices.join('\n')}` : ''
  }
  attach(agent) {
    for (const e of this.links.values()) {
      if (e.session === agent.id && !e.agent) e.agent = agent
    }
    this.changed()
  }
  idle(e) {
    clearTimeout(e.idle)
    if (!e.executing && !e.ending && this.links.get(e.id) === e) e.idle = setTimeout(() => this.disconnect(e, 'idle'), IDLE)
  }
  append(e, kind, text = '', attributes = {}) {
    const event = { seq: ++e.cursor, time: Date.now(), kind, text, ...attributes }
    e.events.push(event)
    e.bytes += text.length
    while (e.events.length > MAX_ITEMS || e.bytes > MAX_HISTORY) e.bytes -= e.events.shift().text.length
    this.changed()
  }
  // A logical tab can span several SSH connections. Worker callbacks are
  // fenced by object identity as well as by the visible generation number.
  newLink(e) {
    const link = new Link(code => {
      this.closing.add(link.termination)
      link.termination.finally(() => this.closing.delete(link.termination))
      if (this.links.get(e.id) !== e || link !== e.link || e.ending) return
      if (e.state === 'reconnecting') return // handled by resume's await
      if (!e.ready || !['lost', 'worker', 'changed'].includes(code)) return this.finish(e, code)
      this.interrupted(e, code)
    })
    return link
  }
  disconnect(e, code = 'cancelled') {
    if (e.ending) return e.link.termination
    this.finish(e, code)
    return e.link.close(code)
  }
  finish(e, code) {
    if (e.ending) return
    e.ending = true
    e.life.abort()
    clearTimeout(e.timer)
    clearTimeout(e.idle)
    e.ports?.detach()
    e.mask?.dispose()
    this.links.delete(e.id)
    if (this.focus.get(e.session) === e.id) {
      const next = [...this.links.values()].find(other => other.ready && matches(other, e))
      if (next) this.focus.set(e.session, next.id)
      else this.focus.delete(e.session)
    }
    if (this.unlocked && e.ready && !e.released) {
      this.append(e, 'closed', '', { code: code ?? 'lost' })
      // Keep only the one-shot activity log, never a shell transcript, briefly
      // so a stopped/timed-out execution remains legible to its initiating UI.
      if (this.recent.size >= 16) this.dropRecent(this.recent.keys().next().value)
      const timer = setTimeout(() => this.dropRecent(e.id), 120000)
      timer.unref?.()
      this.recent.set(e.id, { peer: e.peer, session: e.session, events: e.events, cursor: e.cursor, timer })
    }
    this.changed()
  }

  interrupted(e, code) {
    const prior = e.interruption
    e.interruption = {
      generation: e.generation, at: Date.now(),
      outcomeUnknown: !!e.executing || !!prior?.outcomeUnknown,
      shellLost: !!e.shell || !!prior?.shellLost,
      ...(e.executing || prior?.runId ? { runId: e.executing || prior.runId } : {}),
    }
    e.shell = null
    e.ports.detach()
    e.mask?.dispose()
    e.mask = null
    e.reason = code
    e.state = 'offline'
    this.append(e, 'interrupted', '', { ...e.interruption, code })
    this.idle(e)
    // Bound reconnect storms even if a peer accepts then immediately drops.
    if (Date.now() - e.since > 60000) e.attempt = 0
    if (e.reusable && code === 'lost') this.scheduleRetry(e)
  }

  scheduleRetry(e) {
    if (!this.autoReconnect || !this.unlocked || e.ending || e.detached || e.attempt >= this.retries.length) return
    const delay = this.retries[e.attempt++]
    e.state = 'waiting'
    e.retryAt = Date.now() + delay
    clearTimeout(e.timer)
    e.timer = setTimeout(() => {
      if (!this.autoReconnect || e.ending || e.state !== 'waiting') return
      const retry = e.autoRetry = new AbortController()
      this.resume(e, null, retry.signal).catch(() => {}).finally(() => {
        if (e.autoRetry === retry) e.autoRetry = undefined
      }) // status and log carry the failure
    }, delay)
    this.changed()
  }

  async resume(e, manual, signal) {
    check(this.unlocked && this.links.get(e.id) === e && !e.ending && !signal.aborted, 'notConnected')
    check(e.state === 'offline' || e.state === 'waiting', 'busy')
    check(e.reason !== 'changed', 'changed')
    check(!e.detached, 'stale')
    if (manual) {
      check(manual.generation === e.generation, 'staleGeneration')
      e.attempt = 0
    }
    clearTimeout(e.timer)
    e.retryAt = null
    e.state = 'reconnecting'
    this.changed()
    const request = AbortSignal.any([signal, e.life.signal])
    const checkAlive = () => {
      check(!request.aborted && !e.ending && this.unlocked && this.links.get(e.id) === e &&
        this.owner === e.peer && (!e.agent || this.agents.get(e.session) === e.agent), 'cancelled')
      check(!e.detached, 'stale')
    }
    let next
    try {
      await e.link.termination
      // A scheduled retry racing a metadata edit waits for its commit rather
      // than consuming the retry on a busy vault. Never queue network I/O.
      const { p, saved } = await this.catalogSlot(async () => {
        checkAlive()
        check(!this.rotating, 'busy')
        await this.vault.assertCurrent()
        checkAlive()
        const data = this.vault.read()
        const item = findProfile(data, e.profile)
        check(data.pins[pinKey(item)] === e.pin && sameLogin(item, e.profile), 'stale')
        return { p: item, saved: loginSecret(data, item) }
      })
      checkAlive()
      let secret
      if (manual?.secret !== undefined) secret = credentials(p.auth, manual.secret)
      else if (manual?.passphrase !== undefined && p.auth === 'key' && saved) {
        secret = credentials('key', { privateKey: saved.privateKey, passphrase: manual.passphrase })
      } else if (e.reusable) secret = saved
      check(secret, 'needSecret')
      const proxy = await resolveRoute(p.network, p, request)
      checkAlive()
      next = this.newLink(e)
      e.link = next
      await next.open(e.profile, e.pin, secret, request, proxy)
      checkAlive()
      await e.ports.attach(next)
      checkAlive()
      check(!next.closed, 'lost')
      e.mask = redactor(secret)
      if (manual?.secret || manual?.passphrase !== undefined) e.reusable = false
      e.generation++
      e.since = Date.now()
      e.route = proxy.type
      e.reason = null
      e.state = 'online'
      this.idle(e)
      this.append(e, 'restored', '', { generation: e.generation, outcomeUnknown: e.interruption.outcomeUnknown })
    } catch (error) {
      if (next) await next.close()
      if (!e.ending) {
        e.ports.detach()
        e.state = 'offline'
        e.reason = codeOf(error)
        if (['authFailed', 'badKey'].includes(e.reason)) e.reusable = false
        this.append(e, 'retryFailed', '', { code: e.reason })
        if (e.reason === 'vaultConflict') this.lock()
        else if (!manual && !request.aborted && retryable.has(e.reason)) this.scheduleRetry(e)
      }
      throw error
    }
  }

  async forward(e, action, body) {
    this.checkGeneration(e, body.generation)
    const item = action === 'forwardAdd' ? e.ports.add(body.rule) : e.ports.items.get(body.id)
    check(item, 'forwardClosed')
    await e.ports.set(item.id, action !== 'forwardStop')
    this.idle(e)
  }
  dropRecent(id) {
    clearTimeout(this.recent.get(id)?.timer)
    this.recent.delete(id)
  }

  // Create long-lived callbacks outside the frame that handles login material.
  reserve(e) {
    check(!this.links.has(e.id) && !this.recent.has(e.id), 'busy')
    e.link = this.newLink(e)
    this.links.set(e.id, e)
  }

  rulesFor(e, rules) {
    return new PortRules(rules, () => this.changed(), () => this.idle(e))
  }

  async open(scope, body, probe, signal) {
    requireSession(scope)
    this.assertOwner(scope)
    check(!this.migrationWarning, 'migrationWarning')
    check(!this.writing && !this.rotating, 'busy')
    const reservation = { session: scope.session, agent: this.agents.get(scope.session) }
    const protection = this.vault.protection
    check(this.checking.size < MAX_LINKS, 'limit')
    this.checking.add(reservation)
    try {
      await this.vault.assertCurrent()
      check(this.checking.has(reservation) && (!reservation.agent || this.agents.get(scope.session) === reservation.agent), 'cancelled')
    }
    catch (error) { if (error.code === 'vaultConflict') this.lock(); throw error }
    finally { this.checking.delete(reservation) }
    this.assertOwner(scope)
    check(this.vault.protection === protection, 'vaultMode')
    check(!this.writing && !this.rotating, 'busy')
    check(!signal.aborted, 'cancelled')
    check(this.links.size < MAX_LINKS, 'limit')
    const data = this.vault.read()
    const p = findProfile(data, body)
    const pin = data.pins[pinKey(p)]
    check(probe ? !pin : pin && body.pin === pin, 'stale')
    // Remembering a login must not overwrite another tab's reconnect secret.
    // Detached tabs have no access to this revision's credentials.
    if (!probe) for (const other of this.links.values()) {
      if (other.profile.id === p.id && !other.detached && (body.remember === true || other.storingSecret)) throw new SshError('rememberBusy')
    }
    const rememberShared = body.keyRef !== undefined && body.remember === true &&
      body.rememberPassphrase === true && !!body.passphrase
    if (rememberShared) check(body.version === this.catalogStamp, 'stale')
    const secret = probe ? undefined : resolveLogin(data, p, body)
    if (!probe) check(secret, 'needSecret')
    const e = { id: 'T-' + randomUUID().replaceAll('-', '').slice(0, 12), profile: publicProfile(p),
      peer: scope.peer, session: scope.session, agent: this.agents.get(scope.session),
      since: Date.now(), events: [], cursor: 0, bytes: 0, life: new AbortController(),
      state: 'connecting', generation: 1, attempt: 0, pin,
      storingSecret: body.remember === true,
      reusable: body.secret === undefined && body.passphrase === undefined && body.keyRef === undefined && !!secret }
    this.reserve(e)
    try {
      const request = AbortSignal.any([signal, e.life.signal])
      const proxy = await resolveRoute(p.network, p, request)
      this.assertOwner(scope)
      check(!request.aborted && !e.ending, 'cancelled')
      const observed = await e.link.open(e.profile, pin, secret, request, proxy)
      this.assertOwner(scope)
      check(!signal.aborted && !e.link.closed, 'cancelled')
      if (probe) {
        const proof = { token: randomUUID(), pin: fingerprint(observed) }
        if (this.challenges.size >= 64) this.challenges.delete(this.challenges.keys().next().value)
        this.challenges.set(proof.token, { ...proof, peer: scope.peer, session: scope.session,
          key: pinKey(p), revision: p.revision, expires: Date.now() + 120000 })
        return proof
      }
      await this.update(current => {
        check(this.vault.protection === protection, 'vaultMode')
        // A metadata edit during login may have advanced this reservation.
        // An incompatible edit invalidates it, including any Remember write.
        const item = findProfile(current, e.profile)
        check(!request.aborted, 'cancelled')
        check(!e.detached && sameLogin(item, p) && current.pins[pinKey(item)] === pin && !e.link.closed, 'stale')
        if (rememberShared) check(body.version === this.catalogStamp, 'stale')
        // A manual selection may be different from the profile's default key.
        const chosenKey = body.keyRef !== undefined ? findKey(current, body.keyRef) : boundKey(current, item)
        item.lastUsed = Date.now()
        if (body.remember === true) {
          const verifiedPublic = !body.secret && chosenKey ? this.publicKeys.get(publicCacheId(chosenKey)) : body.verifiedPublic
          return rememberLogin(current, item, { ...body, verifiedPublic }, secret)
        }
        return { revision: item.revision, changes: [], reusable: e.reusable }
      }, undefined, result => {
        e.profile.revision = result.revision
        e.reusable = result.reusable
        this.keyChanges(result.changes)
      })
      this.assertOwner(scope)
      check(!signal.aborted && !e.link.closed, 'cancelled')
      e.route = proxy.type
      e.ports = this.rulesFor(e, p.network?.forwards)
      await e.ports.attach(e.link)
      check(!request.aborted && !e.link.closed, 'cancelled')
      e.mask = redactor(secret)
      e.state = 'online'
      e.storingSecret = false
      // Only the authenticated owner UI can establish this logical terminal.
      e.ownerInitiated = true
      e.ready = true
      e.number = ++this.counter
      this.focus.set(e.session, e.id)
      this.idle(e)
      this.append(e, 'connected')
      return { terminalId: e.id }
    } finally {
      if (!e.ready) await e.link.close()
    }
  }

  // UI reads only its own bounded session stream, using a monotonic cursor.
  // AI tool results never borrow this journal, or manual shell input/output.
  async events(scope, body, signal) {
    const { terminalId, after = 0, shellId } = body
    check(Number.isSafeInteger(after) && after >= 0)
    const read = () => {
      this.assertOwner(scope)
      const e = this.links.get(terminalId) ?? this.recent.get(terminalId)
      check(e && matches(e, scope), 'notConnected')
      if (!shellId) return e
      check(e.shell?.id === shellId, 'shellClosed')
      return e.shell
    }
    let src = read()
    if (src.cursor === after && !src.ended && this.links.has(terminalId) && !body.initial) {
      await this.wait(this.revision, signal)
      src = read()
    }
    const rows = src.events.filter(line => line.seq > after)
    return { cursor: src.cursor, lost: (rows[0]?.seq ?? 1) > after + 1,
      ...(shellId ? { inputSeq: src.input } : {}),
      events: rows, closed: !this.links.has(terminalId) || !!src.ended }
  }

  async execute(e, input, signal, source, authorization) {
    check(this.unlocked && e.ready && this.links.get(e.id) === e && !signal.aborted, 'notConnected')
    this.checkGeneration(e, input.generation)
    check(!e.executing && !e.link.busy, 'busy')
    const task = command(input, this.timeoutSec)
    const transport = e.link
    const runId = randomUUID()
    e.executing = runId
    clearTimeout(e.idle)
    this.append(e, 'command', task.command, { source, runId, ...(source === 'ai' ? { authorization } : {}) })
    try {
      const result = await transport.run(task, signal, message => {
        if (message.stdout) this.append(e, 'stdout', message.stdout)
        if (message.stderr) this.append(e, 'stderr', message.stderr)
      })
      const { exitCode, durationMs, truncated } = result
      const name = result.signal?.replace(/^SIG/, '')
      const exitSignal = allowedSignals.has(name) ? 'SIG' + name : null
      this.append(e, 'exit', '', { exitCode, signal: exitSignal, durationMs, truncated })
      if (source === 'ai') {
        // An untrusted password-authenticated server knows the submitted login
        // password. Redact literal echoes and common private-key blocks, and
        // return only this task's bounded text, never the manual channel.
        check(this.unlocked && this.links.get(e.id) === e, 'notConnected')
        const stdout = e.mask.scrub(result.stdout), stderr = e.mask.scrub(result.stderr)
        const rest = Math.max(0, 24576 - Buffer.byteLength(stdout))
        return { exitCode, signal: exitSignal, durationMs,
          truncated: truncated || Buffer.byteLength(stdout) + Buffer.byteLength(stderr) > 24576,
          stdout: prefix(stdout, 24576), stderr: prefix(stderr, rest) }
      }
      return { exitCode, signal: exitSignal, durationMs, truncated }
    } catch (error) {
      if (!transport.closed) this.append(e, 'error', '', { code: codeOf(error) })
      if (e.interruption?.runId === runId) throw new SshError('outcomeUnknown')
      throw error
    } finally {
      e.executing = null
      this.idle(e)
      this.changed()
    }
  }

  async shell(scope, body, signal) {
    const e = this.online(scope, body)
    const { cols, rows } = body
    const size = { cols, rows }
    if (body.action === 'shellOpen') {
      check(!e.shell || e.shell.ended, 'shellBusy')
      const sh = { id: randomUUID(), events: [], cursor: 0, bytes: 0, input: 0 }
      e.shell = sh
      try {
        await e.link.openShell(size, signal, text => {
          if (e.shell !== sh || sh.ended || e.link.closed) return
          this.append(sh, 'pty', text.slice(-MAX_HISTORY))
        }, () => {
          sh.ended = true
          sh.ready = false
          this.changed()
        })
        check(e.shell === sh && !sh.ended && !e.link.closed, 'shellClosed')
        sh.ready = true
        this.idle(e)
        this.changed()
        return { shellId: sh.id }
      } catch (error) { if (e.shell === sh) e.shell = null; throw error }
    }
    const sh = e.shell
    check(sh?.ready && sh.id === body.shellId, 'shellClosed')
    if (body.action === 'shellInput') {
      check(typeof body.text === 'string' && Buffer.byteLength(body.text) <= SHELL_INPUT_BYTES, 'tooLarge')
      check(body.inputSeq === sh.input, 'staleInput')
      // Reserve the sequence synchronously, but let the worker's write
      // acknowledgement pace the next frame when the SSH window fills.
      const written = e.link.shellInput(body.text)
      sh.input++
      this.idle(e)
      await written
    } else if (body.action === 'shellResize') e.link.shellResize(size)
    else {
      e.link.closeShell()
      e.shell = null
      this.changed()
    }
    return { ok: true }
  }

  async dispatch(scope, body, signal) {
    check(!this.disposed && !signal.aborted && !scope.life.aborted, 'cancelled')
    const only = (...keys) => fields(body, ['session', 'action', 'expectedProtection', ...keys])
    const ref = ['id', 'revision']
    const { action, terminalId } = body
    if (action === 'status' || action === 'list') {
      only()
      if (action === 'list' && this.loadError && !this.unlocked) await this.init()
      return this.status(scope, action === 'list')
    }
    if (action === 'watch') {
      only('revision')
      await this.wait(body.revision, signal)
      return this.status(scope)
    }
    if (action === 'openDataDir') {
      only()
      // The route has already required an interactive local owner. The user
      // may open the containing folder even before their first vault write.
      check(!this.owner || this.owner === scope.peer, 'elsewhere')
      await this.openDataDir(AbortSignal.any([signal, scope.life, this.operations.signal]))
      return { opened: true }
    }
    // Only a user opening an SSH surface requests this. Passive composer
    // subscriptions, watches and Agent calls must not touch OS secrets.
    if (action === 'enter') {
      only()
      const state = this.status(scope)
      if (state.canResume) await this.unlock(scope, state.legacy ? 'createDevice' : 'unlockDevice', undefined, signal)
      return this.status(scope, true)
    }
    if (['create', 'unlock', 'createDevice', 'unlockDevice'].includes(action)) {
      if (action === 'create' || action === 'unlock') only('master')
      else only()
      await this.unlock(scope, action, body.master, signal)
      return this.status(scope, true)
    }
    // A draft is user-provided and never an implicit reference to a vault key.
    // Permit this local check before the first save without creating a vault.
    if (action === 'previewPublicKey') {
      only('secret')
      if (body.expectedProtection === 'none') check(!this.configured && !this.owner && !this.rotating, 'vaultMode')
      else {
        this.assertOwner(scope)
        check(body.expectedProtection === this.vault.protection, 'vaultMode')
      }
      const request = AbortSignal.any([signal, scope.life, this.operations.signal])
      const info = await verifyKeyFile(body.secret, request)
      check(!request.aborted, 'cancelled')
      check(body.expectedProtection === this.vault.protection, 'vaultMode')
      return info
    }
    // The empty page is usable before a vault exists. Validate the first
    // change, then commit it with the device key in one compare-and-swap.
    const prepareImport = () => {
      only('version', 'items', 'xshellMaster')
      return prepareProfileImport(body, AbortSignal.any([this.operations.signal, signal, scope.life]))
    }
    if (body.expectedProtection === 'none' && ['save', 'keySave', 'folder', 'import', 'importProfiles', 'settings'].includes(action)) {
      check(!this.configured && !this.owner && !this.rotating, 'vaultMode')
      const first = legacyCatalog(this.domain)
      check(!first.profiles.length && !Object.keys(first.pins).length, 'stale')
      let result
      if (action === 'save') {
        only('profile', 'mode', 'secret', 'network', 'keyRef', 'keyName', 'rememberPassphrase')
        check(body.mode !== 'passphrase' && body.mode !== 'useKey', 'credentialBound')
        const item = saveProfile(first, body.profile, await this.fileForVault(scope, body, signal))
        result = { selected: item.id, selectedRevision: item.revision }
      } else if (action === 'keySave') {
        only('name', 'secret', 'rememberPassphrase')
        const { selectedKey } = saveKey(first, await this.fileForVault(scope, body, signal))
        result = { selectedKey, reusedKey: false }
      } else if (action === 'settings') {
        only('timeoutSec', 'autoReconnect', 'version')
        check(body.version === null, 'stale')
        applySettings(first, body)
      } else if (action === 'folder') {
        only('from', 'to', 'version')
        check(body.from === '' && body.version == null, 'stale')
        changeFolder(first, '', body.to)
      } else if (action === 'importProfiles') {
        check(body.version === null, 'stale')
        const apply = await prepareImport()
        result = apply(first)
      } else {
        only('backup', 'master')
        result = mergeBackup(first, await this.vault.decode(body.backup, body.master))
        check(!this.configured && !this.owner, 'vaultMode')
      }
      check(!this.configured && !this.owner && !this.rotating, 'vaultMode')
      await this.unlock(scope, 'createDevice', undefined, signal, first)
      return { ...this.status(scope, true), ...result }
    }
    this.assertOwner(scope)
    if (body.expectedProtection !== undefined) check(this.vault.protection === body.expectedProtection, 'vaultMode')
    const epoch = this.generation, protection = this.vault.protection
    const access = { signal, verify: () => {
      this.assertOwner(scope)
      check(epoch === this.generation && !signal.aborted, 'cancelled')
      check(this.vault.protection === protection, 'vaultMode')
    } }
    let extra
    try {
      switch (action) {
        case 'lock': only(); this.lock(); break
        case 'viewPublicKey': {
          only(...ref, 'version', 'passphrase')
          check(body.expectedProtection === protection, 'vaultMode')
          return await this.viewPublicKey(scope, body, signal, access)
        }
        case 'revealPassword': {
          // Owner-only, single-profile read. This is never a status update or
          // an agent action. Check the encrypted record under its write lock.
          only(...ref, 'version')
          check(body.expectedProtection === protection, 'vaultMode')
          return await this.catalogSlot(async () => {
            access.verify()
            check(!this.rotating && !this.writing, 'busy')
            check(body.version === this.catalogStamp, 'stale')
            await this.vault.assertCurrent()
            access.verify()
            check(!this.rotating && body.version === this.catalogStamp, 'stale')
            const p = findProfile(this.vault.read(), body)
            check(p.auth === 'password' && !!p.secret?.password, 'needSecret')
            return p.secret.password
          })
        }
        case 'change': case 'setMaster': case 'useDevice': {
          only('master', 'next')
          check(!this.rotating && !this.writing && !this.checking.size &&
            ![...this.links.values()].some(e => !e.ready || e.state === 'reconnecting'), 'busy')
          this.rotating = true
          try {
            if (action === 'change') await this.vault.change(body.master, body.next)
            else if (action === 'setMaster') await this.vault.setMaster(body.next)
            else await this.vault.useDevice(body.master)
            this.assertOwner(scope)
            this.mode = this.vault.protection
            this.configured = true
            // Invalidate previews and approvals even on master-to-master rotation.
            ++this.catalogVersion
            await this.cleanupLegacy()
          } finally { this.rotating = false }
          this.changed(); break
        }
        case 'export': only('backupPassword'); return { backup: await this.vault.export(body.backupPassword) }
        case 'importProfiles': {
          check(body.expectedProtection === protection, 'vaultMode')
          check(body.version === this.catalogStamp, 'stale')
          const apply = await prepareImport()
          extra = await this.update(data => {
            check(body.version === this.catalogStamp, 'stale')
            return apply(data)
          }, access); break
        }
        case 'import': {
          only('backup', 'master')
          const incoming = await this.vault.decode(body.backup, body.master)
          this.assertOwner(scope)
          if (body.expectedProtection !== undefined) check(this.vault.protection === body.expectedProtection, 'vaultMode')
          check(!signal.aborted, 'cancelled')
          extra = await this.update(data => mergeBackup(data, incoming), access); break
        }
        case 'save': {
          only('profile', 'mode', 'secret', 'network', 'keyRef', 'keyName', 'rememberPassphrase')
          const options = await this.fileForVault(scope, body, signal)
          const saved = await this.save(body.profile, options, access)
          extra = { selected: saved.id, selectedRevision: saved.revision }; break
        }
        case 'keySave': case 'keyRemove': {
          if (action === 'keySave') only(...ref, 'version', 'name', 'secret', 'passphrase', 'rememberPassphrase')
          else only(...ref, 'version')
          check(body.expectedProtection === protection, 'vaultMode')
          const args = action === 'keySave' ? await this.fileForVault(scope, body, signal) : body
          extra = await this.manageKey(args, access); break
        }
        case 'remove': only(...ref); await this.remove(body, access); break
        case 'settings': only('timeoutSec', 'autoReconnect', 'version'); await this.setDefaults(body, body.version, access); break
        case 'copy': case 'move': {
          only(...ref, 'to', 'version', ...(action === 'copy' ? ['name', 'includeCredentials'] : []))
          const saved = await this.organize(action, body, body, access)
          extra = { selected: saved.id }; break
        }
        case 'folder': only('from', 'to', 'version'); await this.folder(body.from, body.to, body.version, access); break
        case 'probe': only(...ref); return this.open(scope, body, true, signal)
        case 'trust': only(...ref, 'token', 'pin'); await this.trust(scope, body); break
        case 'forget': only(...ref, 'pin', 'confirmHost'); await this.forget(body); break
        case 'connect': {
          only(...ref, 'pin', 'secret', 'passphrase', 'remember', 'keyRef', 'keyName', 'rememberPassphrase', 'version')
          check(body.remember === undefined || typeof body.remember === 'boolean')
          // Remembered file logins must pass the same import checks as the
          // editor, even when the server would accept an unchecked first key.
          if (body.remember && body.secret?.privateKey !== undefined) {
            const item = findProfile(this.vault.read(), body)
            check(item.auth === 'key' && !body.keyRef && body.passphrase === undefined)
            body = { ...body, verifiedPublic: await this.verifyKeyChange(scope, body, signal) }
            access.verify()
          }
          extra = await this.open(scope, body, false, signal); break
        }
        case 'select': {
          only('terminalId')
          this.active(scope, terminalId)
          this.focus.set(scope.session, terminalId)
          this.changed(); break
        }
        case 'events': only('terminalId', 'after', 'shellId', 'initial'); return this.events(scope, body, signal)
        case 'disconnect': {
          only('terminalId', 'generation')
          const e = this.active(scope, terminalId)
          check((body.generation === undefined && e.generation === 1) || body.generation === e.generation, 'staleGeneration')
          await this.disconnect(e); break
        }
        case 'reconnect': {
          only('terminalId', 'generation', 'secret', 'passphrase')
          await this.resume(this.active(scope, terminalId), body, signal); break
        }
        case 'forwardAdd': case 'forwardStart': case 'forwardStop': {
          only('terminalId', 'generation', 'id', 'rule')
          await this.forward(this.online(scope, body), action, body); break
        }
        case 'exec': only('terminalId', 'generation', 'command', 'timeoutSec'); return this.execute(this.online(scope, body), body, signal, 'user')
        case 'shellOpen': case 'shellInput': case 'shellResize': case 'shellClose':
          only('terminalId', 'generation', 'shellId', 'cols', 'rows', 'text', 'inputSeq'); return this.shell(scope, body, signal)
        default: check(false)
      }
      return { ...this.status(scope, true), ...extra }
    } catch (error) {
      if (error.code === 'vaultConflict') this.lock()
      throw error
    }
  }

  release(session) {
    for (const pending of this.checking) if (pending.session === session) this.checking.delete(pending)
    for (const [key, proof] of this.challenges) if (proof.session === session) this.challenges.delete(key)
    for (const e of this.links.values()) if (e.session === session) { e.released = true; this.disconnect(e) }
    for (const [id, e] of this.recent) if (e.session === session) this.dropRecent(id)
    this.focus.delete(session)
  }
  async dispose() {
    this.disposed = true
    this.lock()
    this.vault.dispose()
    await this.tail
    await Promise.allSettled(this.closing)
    await this.domain.close()
  }
}
