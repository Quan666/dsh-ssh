import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { connect as tcpConnect, createServer as tcpServer } from 'node:net'
import { fixture } from './fixture.js'
import { parseImportSources, importRows, importMode, importPayload } from '../ui/import-model.js'
import { createShellInputs } from '../ui/shell-input.js'
import { SshConsole } from '../lib/console.js'
import { Vault } from '../lib/vault.js'
import { keyFileInfo, publicKeyPreview } from '../lib/key-kind.js'
import { sshTool } from '../lib/tool.js'
import { route } from '../lib/route.js'
import { compatibleHost, RPC_PATH, SHELL_INPUT_BYTES, UI_PROTOCOL } from '../lib/protocol.js'
import manifest from '../package.json' with { type: 'json' }
import { folderPath, validateCatalog, mergeBackup } from '../lib/catalog.js'
import { command, credentials, domainSpec, pinKey, profile, target } from '../lib/validation.js'

// Real Vault, Link, SSH packets, tool and HTTP handlers; only the DSH services
// are stand-ins. All secrets and all persisted records are synthetic in-memory
// data. No SSH files, DSH profile, command interpreter or remote host is used.
const master = 'test-only: 本机 vault 🔐'
const otherMaster = 'test-only: 第二个 master'
const recordKey = 'local-ssh-console/vault'
const basic = { name: 'demo', host: 'demo.example', port: 22, username: 'tester', auth: 'key' }
const ref = ({ id, revision }) => ({ id, revision })
const login = p => ({ ...ref(p), pin: p.pin })
const byId = (view, id) => view.profiles.find(p => p.id === id)
const missingTerminal = /SSH: terminalId required/
const timeout = { timeout: 25000 }

class MemoryCredentials {
  record
  commits = []
  tail = Promise.resolve()
  reads = 0
  async describeRecord(key) {
    assert.equal(key, recordKey)
    return { configured: this.record !== undefined, writable: true }
  }
  async readRecord(key) {
    assert.equal(key, recordKey)
    ++this.reads
    return structuredClone(this.record)
  }
  async modifyRecord(key, mutate) {
    assert.equal(key, recordKey)
    const write = this.tail.then(async () => {
      const next = await mutate(structuredClone(this.record))
      if (next !== undefined) {
        await this.beforeCommit?.()
        this.record = JSON.parse(JSON.stringify(next))
        this.commits.push(this.record)
      }
      return structuredClone(this.record)
    })
    this.tail = write.catch(() => {})
    return write
  }
}

function v1Domain(legacy) {
  const tables = {}
  for (const [name, { valueSchema }] of Object.entries(domainSpec.tables)) {
    const rows = legacy[name]
    const map = new Map(Object.entries(rows).map(([id, raw]) => [id, valueSchema.parse(raw)]))
    map.deleteMany = async ids => {
      let removed = 0
      for (const id of ids) {
        if (map.delete(id)) ++removed
        delete rows[id]
      }
      return removed
    }
    tables[name] = map
  }
  return { table: name => tables[name], closed: false, async close() { this.closed = true } }
}

async function setup(t, { legacy = { profiles: {}, pins: {} }, store = new MemoryCredentials(), create = true, options } = {}) {
  const domain = v1Domain(legacy)
  const life = new AbortController()
  const scope = { session: randomUUID(), peer: randomUUID(), life: life.signal }
  const agent = { id: scope.session, session: { id: scope.session, header: { id: scope.session } } }
  const agents = new Map([[agent.id, agent]])
  const requests = []
  const approval = {
    answer: 'allowed-once', config: { policy: 'ask' }, overrideOf: () => undefined,
    async request(req) { requests.push(req); return this.answer },
  }
  const service = new SshConsole(domain, agents, store, options)
  const policies = {
    permissionPresets: { current: session => session.preset ?? 'workspace-write' },
    sandboxPolicy: { resolve: ({ session }) => ({ mode: session.mode ?? 'workspace-write', workspaceRoot: 'sensitive diagnostic' }) },
  }
  const tool = sshTool(service, approval, { get: name => policies[name],
    sessionProjections: { onChanged(fn) { policies.notify = fn } } })
  const ui = (action, payload, opts = {}) => service.dispatch(opts.scope ?? scope,
    { action, ...payload }, opts.signal ?? t.signal)
  const invoke = (args, who = agent, signal = t.signal) => tool.execute(args,
    { agent: who, signal, callId: randomUUID() })
  const save = async (profile, options) => {
    const view = await ui('save', { profile, ...options })
    const saved = byId(view, view.selected)
    assert.equal(view.selectedRevision, saved.revision)
    return saved
  }
  const trust = async p => {
    const proof = await ui('probe', ref(p))
    return byId(await ui('trust', { ...ref(p), ...proof }), p.id)
  }
  const prepare = async (f, custom) => {
    const p = await save({ ...f.profile, ...custom }, { mode: 'replace', secret: { password: f.password } })
    return p.pin ? p : trust(p)
  }
  const connect = async (p, options) => (await ui('connect', { ...login(p), ...options })).terminalId
  let stopping
  const stop = () => (stopping ??= service.dispose())
  t.after(stop)
  await service.init()
  if (create) await ui('create', { master })
  return { service, legacy, store, domain, scope, life, agent, agents, approval, requests, policies, tool, ui, invoke,
    save, trust, prepare, connect, stop }
}

function publicOnly(...values) {
  assert.doesNotMatch(JSON.stringify(values), /test-only|BEGIN [A-Z ]*PRIVATE KEY|"(?:secret|password|passphrase|privateKey|master)":|sensitive diagnostic/)
}
function sealed(store) {
  assert.ok(store.commits.length > 0)
  for (const record of store.commits) {
    assert.deepEqual(Object.keys(record).sort(), ['kind', 'payload'])
    assert.equal(record.kind, 'grant')
    assert.deepEqual(Object.keys(record.payload).sort(), ['cipher', 'ciphertext', 'format', 'iv', 'kdf', 'salt', 'tag', 'version'])
    assert.equal(record.payload.format, recordKey)
    assert.equal(record.payload.cipher, 'aes-256-gcm')
    assert.ok(record.payload.ciphertext.length > 0)
    publicOnly(record)
    assert.doesNotMatch(JSON.stringify(record), /127\.0\.0\.1|demo\.example|本机测试|SHA256:|"(?:profiles|pins|folders)":/)
  }
  assert.equal(new Set(store.commits.map(r => r.payload.iv)).size, store.commits.length)
}

// Do not use timers to guess whether the tool is already in an approval call.
function pauseApproval(s, args) {
  const gate = Promise.withResolvers()
  const before = s.requests.length
  s.approval.answer = gate.promise
  const pending = s.invoke(args)
  assert.equal(s.requests.length, before + 1)
  s.approval.answer = 'allowed-once'
  return { pending, allow: () => gate.resolve('allowed-once') }
}

test('strict profile, address, folder, credential, command and timeout validation', () => {
  assert.equal(target(profile({ ...basic, host: '[::1]' })), 'tester@[::1]:22')
  assert.equal(profile({ ...basic, host: 'Example.Org.' }).host, 'example.org.')
  for (const host of ['a b', '-oProxyCommand', 'http://site', 'a\nb', '127.1', 'test:22', 'foo@bar', 'fe80::1%en0']) {
    assert.throws(() => profile({ ...basic, host }))
  }
  for (const port of [0, 65536, 2.3, '22']) assert.throws(() => profile({ ...basic, port }))
  for (const prop of ['password', 'privateKey', 'secret', 'passphrase']) assert.throws(() => profile({ ...basic, [prop]: 'no' }))
  assert.throws(() => credentials('key', { privateKey: 'C:\\fake-key' }))
  assert.throws(() => credentials('key', { privateKey: '-----BEGIN OPENSSH PRIVATE KEY-----' + 'a'.repeat(66000) }))
  assert.throws(() => credentials('password', { password: 'x', passphrase: 'unexpected' }))
  for (const path of ['../vpn', '/root', 'a//b', 'a/.', 'a\\b', 'a/b/c/d/e/f/g', 'a\u202eb']) {
    assert.throws(() => folderPath(path), { code: 'badFolder' })
  }
  for (const cmd of [' ', '\0', 'cmd\u202etest', 'cmd\rhidden', 'a'.repeat(16385)]) assert.throws(() => command({ command: cmd }))
  assert.throws(() => command({ command: 'ls', timeoutSec: 301 }))
  assert.equal(command({ command: 'pwd\nls' }).timeoutSec, 60)
})

test('v1 migration follows the encrypted commit, survives interrupted cleanup and retries only on authenticated unlock', timeout, async t => {
  const p = profile({ ...basic, id: randomUUID(), revision: randomUUID(), favorite: true }, true)
  const pin = 'SHA256:' + 'z'.repeat(43)
  const legacy = { profiles: { [p.id]: p }, pins: { [pinKey(p)]: pin } }
  const original = structuredClone(legacy)
  const s = await setup(t, { legacy, create: false })
  const initial = await s.ui('list')
  assert.equal(initial.configured, false)
  assert.equal(initial.unlocked, false)
  assert.equal(initial.legacy, true)
  assert.ok(!('profiles' in initial))
  assert.equal(s.store.reads, 0)
  s.store.beforeCommit = () => { throw new Error('sensitive diagnostic') }
  await assert.rejects(s.ui('create', { master }), { code: 'vaultStorage' })
  assert.equal(s.store.record, undefined)
  assert.deepEqual(legacy, original)
  s.store.beforeCommit = undefined
  s.domain.table('pins').deleteMany = async () => { throw new Error('sensitive diagnostic') }
  const created = await s.ui('create', { master })
  assert.equal(created.migrationWarning, true)
  assert.deepEqual(created.profiles, [{ ...p, folder: '', lastUsed: 0, saved: false, hasPassphrase: false, pin }])
  assert.deepEqual(legacy, { profiles: {}, pins: original.pins })
  sealed(s.store)
  await s.stop()
  assert.equal(s.domain.closed, true)
  const restored = await setup(t, { legacy, store: s.store, create: false })
  assert.equal((await restored.ui('status')).configured, true)
  assert.equal((await restored.ui('list')).unlocked, false)
  await assert.rejects(restored.ui('unlock', { master: otherMaster }), { code: 'vaultAuth' })
  assert.deepEqual(legacy.pins, original.pins)
  const unlocked = await restored.ui('unlock', { master })
  assert.deepEqual(unlocked.profiles, created.profiles)
  assert.equal(unlocked.migrationWarning, false)
  assert.deepEqual(legacy, { profiles: {}, pins: {} })
  assert.equal(s.store.commits.length, 1)
})

test('profile projections, nested folders, tags, revisions and non-destructive ungrouping agree across callers', timeout, async t => {
  const s = await setup(t)
  const { saved } = await s.invoke({ action: 'save', profile: { ...basic, folder: ' 西区 / 项目 / 测试 ' } })
  const first = await s.ui('list')
  assert.deepEqual(first.folders, ['西区', '西区/项目', '西区/项目/测试'])
  assert.deepEqual(first.profiles[0], { ...saved, pin: null, lastUsed: 0, saved: false, hasPassphrase: false })
  const neighbor = await s.save({ ...basic, name: 'neighbor', folder: '西区/项目二' })
  const tags = [{ name: '测试', color: '#3175df' }]
  const renamed = await s.save({ ...saved, tags, name: 'Z-last' })
  await assert.rejects(s.invoke({ action: 'remove', ...ref(saved) }), /stale/)
  const view = await s.ui('folder', { from: '西区/项目', to: '云/预发' })
  const moved = byId(view, renamed.id)
  assert.equal(moved.folder, '云/预发/测试')
  assert.notEqual(moved.revision, renamed.revision)
  assert.deepEqual(byId(view, neighbor.id), neighbor)
  assert.deepEqual(new Set(view.folders), new Set(['云', '云/预发', '云/预发/测试', '西区', '西区/项目二']))
  const list = await s.invoke({ action: 'list' })
  const item = byId(list, saved.id)
  // The UI searches its projection locally; verify every search field is present.
  assert.deepEqual([item.name, item.folder, item.host, item.username, item.port], ['Z-last', '云/预发/测试', 'demo.example', 'tester', 22])
  assert.deepEqual(item, { ...saved, name: 'Z-last', folder: '云/预发/测试', tags, revision: moved.revision })
  await assert.rejects(s.ui('folder', { from: '云', to: '云/子级' }), { code: 'badFolder' })
  await assert.rejects(s.ui('folder', { from: '', to: '云' }), { code: 'duplicate' })
  await s.invoke({ action: 'folder', from: '云', to: '' })
  const after = await s.ui('list')
  assert.equal(after.profiles.length, 2)
  assert.equal(byId(after, saved.id).folder, '')
  assert.deepEqual(byId(after, neighbor.id), neighbor)
  await s.ui('remove', ref(neighbor))
  assert.deepEqual(await s.invoke({ action: 'remove', ...ref(byId(after, saved.id)) }), { removed: saved.id })
  assert.deepEqual((await s.invoke({ action: 'list' })).profiles, [])
  sealed(s.store)
})

test('legacy favorites disappear without losing logins; labels accept only bounded names and RGB hex colors', () => {
  const legacy = { version: 2, profiles: [{ ...basic, auth: 'password', favorite: true, id: randomUUID(),
    revision: randomUUID(), secret: { password: 'test-only' } }], folders: [], pins: {} }
  const migrated = validateCatalog(legacy)
  assert.equal(migrated.version, 4)
  assert.deepEqual(migrated.keys, [])
  assert.equal(migrated.timeoutSec, 60)
  assert.equal(migrated.profiles[0].secret.password, 'test-only')
  assert.deepEqual(migrated.profiles[0].tags, [])
  assert.ok(!Object.hasOwn(migrated.profiles[0], 'favorite'))
  assert.throws(() => profile({ ...basic, favorite: true }))
  const good = { name: ' Test ', color: '#00F7Aa' }
  assert.deepEqual(profile({ ...basic, tags: [good] }).tags, [{ name: 'Test', color: '#00f7aa' }])
  const many = Array.from({ length: 16 }, (_, i) => ({ ...good, name: String(i) }))
  assert.equal(profile({ ...basic, tags: many }).tags.length, 16)
  for (const tags of [null, {}, ['test'], [null], [good, { ...good, name: 'test' }],
    [{ ...good, name: ' ' }], [{ ...good, name: 'a\u202eb' }], [{ ...good, name: 'a'.repeat(25) }],
    [{ ...good, extra: true }], [{ ...good, color: 'url(https://example.invalid)' }],
    [{ ...good, color: '#abc' }], [...many, good]]) {
    assert.throws(() => profile({ ...basic, tags }), { code: 'badTags' })
    assert.throws(() => validateCatalog({ ...legacy, profiles: [{ ...legacy.profiles[0], tags }] }))
  }
  assert.throws(() => validateCatalog({ ...legacy, timeoutSec: 0 }), { code: 'badTime' })
})

test('opening an encrypted older catalog is read-only; first edit upgrades it and preserves pin, credential and backup', timeout, async t => {
  const store = new MemoryCredentials(), f = await fixture(t)
  const p = { ...f.profile, id: randomUUID(), revision: randomUUID(), favorite: true, lastUsed: 7,
    secret: { password: f.password }, folder: 'legacy' }
  const old = new Vault(store, catalog => catalog)
  await old.create(master, { version: 2, profiles: [p], folders: ['legacy'], pins: { [pinKey(p)]: f.pin } })
  const snapshot = await old.export()
  old.dispose()
  const s = await setup(t, { store, create: false })
  const view = await s.ui('unlock', { master })
  assert.equal(store.commits.length, 1)
  assert.equal(view.timeoutSec, 60)
  assert.ok(view.profiles[0].saved && !('favorite' in view.profiles[0]))
  assert.deepEqual(view.profiles[0].tags, [])
  const changed = await s.ui('settings', { timeoutSec: 88, version: view.catalogVersion })
  assert.equal(store.commits.length, 2)
  assert.equal(s.service.vault.read().version, 4)
  const imported = await s.ui('import', { backup: snapshot, master })
  assert.equal(imported.skipped, 1)
  assert.equal(imported.timeoutSec, 88)
  assert.deepEqual(imported.profiles, changed.profiles)
  assert.equal(imported.profiles[0].pin, f.pin)
  assert.ok(await s.connect(imported.profiles[0]))
  assert.deepEqual(f.attempts, ['password'])
  publicOnly(view, changed, imported)
  sealed(store)
})

test('move keeps the current connection and reconnect binding, copy never overwrites a login or replays commands', timeout, async t => {
  const s = await setup(t, { options: { retries: [12] } })
  const f = await fixture(t)
  const tags = [{ name: 'QA', color: '#aabbcc' }]
  const p = await s.prepare(f, { folder: 'old', tags })
  const terminalId = await s.connect(p)
  const before = await s.ui('folder', { from: '', to: 'new/nested' })
  const move = { ...ref(p), to: 'new/nested', version: before.catalogVersion }
  await assert.rejects(s.ui('move', { ...move, to: 'missing' }), { code: 'badFolder' })
  await assert.rejects(s.ui('move', { ...move, to: 'old' }), { code: 'sameFolder' })
  await assert.rejects(s.ui('move', { ...move, host: 'elsewhere.invalid' }), { code: 'invalid' })
  s.store.beforeCommit = () => { throw Error('storage failure') }
  await assert.rejects(s.ui('move', move), { code: 'vaultStorage' })
  assert.equal(s.service.links.get(terminalId).profile.revision, p.revision)
  s.store.beforeCommit = undefined
  const view = await s.ui('move', move)
  const moved = byId(view, p.id)
  assert.equal(moved.folder, move.to)
  assert.equal(moved.saved, true)
  assert.notEqual(moved.revision, p.revision)
  assert.equal(s.service.links.get(terminalId).profile.revision, moved.revision)
  assert.equal(view.terminals[0].terminalId, terminalId)
  await assert.rejects(s.ui('move', move), { code: 'stale' })
  const paste = { ...ref(moved), to: '', version: view.catalogVersion, name: 'copy' }
  await assert.rejects(s.ui('copy', { ...paste, secret: {} }), { code: 'invalid' })
  await assert.rejects(s.ui('copy', { ...paste, host: 'another.invalid' }), { code: 'invalid' })
  await assert.rejects(s.ui('copy', paste, { scope: { ...s.scope, peer: randomUUID() } }), { code: 'vaultLocked' })
  const pasted = await s.ui('copy', paste)
  const copy = byId(pasted, pasted.selected)
  assert.notEqual(copy.id, p.id)
  assert.notEqual(copy.revision, moved.revision)
  assert.equal(copy.folder, '')
  assert.ok(!copy.saved && !copy.lastUsed)
  assert.deepEqual(copy.tags, tags)
  await assert.rejects(s.ui('copy', paste), { code: 'stale' })
  const kept = await s.ui('copy', { ...paste, name: 'copy2', includeCredentials: true, version: pasted.catalogVersion })
  const saved = byId(kept, kept.selected)
  assert.ok(saved.saved)
  assert.equal(kept.terminals.length, 1)
  assert.deepEqual(f.attempts, ['password'])
  f.drop()
  await waitFor(s, terminalId, e => e?.generation === 2 && e.state === 'online')
  assert.ok(await s.connect(saved))
  assert.deepEqual(f.commands, [])
  await s.ui('lock')
  await assert.rejects(s.ui('copy', paste), { code: 'vaultLocked' })
  const restored = await s.ui('unlock', { master })
  assert.deepEqual(byId(restored, moved.id).tags, tags)
  assert.equal(byId(restored, moved.id).folder, move.to)
  assert.ok(byId(restored, saved.id).saved)
  publicOnly(view, pasted, kept, restored)
  sealed(s.store)
})

test('online edits keep the command, PTY and listeners intact; new connections use the saved rules', timeout, async t => {
  const s = await setup(t, { options: { retries: [15] } })
  const f = await fixture(t)
  const rule = { localPort: 0, remotePort: await f.echo(), auto: true }
  const network = { proxy: { type: 'direct' }, reconnect: true, forwards: [rule] }
  const p = await s.trust(await s.save(f.profile, { mode: 'replace', secret: { password: f.password }, network }))
  const terminalId = await s.connect(p)
  const transport = s.service.links.get(terminalId).link
  const { shellId } = await s.ui('shellOpen', { terminalId, cols: 80, rows: 18 })
  const before = await s.ui('list')
  const started = once(f.pty, 'execStream', { signal: AbortSignal.timeout(4000) })
  const running = s.ui('exec', { terminalId, command: 'in-progress' })
  const [, stream] = await started
  const tags = [{ name: 'stable', color: '#aabbcc' }]
  const tagged = await s.save({ ...f.profile, ...ref(p), tags }, { mode: 'keep', expectedProtection: 'master' })
  assert.deepEqual(tagged.network, p.network)
  assert.equal(tagged.lastUsed, before.profiles[0].lastUsed)
  const edited = await s.save({ ...f.profile, ...ref(tagged), name: 'renamed', folder: 'work', tags },
    { mode: 'keep', network: { ...network, reconnect: false, forwards: [] } })
  const tab = (await s.ui('status')).terminals[0]
  assert.deepEqual([tab.terminalId, tab.generation, tab.shellId, tab.busy], [terminalId, 1, shellId, true])
  assert.deepEqual(tab.forwards, before.terminals[0].forwards)
  assert.equal(tab.profileRevision, edited.revision)
  assert.equal(tab.name, 'renamed')
  assert.equal(s.service.links.get(terminalId).link, transport)
  assert.deepEqual(s.service.links.get(terminalId).profile.tags, tags)
  stream.exit(0); stream.end()
  assert.equal((await running).exitCode, 0)
  await checkEcho(tab.forwards[0].bound)
  await s.ui('shellInput', { terminalId, shellId, inputSeq: 0, text: 'still open' })
  assert.equal((await s.ui('events', { terminalId, shellId, initial: true })).inputSeq, 1)
  const other = await s.connect(edited)
  assert.deepEqual((await s.ui('status')).terminals.find(e => e.terminalId === other).forwards, [])
  f.drop()
  const restored = await waitFor(s, terminalId, e => e?.generation === 2)
  await checkEcho(restored.forwards[0].bound)
  // Even a legacy client sending reconnect:false cannot override the global policy.
  assert.equal((await waitFor(s, other, e => e?.generation === 2)).state, 'online')
  assert.deepEqual(f.commands, ['in-progress'])
  publicOnly(tab, edited, restored, s.service.links.get(terminalId).profile)
})

test('online retargeting isolates old and new terminals, login forms, pins, credentials and subsequent metadata commits', timeout, async t => {
  const s = await setup(t)
  const a = await fixture(t), b = await fixture(t)
  const p = await s.prepare(a, { name: 'A' })
  const first = await s.connect(p)
  const alias = await s.save(a.profile)
  const next = { ...b.profile, ...ref(p), name: 'B' }
  for (const change of [{ host: 'localhost' }, { port: b.profile.port }, { username: 'other' }, { auth: 'key' }]) {
    await assert.rejects(s.save({ ...a.profile, ...ref(p), ...change }, { mode: 'keep' }), { code: 'credentialBound' })
  }
  const staged = await s.save(next, { mode: 'clear' })
  assert.deepEqual([staged.saved, staged.pin, staged.lastUsed], [false, null, 0])
  await assert.rejects(s.connect(p, { secret: { password: a.password } }), { code: 'stale' })
  await assert.rejects(s.connect(staged, { pin: p.pin }), { code: 'stale' })
  await assert.rejects(s.ui('forget', { ...login(alias), confirmHost: alias.host }), { code: 'inUse' })
  await assert.rejects(s.ui('remove', ref(staged)), { code: 'inUse' })
  const verified = await s.trust(staged)
  assert.equal(verified.pin, b.pin)
  await assert.rejects(s.connect(verified), { code: 'needSecret' })
  assert.deepEqual(b.attempts, [])
  const second = await s.connect(verified, { remember: true, secret: { password: b.password } })
  const remembered = byId(await s.ui('list'), p.id)
  const renamed = await s.save({ ...next, ...ref(remembered), name: 'B only' })
  const state = await s.ui('status')
  assert.deepEqual(state.terminals.map(e => [e.terminalId, e.target, e.name, e.reusable, e.profileRevision]), [
    [first, target(p), 'A', false, p.revision], [second, target(renamed), 'B only', true, renamed.revision],
  ])
  await s.invoke({ action: 'exec', terminalId: first, command: 'one' })
  await s.ui('exec', { terminalId: second, command: 'two' })
  assert.deepEqual(a.commands, ['one'])
  assert.deepEqual(b.commands, ['two'])
  const back = await s.save({ ...a.profile, ...ref(renamed) }, { mode: 'replace', secret: { password: a.password } })
  assert.equal(back.pin, a.pin)
  const third = await s.connect(back)
  const moved = await s.ui('folder', { from: '', to: 'new' })
  const current = await s.ui('move', { ...ref(back), to: 'new', version: moved.catalogVersion })
  assert.deepEqual(current.terminals.map(e => e.profileRevision), [p.revision, renamed.revision, byId(current, p.id).revision])
  b.drop()
  assert.equal((await waitFor(s, second, e => e?.state === 'offline')).attempt, 0)
  await assert.rejects(s.ui('reconnect', { terminalId: second, generation: 1, secret: { password: b.password } }), { code: 'stale' })
  assert.deepEqual(b.attempts, ['password'])
  assert.equal((await s.ui('status')).terminals.find(e => e.terminalId === third).state, 'online')
  publicOnly(state, current, s.requests, await s.invoke({ action: 'status' }))
})

test('a retry waits for queued edits; only a committed credential replacement cancels pending retries', timeout, async t => {
  const s = await setup(t, { options: { retries: [10] } })
  const f = await fixture(t)
  const p = await s.prepare(f)
  const terminalId = await s.connect(p)
  const entered = Promise.withResolvers(), gate = Promise.withResolvers()
  s.store.beforeCommit = () => { entered.resolve(); return gate.promise }
  const input = { ...f.profile, ...ref(p), name: 'metadata' }
  const editing = s.save(input, { network: { proxy: { type: 'direct' }, reconnect: true, forwards: [] } })
  await entered.promise
  const stale = assert.rejects(s.save({ ...input, username: 'other' }, { mode: 'clear' }), { code: 'stale' })
  try {
    f.drop()
    await waitFor(s, terminalId, e => e?.state === 'reconnecting')
  } finally { gate.resolve() }
  const updated = await editing
  await stale
  const restored = await waitFor(s, terminalId, e => e?.generation === 2)
  assert.equal(restored.profileRevision, updated.revision)
  assert.equal(restored.reusable, true)
  s.service.retries = [10, 30000]
  f.drop()
  const waiting = await waitFor(s, terminalId, e => e?.state === 'waiting')
  const replace = () => s.save({ ...input, ...ref(updated) }, { mode: 'replace', secret: { password: 'test-only: rotated' } })
  s.store.beforeCommit = () => { throw Error('write failed') }
  await assert.rejects(replace(), { code: 'vaultStorage' })
  assert.deepEqual((await s.ui('status')).terminals[0], waiting)
  s.store.beforeCommit = undefined
  const changed = await replace()
  const offline = (await s.ui('status')).terminals[0]
  assert.deepEqual([offline.state, offline.retryAt, offline.reusable], ['offline', null, false])
  assert.notEqual(offline.profileRevision, changed.revision)
  const refTab = { terminalId, generation: 2 }
  await assert.rejects(s.ui('reconnect', refTab), { code: 'stale' })
  await assert.rejects(s.ui('reconnect', { ...refTab, secret: { password: f.password } }), { code: 'stale' })
  assert.deepEqual(f.attempts, ['password', 'password'])
  sealed(s.store)
})

test('edits between authentication and Remember commit preserve metadata but cannot transfer credentials', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const initial = await s.trust(await s.save(f.profile))
  // Hold just the authenticated login's lastUsed/Remember write outside the
  // catalog queue. A concurrent editor can then commit deterministically.
  async function duringLogin(p, changes) {
    const entered = Promise.withResolvers(), gate = Promise.withResolvers()
    const update = s.service.update
    s.service.update = async function (...args) {
      this.update = update
      entered.resolve()
      await gate.promise
      return update.apply(this, args)
    }
    const login = s.connect(p, { secret: { password: f.password }, remember: true })
    await entered.promise
    try { await s.save({ ...f.profile, ...ref(p), ...changes }) }
    finally { gate.resolve() }
    return login
  }
  const first = await duringLogin(initial, { name: 'kept' })
  const view = await s.ui('list')
  const remembered = view.profiles[0]
  assert.ok(remembered.saved)
  assert.equal(remembered.name, 'kept')
  assert.equal(view.terminals[0].profileRevision, remembered.revision)
  await s.ui('disconnect', { terminalId: first })
  const empty = await s.save({ ...f.profile, ...ref(remembered) }, { mode: 'clear' })
  await assert.rejects(duringLogin(empty, { username: 'different' }), { code: 'stale' })
  const final = await s.ui('list')
  assert.equal(final.profiles[0].username, 'different')
  assert.equal(final.profiles[0].saved, false)
  assert.equal(final.profiles[0].lastUsed, 0)
  assert.equal(final.connected, 0)
  publicOnly(view, final)
})

test('copying profiles never exposes proxy credentials or grants automatic port listeners; tags survive backup', timeout, async t => {
  const s = await setup(t)
  const tags = [{ name: 'R&D', color: '#38a051' }]
  const original = await s.save({ ...basic, tags }, { network: {
    proxy: { type: 'https', host: 'proxy.example', port: 443, username: 'test-only', password: 'test-only' },
    forwards: [{ auto: true, localPort: 0, remotePort: 8080 }] } })
  for (const includeCredentials of [true, false]) {
    const version = (await s.ui('list')).catalogVersion
    const args = { ...ref(original), name: 'clone', to: '', includeCredentials, version }
    const view = await s.ui('copy', args)
    const copy = byId(view, view.selected)
    assert.equal(copy.network.proxyAuth, includeCredentials)
    assert.equal(copy.network.forwards[0].auto, false)
    assert.equal(byId(view, original.id).network.forwards[0].auto, true)
    publicOnly(view)
  }
  const { backup } = await s.ui('export')
  const other = await setup(t)
  const restored = await other.ui('import', { backup, master })
  assert.equal(restored.profiles.length, 3)
  for (const p of restored.profiles) assert.deepEqual(p.tags, tags)
  publicOnly(restored, backup)
})

test('approved metadata operations share UI constraints and cannot copy credentials or stale records', timeout, async t => {
  const s = await setup(t)
  const tags = [{ name: 'read', color: '#aaffcc' }]
  const { saved } = await s.invoke({ action: 'save', profile: { ...basic, tags } })
  const secure = await s.save({ ...basic, auth: 'password', folder: 'a' }, { mode: 'replace', secret: { password: 'test-only' } })
  const paste = { action: 'copy', ...ref(saved), name: 'copy', to: 'a' }
  const move = { action: 'move', ...ref(saved), to: 'a' }
  await assert.rejects(s.invoke({ ...paste, includeCredentials: true }), /invalid/)
  for (const request of [paste, move]) await assert.rejects(s.invoke({ ...request, ...ref(secure) }), /userOnly/)
  s.approval.answer = 'rejected'
  for (const request of [paste, move, { action: 'settings', timeoutSec: 90 }]) {
    await assert.rejects(s.invoke(request), /DSH_APPROVAL_REJECTED/)
  }
  assert.equal((await s.ui('list')).profiles.length, 2)
  const wait = pauseApproval(s, paste)
  await s.ui('folder', { from: '', to: 'b' })
  wait.allow()
  await assert.rejects(wait.pending, /stale/)
  const moved = (await s.invoke(move)).saved
  const copy = (await s.invoke({ ...paste, ...ref(moved) })).saved
  assert.deepEqual(copy.tags, tags)
  assert.notEqual(copy.id, moved.id)
  const ui = await s.ui('list')
  assert.equal(byId(ui, moved.id).folder, 'a')
  assert.equal(byId(ui, copy.id).name, 'copy')
  const { saved: renamed } = await s.invoke({ action: 'save', profile: { ...basic, ...ref(copy), name: 'renamed' } })
  assert.deepEqual(renamed.tags, tags)
  assert.equal(renamed.folder, 'a')
  const noFolderChange = await s.save({ ...basic, ...ref(renamed), tags: [] })
  assert.equal(noFolderChange.folder, 'a')
  assert.deepEqual(noFolderChange.tags, [])
  assert.equal((await s.save({ ...basic, ...ref(noFolderChange), folder: '' })).folder, '')
  publicOnly(s.requests, ui)
})

test('queued catalog changes recheck caller, cancellation and permission before unlocking the write slot', timeout, async t => {
  const s = await setup(t)
  const p = await s.save(basic)
  const version = (await s.ui('list')).catalogVersion
  const initial = s.store.commits.length
  for (const reason of ['cancel', 'agent', 'permission', 'ui']) {
    const gate = Promise.withResolvers(), queued = Promise.withResolvers()
    s.service.tail = gate.promise
    const before = s.service.update
    s.service.update = function (...args) {
      const job = before.apply(this, args)
      queued.resolve()
      return job
    }
    const c = new AbortController()
    const pending = reason === 'ui' ? s.ui('copy', { ...ref(p), version, to: '', name: 'never' }, { signal: c.signal }) :
      s.invoke({ action: 'settings', timeoutSec: 97 }, s.agent, c.signal)
    await queued.promise
    s.service.update = before
    if (reason === 'agent') s.agents.delete(s.agent.id)
    else if (reason === 'permission') s.policies.notify(s.agent.session, 'permissions', {}, 11)
    else c.abort()
    gate.resolve()
    await assert.rejects(pending, reason === 'agent' ? /DSH_STALE_SESSION/ : reason === 'permission' ? /DSH_PERMISSION_CHANGED/ : /cancelled/)
    s.agents.set(s.agent.id, s.agent)
  }
  const after = await s.ui('list')
  assert.equal(after.timeoutSec, 60)
  assert.deepEqual(after.profiles, [p])
  assert.equal(s.store.commits.length, initial)
})

test('one persistent default timeout applies to manual and AI commands, explicit overrides stay per-call', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  const view = await s.ui('list')
  assert.equal(view.timeoutSec, 60)
  const settings = { version: view.catalogVersion, timeoutSec: 73 }
  for (const timeoutSec of [undefined, null, 0, 1.5, 301, '20']) {
    await assert.rejects(s.ui('settings', { ...settings, timeoutSec }), { code: 'badTime' })
  }
  const transport = s.service.links.get(terminalId).link
  const run = transport.run.bind(transport), observed = []
  transport.run = (task, ...args) => { observed.push(task.timeoutSec); return run(task, ...args) }
  const cmd = { terminalId, command: 'ok' }
  await s.ui('exec', cmd)
  assert.equal((await s.ui('settings', settings)).timeoutSec, 73)
  await assert.rejects(s.ui('settings', settings), { code: 'stale' })
  await s.ui('exec', cmd)
  await s.invoke({ action: 'exec', ...cmd })
  assert.match(s.requests.at(-1).reason, /73s/)
  await s.invoke({ action: 'exec', ...cmd, timeoutSec: 4 })
  assert.equal((await s.invoke({ action: 'settings', timeoutSec: 88 })).timeoutSec, 88)
  await s.ui('exec', cmd)
  assert.deepEqual(observed, [60, 73, 73, 4, 88])
  await s.ui('lock')
  assert.ok(!('timeoutSec' in await s.ui('list')))
  assert.equal((await s.ui('unlock', { master })).timeoutSec, 88)
  const first = await setup(t, { create: false, options: { device: mockDevice() } })
  assert.equal((await first.ui('settings', { expectedProtection: 'none', version: null, timeoutSec: 12 })).timeoutSec, 12)
})

test('global recovery is on by default, saves atomically, cancels retries and preserves manual reconnect', timeout, async t => {
  const s = await setup(t, { options: { retries: [30000] } })
  const f = await fixture(t)
  const p = await s.prepare(f)
  const a = await s.connect(p), b = await s.connect(p)
  const view = await s.ui('list')
  assert.equal(view.autoReconnect, true)
  const options = { version: view.catalogVersion, timeoutSec: 41, autoReconnect: false }
  for (const autoReconnect of [null, 'false', 0, []]) {
    await assert.rejects(s.ui('settings', { ...options, autoReconnect }), { code: 'invalid' })
  }
  await assert.rejects(s.invoke({ action: 'settings', timeoutSec: 41, autoReconnect: false }), /invalid/)
  f.drop()
  for (const id of [a, b]) await waitFor(s, id, e => e?.state === 'waiting')
  s.store.beforeCommit = () => { throw Error('write failed') }
  await assert.rejects(s.ui('settings', options), { code: 'vaultStorage' })
  assert.equal((await s.ui('list')).autoReconnect, true)
  assert.ok((await s.ui('status')).terminals.every(e => e.state === 'waiting'))
  s.store.beforeCommit = undefined
  const off = await s.ui('settings', options)
  assert.equal(off.autoReconnect, false)
  assert.equal(off.timeoutSec, 41)
  assert.ok(off.terminals.every(e => e.state === 'offline' && e.retryAt === null))
  await assert.rejects(s.ui('settings', { ...options, autoReconnect: true }), { code: 'stale' })
  await s.invoke({ action: 'settings', timeoutSec: 64 })
  assert.equal((await s.ui('list')).autoReconnect, false)
  await s.ui('reconnect', { terminalId: a, generation: 1 })
  f.drop()
  assert.equal((await waitFor(s, a, e => e?.state === 'offline')).attempt, 0)
  await s.ui('lock')
  assert.ok(!('autoReconnect' in await s.ui('list')))
  const restored = await s.ui('unlock', { master })
  assert.equal(restored.autoReconnect, false)
  assert.equal(restored.timeoutSec, 64)
  const id = await s.connect(p)
  f.drop()
  assert.equal((await waitFor(s, id, e => e?.state === 'offline')).attempt, 0)
  await s.ui('reconnect', { terminalId: id, generation: 1 })
  const current = await s.ui('list')
  const on = await s.ui('settings', { ...options, version: current.catalogVersion, autoReconnect: true })
  assert.equal(on.terminals[0].state, 'online')
  s.service.retries = [15]
  f.drop()
  await waitFor(s, id, e => e?.state === 'online' && e.generation === 3)
  assert.deepEqual(f.commands, [])
  sealed(s.store)
})

test('a committed global opt-out aborts a queued automatic login before authentication', timeout, async t => {
  const s = await setup(t, { options: { retries: [10, 20] } })
  const f = await fixture(t)
  const id = await s.connect(await s.prepare(f))
  const { catalogVersion: version } = await s.ui('list')
  const entered = Promise.withResolvers(), gate = Promise.withResolvers()
  s.store.beforeCommit = () => { entered.resolve(); return gate.promise }
  const change = s.ui('settings', { version, timeoutSec: 44, autoReconnect: false })
  await entered.promise
  try {
    f.drop()
    await waitFor(s, id, e => e?.state === 'reconnecting')
  } finally { gate.resolve() }
  await change
  const tab = await waitFor(s, id, e => e?.state === 'offline')
  assert.equal(tab.retryAt, null)
  assert.equal(tab.generation, 1)
  assert.deepEqual(f.attempts, ['password'])
})

test('first settings save persists recovery; importing a backup does not change the local preference', timeout, async t => {
  const s = await setup(t, { create: false, options: { device: mockDevice() } })
  const first = await s.ui('settings', { expectedProtection: 'none', version: null, timeoutSec: 12, autoReconnect: false })
  assert.equal(first.autoReconnect, false)
  const source = await setup(t)
  await source.save(basic)
  const { backup } = await source.ui('export')
  const imported = await s.ui('import', { backup, master })
  assert.equal(imported.autoReconnect, false)
  assert.equal(imported.timeoutSec, 12)
  await s.ui('lock')
  assert.equal((await s.ui('unlockDevice')).autoReconnect, false)
})

test('no tool path can authorize connections, read secrets or bypass approval; storage failures preserve the last commit', timeout, async t => {
  const s = await setup(t)
  const p = await s.save(basic)
  const previous = structuredClone(s.store.record)
  for (const action of ['probe', 'trust', 'forget', 'connect', 'share', 'events', 'shellInput', 'readKey', 'create', 'unlock', 'export', 'import', 'importProfiles', 'change']) {
    await assert.rejects(s.invoke({ action }), /SSH: invalid/)
  }
  await assert.rejects(s.invoke({ action: 'save', profile: basic, secret: { password: 'no' } }), /invalid/)
  await assert.rejects(s.invoke({ action: 'save', profile: { ...basic, privateKey: 'no' } }), /invalid/)
  assert.equal(s.requests.length, 0)
  for (const answer of ['unavailable', 'rejected', 'cancelled', 'yes', undefined]) {
    s.approval.answer = answer
    await assert.rejects(s.invoke({ action: 'save', profile: basic }), /denied/)
    await assert.rejects(s.invoke({ action: 'list' }), /denied/)
    await assert.rejects(s.invoke({ action: 'remove', ...ref(p) }), /denied/)
  }
  s.approval.answer = 'allowed-once'
  s.store.beforeCommit = async () => { throw new Error('sensitive diagnostic') }
  await assert.rejects(s.invoke({ action: 'remove', ...ref(p) }), { message: 'SSH: vaultStorage' })
  assert.deepEqual((await s.ui('list')).profiles, [p])
  assert.deepEqual(s.store.record, previous)
  await s.ui('lock')
  await assert.rejects(s.invoke({ action: 'list' }), /vaultLocked/)
  assert.deepEqual((await s.invoke({ action: 'status' })).terminals, [])
})

test('encrypted password persists across restart, remains bound to the login and is never projected to the assistant', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const p = await s.prepare(f, { folder: '研发/临时' })
  assert.ok(p.saved && !p.hasPassphrase)
  assert.equal(p.lastUsed, 0)
  for (const changed of [{ host: 'localhost' }, { port: p.port === 22 ? 23 : 22 }, { username: 'someone' }, { auth: 'key' }]) {
    await assert.rejects(s.save({ ...f.profile, ...ref(p), ...changed }), { code: 'credentialBound' })
  }
  await assert.rejects(s.invoke({ action: 'save', profile: { ...f.profile, ...ref(p), name: 'override' } }), /userOnly/)
  await assert.rejects(s.invoke({ action: 'remove', ...ref(p) }), /userOnly/)
  const renamed = await s.save({ ...f.profile, ...ref(p), name: '本机测试改名', folder: '研发' })
  assert.equal(renamed.saved, true)
  const listed = await s.invoke({ action: 'list' })
  assert.deepEqual(listed.profiles[0], { ...f.profile, ...ref(renamed), name: renamed.name, tags: [], folder: '研发' })
  publicOnly(renamed, listed, s.requests)
  sealed(s.store)
  assert.deepEqual(s.legacy, { profiles: {}, pins: {} })
  await s.stop()
  const restored = await setup(t, { store: s.store, create: false })
  assert.equal((await restored.ui('list')).profiles, undefined)
  const opened = await restored.ui('unlock', { master })
  assert.deepEqual(opened.profiles, [renamed])
  const before = Date.now()
  const tid = await restored.connect(renamed)
  const used = (await restored.ui('list')).profiles[0]
  assert.ok(used.lastUsed >= before && used.lastUsed <= Date.now())
  assert.equal(used.revision, renamed.revision)
  assert.deepEqual(f.attempts, ['password'])
  assert.deepEqual(f.commands, [])
  await restored.ui('disconnect', { terminalId: tid })
  const changed = await restored.save({ ...f.profile, ...ref(used), username: 'someone' }, { mode: 'clear' })
  assert.equal(changed.saved, false)
  assert.equal(changed.lastUsed, 0)
  await assert.rejects(restored.connect(changed), { code: 'needSecret' })
  assert.deepEqual(f.attempts, ['password'])
  sealed(restored.store)
})

test('encrypted OpenSSH private key supports key-only, one-off passphrase, remembered passphrase and deletion', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const key = { ...f.profile, auth: 'key' }
  const { privateKey, passphrase } = f.secret
  await assert.rejects(s.save(key, { mode: 'replace', secret: { privateKey } }), { code: 'keyEnterPhrase' })
  const p = await s.trust(await s.save(key, { mode: 'replace', secret: f.secret, rememberPassphrase: false }))
  assert.equal(p.saved, true)
  assert.equal(p.hasPassphrase, false)
  await assert.rejects(s.connect(p), { code: 'badKey' })
  await assert.rejects(s.connect(p, { passphrase: 'wrong', remember: true }), { code: 'badKey' })
  assert.deepEqual(f.attempts, [])
  assert.deepEqual((await s.ui('list')).profiles, [p])
  const first = await s.connect(p, { passphrase })
  await s.ui('disconnect', { terminalId: first })
  const oneOff = (await s.ui('list')).profiles[0]
  assert.equal(oneOff.hasPassphrase, false)
  assert.ok(oneOff.lastUsed > 0)
  await assert.rejects(s.save({ ...key, ...ref(p), username: 'changed' }, { mode: 'passphrase', secret: { passphrase } }), { code: 'credentialBound' })
  const remembered = await s.ui('connect', { ...login(p), passphrase, remember: true })
  const saved = remembered.profiles[0]
  assert.ok(saved.saved && saved.hasPassphrase)
  assert.notEqual(saved.revision, p.revision)
  await s.ui('lock')
  const reopened = await s.ui('unlock', { master })
  assert.deepEqual(reopened.profiles, [saved])
  await assert.rejects(s.connect(p), { code: 'stale' })
  const second = await s.connect(saved)
  await s.ui('disconnect', { terminalId: second })
  const noPass = await s.save({ ...key, ...ref(saved) }, { mode: 'passphrase', secret: { passphrase: '' } })
  assert.ok(noPass.saved && !noPass.hasPassphrase)
  await assert.rejects(s.connect(noPass), { code: 'badKey' })
  const both = await s.save({ ...key, ...ref(noPass) }, { mode: 'replace', secret: f.secret, rememberPassphrase: true })
  assert.ok(both.saved && both.hasPassphrase)
  const third = await s.connect(both)
  assert.ok(f.signatures.length >= 4)
  publicOnly(reopened, remembered, noPass, both, await s.invoke({ action: 'list' }), await s.invoke({ action: 'status' }), s.requests)
  await s.ui('disconnect', { terminalId: third })
  await s.ui('remove', ref(both))
  assert.deepEqual((await s.ui('list')).profiles, [])
  sealed(s.store)
})

test('key library: an encrypted file always needs its password; the independent remember option controls storage only', timeout, async t => {
  const s = await setup(t, { create: false, options: { device: mockDevice() } }), f = await fixture(t)
  const file = { privateKey: f.secret.privateKey }
  const first = { expectedProtection: 'none', name: 'sample', rememberPassphrase: false }
  for (const rememberPassphrase of [false, true]) {
    await assert.rejects(s.ui('keySave', { ...first, secret: file, rememberPassphrase }), { code: 'keyEnterPhrase' })
    await assert.rejects(s.ui('keySave', { ...first, secret: { ...file, passphrase: 'wrong' }, rememberPassphrase }), { code: 'badKey' })
  }
  assert.equal(s.store.record, undefined)
  const added = await s.ui('keySave', { ...first, secret: f.secret })
  assert.ok(added.keys[0].encrypted && !added.keys[0].hasPassphrase)
  const savedSecret = s.service.vault.read().keys[0].secret
  assert.ok(!Object.hasOwn(savedSecret, 'passphrase') && savedSecret.privateKey === file.privateKey.trim())
  const update = { ...ref(added.keys[0]), name: 'sample', version: added.catalogVersion, expectedProtection: 'device' }
  await assert.rejects(s.ui('keySave', { ...update, secret: file }), { code: 'keyEnterPhrase' })
  await assert.rejects(s.ui('keySave', { ...update, secret: { ...file, passphrase: 'wrong' } }), { code: 'badKey' })
  assert.equal(s.store.commits.length, 1)
  const remembered = await s.ui('keySave', { ...update, secret: f.secret, rememberPassphrase: true })
  assert.ok(remembered.keys[0].hasPassphrase)
  const forgotten = await s.ui('keySave', { ...update, ...ref(remembered.keys[0]), version: remembered.catalogVersion,
    secret: f.secret, rememberPassphrase: false })
  assert.ok(forgotten.keys[0].encrypted && !forgotten.keys[0].hasPassphrase)
  const plain = generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ type: 'sec1', format: 'pem' })
  const other = await s.ui('keySave', { name: 'plain', secret: { privateKey: plain }, expectedProtection: 'device' })
  const key = other.keys.find(k => k.id === other.selectedKey)
  assert.ok(!key.encrypted && !key.hasPassphrase)
  const { backup } = await s.ui('export', { backupPassword: master })
  const decoded = await s.service.vault.decode(backup, master)
  assert.ok(decoded.keys.every(k => !Object.hasOwn(k.secret, 'passphrase')))
  assert.deepEqual(f.attempts, [])
  publicOnly(added, remembered, forgotten, other, backup, s.store.commits)
})

test('key library: an encrypted key signs for two separately pinned servers and survives a fresh login', timeout, async t => {
  const s = await setup(t, { options: { retries: [15] } })
  const a = await fixture(t), b = await fixture(t, 0, 'ed25519', a.secret)
  const expectedProtection = 'master'
  const name = '部署凭证'
  const created = await s.ui('keySave', { name, secret: a.secret, rememberPassphrase: true, expectedProtection })
  const key = created.keys[0], keyRef = ref(key)
  assert.equal(key.id, created.selectedKey)
  const line = keyFileInfo(a.secret.privateKey).publicKey
  assert.deepEqual(key, { ...keyRef, name, uses: 0, encrypted: true, hasPassphrase: true,
    keyType: 'Ed25519', publicPreview: publicKeyPreview(line) })
  assert.ok(key.publicPreview.includes('…') && !JSON.stringify(created).includes(line))
  const reused = await s.ui('keySave', { name: 'alias', secret: a.secret, rememberPassphrase: true, expectedProtection })
  assert.ok(reused.reusedKey && reused.selectedKey === key.id && reused.keys.length === 1)
  const first = { ...a.profile, auth: 'key', name: 'A' }
  const p = await s.trust(await s.save(first, { mode: 'useKey', keyRef }))
  const q = await s.save({ ...b.profile, auth: 'key', name: 'B' }, { mode: 'useKey', keyRef })
  assert.equal(q.keyId, p.keyId)
  assert.equal(q.pin, null)
  assert.ok(p.saved && p.hasPassphrase && !p.needsPassphrase)
  await assert.rejects(s.connect(q, { pin: p.pin }), { code: 'stale' })
  assert.deepEqual(b.attempts, [])
  const trusted = await s.trust(q)
  const one = await s.connect(p), two = await s.connect(trusted)
  assert.ok(a.signatures.length && b.signatures.length)
  assert.notEqual(p.pin, trusted.pin)
  const active = await s.ui('list')
  assert.equal(active.keys[0].uses, 2)
  assert.ok(active.profiles.every(profile => profile.keyType === 'Ed25519' && profile.publicPreview === key.publicPreview))
  assert.ok(active.terminals.every(entry => entry.keyType === 'Ed25519' && !entry.publicPreview && !entry.publicKey))
  await assert.rejects(s.ui('keyRemove', { ...keyRef, expectedProtection, version: active.catalogVersion }), { code: 'keyInUse' })
  const renamed = await s.ui('keySave', { ...keyRef, name: 'Renamed', expectedProtection, version: active.catalogVersion })
  assert.ok(renamed.profiles.every(x => x.keyName === 'Renamed' && x.keyRevision !== keyRef.revision))
  assert.deepEqual(renamed.terminals.map(e => [e.state, e.reusable]), [['online', true], ['online', true]])
  await assert.rejects(s.save(first, { mode: 'useKey', keyRef }), { code: 'stale' })
  a.drop()
  assert.equal((await waitFor(s, one, e => e?.generation === 2)).state, 'online')
  const after = await s.ui('list')
  const update = { ...ref(renamed.keys[0]), name: 'Renamed', expectedProtection, version: after.catalogVersion }
  await assert.rejects(s.ui('keySave', { ...update, passphrase: 'wrong' }), { code: 'badKey' })
  assert.deepEqual((await s.ui('list')).keys, after.keys)
  const rotated = await s.ui('keySave', { ...update, passphrase: '' })
  assert.ok(rotated.profiles.every(x => x.needsPassphrase && !x.hasPassphrase))
  assert.ok(rotated.terminals.every(x => x.state === 'online' && !x.reusable && x.profileRevision !== byId(rotated, x.profileId).revision))
  await s.ui('exec', { terminalId: two, command: 'after-change' })
  assert.deepEqual(b.commands, ['after-change'])
  await assert.rejects(s.connect(p), { code: 'stale' })
  await s.ui('lock')
  assert.equal((await s.ui('list')).keys, undefined)
  const reopened = await s.ui('unlock', { master })
  assert.deepEqual(reopened.keys, rotated.keys)
  assert.ok(await s.connect(byId(reopened, p.id), { passphrase: a.secret.passphrase }))
  const agentList = await s.invoke({ action: 'list' })
  assert.doesNotMatch(JSON.stringify([agentList, await s.invoke({ action: 'status' })]), /keyId|keyName|keyType|publicKey|publicPreview|keyRevision|hasPassphrase|needsPassphrase|Renamed|"keys"/)
  publicOnly(renamed, reopened, agentList, active, after, rotated, s.requests)
  sealed(s.store)
})

test('key library: a first session-file save creates one protected record; no automatic retry with an unsaved passphrase', timeout, async t => {
  const s = await setup(t, { create: false, options: { device: mockDevice(), retries: [15] } })
  const f = await fixture(t), input = { ...f.profile, auth: 'key' }
  const options = { mode: 'replace', expectedProtection: 'none', keyName: 'dev', secret: f.secret, rememberPassphrase: false }
  await assert.rejects(s.save(input, { ...options, secret: { privateKey: f.secret.privateKey } }), { code: 'keyEnterPhrase' })
  await assert.rejects(s.save(input, { ...options, secret: { ...f.secret, passphrase: 'wrong' } }), { code: 'badKey' })
  assert.equal(s.store.record, undefined)
  const saved = await s.save(input, options)
  const view = await s.ui('list')
  assert.ok(view.keys[0].encrypted && saved.needsPassphrase && saved.keyId === view.keys[0].id)
  assert.equal(s.store.commits.length, 1)
  assert.equal(s.store.record.payload.kdf, 'device')
  const p = await s.trust(saved)
  const temporary = await s.connect(p, { passphrase: f.secret.passphrase, remember: false })
  f.drop()
  const offline = await waitFor(s, temporary, e => e?.state === 'offline')
  assert.ok(offline.attempt === 0 && !offline.reusable)
  await assert.rejects(s.ui('reconnect', { terminalId: temporary, generation: 1 }), { code: 'needSecret' })
  const renewed = await s.ui('reconnect', { terminalId: temporary, generation: 1, passphrase: f.secret.passphrase })
  assert.equal(renewed.terminals[0].generation, 2)
  assert.ok(!renewed.keys[0].hasPassphrase && !renewed.terminals[0].reusable)
  publicOnly(renewed, s.store.commits)
})

test('key library: session-file import is atomic, explicit references only, copy and delete preserve the shared key', timeout, async t => {
  const s = await setup(t), f = await fixture(t)
  const input = { ...f.profile, auth: 'key' }, expectedProtection = 'master'
  const options = { mode: 'replace', secret: f.secret, keyName: 'id_ed25519', expectedProtection }
  await assert.rejects(s.save({ ...input, port: -1 }, options), { code: 'badPort' })
  await assert.rejects(s.save(input, { ...options, keyName: '../../file' }), { code: 'badKeyName' })
  await assert.rejects(s.save(input, { ...options, secret: { ...f.secret, passphrase: 'wrong' } }), { code: 'badKey' })
  await assert.rejects(s.save(input, { ...options, secret: { privateKey: '-----BEGIN OPENSSH PRIVATE KEY-----\nbogus' } }), { code: 'badKey' })
  assert.equal(s.store.commits.length, 1)
  const p = await s.save(input, options)
  const view = await s.ui('list'), key = view.keys[0], keyRef = ref(key)
  assert.equal(view.keys.length, 1)
  assert.equal(key.name, 'id_ed25519')
  assert.equal(p.keyId, key.id)
  assert.ok(!s.service.vault.read().profiles[0].secret)
  await assert.rejects(s.save({ ...input, ...ref(p), username: 'other' }), { code: 'credentialBound' })
  await assert.rejects(s.save(f.profile, { mode: 'useKey', keyRef }), { code: 'credentialBound' })
  await assert.rejects(s.save(input, { mode: 'keep', keyRef }), { code: 'invalid' })
  await assert.rejects(s.save({ ...input, keyId: key.id }), { code: 'invalid' })
  await assert.rejects(s.save(input, { mode: 'useKey', keyRef: { ...keyRef, path: 'other' } }), { code: 'invalid' })
  await assert.rejects(s.ui('keySave', { ...keyRef, name: 'A', expectedProtection: 'device', version: view.catalogVersion }), { code: 'vaultMode' })
  const q = await s.save({ ...input, ...ref(p), username: 'other' }, { mode: 'useKey', keyRef })
  assert.equal(q.keyId, p.keyId)
  for (const includeCredentials of [false, true]) {
    const version = (await s.ui('list')).catalogVersion
    const c = await s.ui('copy', { ...ref(q), to: '', name: 'copy', includeCredentials, version })
    assert.equal(byId(c, c.selected).keyId, includeCredentials ? key.id : undefined)
    assert.equal(c.keys.length, 1)
    await s.ui('remove', ref(byId(c, c.selected)))
  }
  const removed = await s.ui('remove', ref(q))
  assert.equal(removed.keys[0].uses, 0)
  await assert.rejects(s.ui('keyRemove', { ...keyRef, expectedProtection, version: view.catalogVersion }), { code: 'stale' })
  const deleted = await s.ui('keyRemove', { ...keyRef, expectedProtection, version: removed.catalogVersion })
  assert.deepEqual(deleted.keys, [])
  await assert.rejects(s.save(input, { mode: 'useKey', keyRef }), { code: 'stale' })
  publicOnly(deleted, p, q, view, removed)
  sealed(s.store)
})

test('key library: rotation is atomic, bound to the confirmed usage list and invalidates older sessions only after commit', timeout, async t => {
  const s = await setup(t), a = await fixture(t), b = await fixture(t)
  const first = await s.save({ ...a.profile, auth: 'key' }, { mode: 'replace', secret: a.secret, rememberPassphrase: true })
  const p = await s.trust(first), terminalId = await s.connect(p)
  const before = await s.ui('list'), key = before.keys[0]
  const rotate = { ...ref(key), version: before.catalogVersion, name: key.name, secret: b.secret, rememberPassphrase: true, expectedProtection: 'master' }
  const second = await s.save({ ...b.profile, auth: 'key' }, { mode: 'useKey', keyRef: ref(key) })
  const q = await s.trust(second)
  await assert.rejects(s.ui('keySave', rotate), { code: 'stale' })
  const current = await s.ui('list')
  rotate.version = current.catalogVersion
  s.store.beforeCommit = () => { throw Error('test-only: not written') }
  await assert.rejects(s.ui('keySave', rotate), { code: 'vaultStorage' })
  assert.deepEqual((await s.ui('list')).terminals, current.terminals)
  assert.deepEqual((await s.ui('list')).keys, current.keys)
  s.store.beforeCommit = undefined
  const changed = await s.ui('keySave', rotate)
  assert.equal(changed.keys[0].id, key.id)
  assert.notEqual(changed.keys[0].revision, key.revision)
  assert.deepEqual(changed.terminals.map(e => [e.state, e.reusable]), [['online', false]])
  await assert.rejects(s.connect(q), { code: 'stale' })
  assert.ok(await s.connect(byId(changed, q.id)))
  assert.ok(b.signatures.length > 0)
  await s.ui('exec', { terminalId, command: 'original' })
  assert.deepEqual(a.commands, ['original'])
  const active = await s.ui('list')
  const form = { ...ref(changed.keys[0]), version: active.catalogVersion, name: 'cancelled', expectedProtection: 'master', secret: a.secret }
  const controller = new AbortController()
  const aborted = s.ui('keySave', form, { signal: controller.signal })
  controller.abort()
  await assert.rejects(aborted, { code: 'cancelled' })
  assert.deepEqual((await s.ui('list')).keys, active.keys)
  publicOnly(changed, active, current)
  sealed(s.store)
})

test('key library: UI-only changes and directory opener never accept a path, leak into agent tools or open on read', timeout, async t => {
  let opened = 0
  const s = await setup(t, { create: false, options: { device: mockDevice(), openDataDir: async signal => {
    assert.ok(signal instanceof AbortSignal && !signal.aborted); ++opened
  } } })
  const f = await fixture(t)
  const initial = { name: 'primary', secret: f.secret, expectedProtection: 'none' }
  await assert.rejects(s.ui('keySave', { ...initial, secret: { password: 'test-only' } }), { code: 'invalid' })
  assert.equal(s.store.record, undefined)
  await assert.rejects(s.ui('openDataDir', { path: '/' }), { code: 'invalid' })
  assert.equal(opened, 0)
  assert.deepEqual(await s.ui('openDataDir'), { opened: true })
  assert.equal(s.store.record, undefined)
  const fresh = await s.ui('keySave', initial)
  assert.equal(fresh.protection, 'device')
  assert.ok(fresh.keys[0].id && fresh.selectedKey && !fresh.profiles.length)
  assert.equal(s.store.commits.length, 1)
  const other = { scope: { ...s.scope, peer: randomUUID() } }
  assert.equal((await s.ui('list', {}, other)).keys, undefined)
  await assert.rejects(s.ui('openDataDir', {}, other), { code: 'elsewhere' })
  await assert.rejects(s.ui('keySave', { ...initial, expectedProtection: 'device' }, other), { code: 'vaultLocked' })
  for (const action of ['keySave', 'keyRemove', 'viewPublicKey', 'previewPublicKey', 'openDataDir']) await assert.rejects(s.invoke({ action }), /invalid/)
  const keyRef = ref(fresh.keys[0])
  const q = await s.save({ ...basic, folder: 'demo' }, { mode: 'useKey', keyRef, expectedProtection: 'device' })
  for (const args of [{ action: 'remove', ...ref(q) }, { action: 'save', profile: { ...basic, ...ref(q) } },
    { action: 'copy', ...ref(q), name: 'copy', to: '' }, { action: 'folder', from: 'demo', to: 'test' }]) {
    await assert.rejects(s.invoke(args), /userOnly/)
  }
  await assert.rejects(s.invoke({ action: 'save', profile: { ...basic, keyId: keyRef.id } }), /invalid/)
  assert.ok(!JSON.stringify(s.requests).includes(keyRef.id))
  assert.equal(opened, 1)
  publicOnly(fresh, q, s.requests, s.store.commits)
})

test('public key: encrypted OpenSSH previews and single-key reads are local, revision-bound and read-only', timeout, async t => {
  const s = await setup(t, { create: false, options: { device: mockDevice() } }), f = await fixture(t)
  const info = keyFileInfo(f.secret.privateKey), preview = publicKeyPreview(info.publicKey)
  const draft = await s.ui('previewPublicKey', { expectedProtection: 'none', secret: f.secret })
  assert.deepEqual(draft, info)
  assert.equal(s.store.record, undefined)
  await assert.rejects(s.ui('previewPublicKey', { expectedProtection: 'none', secret: f.secret, id: randomUUID() }), { code: 'invalid' })
  const added = await s.ui('keySave', { name: 'misleading-id_rsa', secret: f.secret, expectedProtection: 'none' })
  assert.equal(added.keys[0].keyType, 'Ed25519')
  assert.equal(added.keys[0].publicPreview, preview)
  assert.equal(added.keys[0].hasPassphrase, false)
  const key = ref(added.keys[0])
  const original = { ...key, expectedProtection: 'device', version: added.catalogVersion }
  const view = (payload, opts) => s.ui('viewPublicKey', payload, opts)
  assert.deepEqual(await view(original), info)
  await assert.rejects(view({ ...original, version: undefined }), { code: 'stale' })
  await assert.rejects(view({ ...original, revision: randomUUID() }), { code: 'stale' })
  await assert.rejects(view({ ...original, expectedProtection: undefined }), { code: 'vaultMode' })
  await assert.rejects(view(original, { scope: { ...s.scope, peer: 'another' } }), { code: 'vaultLocked' })
  await assert.rejects(view(original, { signal: AbortSignal.abort() }), { code: 'cancelled' })
  for (const field of ['privateKey', 'secret', 'path', 'publicKey', 'verifiedPublic']) {
    await assert.rejects(view({ ...original, [field]: 'denied' }), { code: 'invalid' })
    await assert.rejects(s.ui('keySave', { ...original, name: 'demo', [field]: 'denied' }),
      e => ['invalid', 'badKey'].includes(e.code))
  }
  await s.ui('lock')
  assert.equal(s.service.publicKeys.size, 0)
  await assert.rejects(view(original), { code: 'vaultLocked' })
  const reopened = await s.ui('unlockDevice')
  await assert.rejects(view(original), { code: 'stale' })
  assert.equal(reopened.keys[0].publicPreview, preview)
  assert.deepEqual(await view({ ...original, version: reopened.catalogVersion }), info)
  assert.equal(s.store.commits.length, 1)
  assert.equal(f.attempts.length, 0)
  const outputs = [added, reopened, await s.ui('status'), await s.invoke({ action: 'list' }), s.requests, s.store.commits]
  publicOnly(...outputs)
  assert.ok(!JSON.stringify(outputs).includes(info.publicKey))
  assert.doesNotMatch(JSON.stringify(s.service.vault.read()), /publicPreview|publicKey|keyType|verifiedPublic/)
})

test('public key: encrypted PKCS#8 one-time reveal, refresh, rename and replacement never persist a passphrase', timeout, async t => {
  const s = await setup(t, { create: false, options: { device: mockDevice() } })
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  const passphrase = 'test-only: protected preview'
  const secret = { privateKey: privateKey.export({ type: 'pkcs8', format: 'pem', cipher: 'aes-256-cbc', passphrase }), passphrase }
  const info = keyFileInfo(privateKey.export({ type: 'sec1', format: 'pem' }))
  const added = await s.ui('keySave', { name: 'custom', expectedProtection: 'none', secret })
  const key = ref(added.keys[0])
  assert.equal(added.keys[0].keyType, 'ECDSA')
  assert.equal(added.keys[0].publicPreview, publicKeyPreview(info.publicKey))
  const p = await s.save(basic, { mode: 'useKey', keyRef: key })
  assert.equal(p.keyType, 'ECDSA')
  await s.ui('lock')
  const reopened = await s.ui('unlockDevice')
  assert.equal(reopened.keys[0].keyType, null)
  assert.equal(reopened.keys[0].publicPreview, null)
  const request = { ...key, version: reopened.catalogVersion, expectedProtection: 'device' }
  const writes = s.store.commits.length
  await assert.rejects(s.ui('viewPublicKey', request), { code: 'keyEnterPhrase' })
  await assert.rejects(s.ui('viewPublicKey', { ...request, passphrase: 'wrong' }), { code: 'badKey' })
  assert.deepEqual(await s.ui('viewPublicKey', { ...request, passphrase }), info)
  const refreshed = await s.ui('list')
  assert.equal(refreshed.catalogVersion, request.version)
  assert.notEqual(refreshed.publicVersion, reopened.publicVersion)
  assert.equal(refreshed.profiles[0].publicPreview, publicKeyPreview(info.publicKey))
  assert.deepEqual(await s.ui('viewPublicKey', request), info)
  assert.equal(s.store.commits.length, writes)
  const renamed = await s.ui('keySave', { ...request, name: 'renamed' })
  assert.equal(renamed.keys[0].keyType, 'ECDSA')
  assert.equal(renamed.keys[0].hasPassphrase, false)
  const replace = { ...ref(renamed.keys[0]), version: renamed.catalogVersion, name: 'renamed', expectedProtection: 'device' }
  const f = await fixture(t)
  s.store.beforeCommit = () => { throw new Error('test-only') }
  await assert.rejects(s.ui('keySave', { ...replace, secret: f.secret }), { code: 'vaultStorage' })
  assert.deepEqual((await s.ui('list')).keys, renamed.keys)
  s.store.beforeCommit = undefined
  const rotated = await s.ui('keySave', { ...replace, secret: f.secret })
  assert.equal(rotated.keys[0].keyType, 'Ed25519')
  assert.notEqual(rotated.keys[0].publicPreview, renamed.keys[0].publicPreview)
  await assert.rejects(s.ui('viewPublicKey', request), { code: 'stale' })
  assert.ok(!s.service.vault.read().keys[0].secret.passphrase)
  publicOnly(refreshed, added, reopened, rotated, s.store.commits)
})

test('public key: a lock before the owner read resolves invalidates its result', timeout, async t => {
  const s = await setup(t), f = await fixture(t)
  const added = await s.ui('keySave', { name: 'one', expectedProtection: 'master', secret: f.secret })
  const gate = Promise.withResolvers(), reached = Promise.withResolvers()
  const check = s.service.vault.assertCurrent.bind(s.service.vault)
  s.service.vault.assertCurrent = async () => { await check(); reached.resolve(); await gate.promise }
  const read = s.ui('viewPublicKey', { ...ref(added.keys[0]), expectedProtection: 'master', version: added.catalogVersion })
  await reached.promise
  try { await s.ui('lock') } finally { gate.resolve() }
  await assert.rejects(read, { code: 'vaultLocked' })
  assert.equal(s.service.publicKeys.size, 0)
})

test('key library: old inline keys migrate deterministically without upgrading passphrase retention or writing on read', timeout, async t => {
  const f = await fixture(t), store = new MemoryCredentials()
  const inline = (name, secret) => ({ ...f.profile, auth: 'key', id: randomUUID(), revision: randomUUID(), name, secret })
  const windows = { ...f.secret, privateKey: f.secret.privateKey.replaceAll('\n', '\r\n') }
  const profiles = [inline('same/file', windows), inline('another', f.secret), inline('same/file', { privateKey: f.secret.privateKey })]
  const old = new Vault(store, catalog => catalog)
  await old.create(master, { version: 3, profiles, folders: [], pins: { [pinKey(f.profile)]: f.pin } })
  old.dispose()
  const s = await setup(t, { store, create: false })
  const view = await s.ui('unlock', { master })
  assert.equal(view.keys.length, 2)
  assert.ok(view.keys.every(key => key.keyType === 'Ed25519' && key.publicPreview.includes('…')))
  assert.equal(byId(view, profiles[0].id).keyId, byId(view, profiles[1].id).keyId)
  assert.notEqual(byId(view, profiles[0].id).keyId, byId(view, profiles[2].id).keyId)
  assert.ok(byId(view, profiles[2].id).needsPassphrase)
  assert.deepEqual(view.keys, (await s.ui('list')).keys)
  assert.equal(store.commits.length, 1)
  await s.ui('settings', { timeoutSec: 42, version: view.catalogVersion })
  const snapshot = s.service.vault.read()
  assert.equal(snapshot.version, 4)
  assert.ok(snapshot.profiles.every(p => p.keyId && !p.secret))
  assert.deepEqual((await s.ui('list')).keys, view.keys)
  for (const change of [{ keyId: randomUUID() }, { auth: 'password' }, { secret: f.secret }]) {
    assert.throws(() => validateCatalog({ ...snapshot, profiles: [{ ...snapshot.profiles[0], ...change }] }))
  }
  assert.throws(() => validateCatalog({ ...snapshot, keys: [snapshot.keys[0], snapshot.keys[0]] }))
  const duplicate = await s.ui('keySave', { name: 'reimport', secret: windows, rememberPassphrase: true, expectedProtection: 'master' })
  assert.equal(duplicate.selectedKey, byId(view, profiles[0].id).keyId)
  assert.equal(duplicate.keys.length, 2)
  const linked = await s.ui('connect', { ...login(byId(view, profiles[0].id)), remember: true,
    keyRef: ref(view.keys.find(k => k.id === duplicate.selectedKey)) })
  assert.ok(linked.terminals[0].reusable)
  sealed(store)
})

test('key library: explicitly forgetting a legacy passphrase does not require re-parsing the key file', timeout, async t => {
  const store = new MemoryCredentials(), old = new Vault(store, catalog => catalog)
  const privateKey = '-----BEGIN PRIVATE KEY-----\nunsupported legacy content\n-----END PRIVATE KEY-----'
  const p = { ...basic, id: randomUUID(), revision: randomUUID(), secret: { privateKey, passphrase: 'test-only: not needed' } }
  await old.create(master, { version: 3, profiles: [p], folders: [], pins: {} })
  old.dispose()
  const s = await setup(t, { store, create: false })
  const view = await s.ui('unlock', { master }), [key] = view.keys
  const update = { ...ref(key), name: key.name, expectedProtection: 'master', version: view.catalogVersion }
  assert.ok(!key.encrypted && key.hasPassphrase)
  await assert.rejects(s.ui('keySave', { ...update, passphrase: 'test-only' }), { code: 'badKey' })
  const cleared = await s.ui('keySave', { ...update, passphrase: '' })
  assert.ok(!cleared.keys[0].hasPassphrase && cleared.profiles[0].revision !== p.revision)
  assert.ok(s.service.vault.read().keys[0].secret.privateKey === privateKey)
  publicOnly(view, cleared)
  sealed(store)
})

test('key library: import does not overwrite or confuse colliding private key identities and restores unbound keys', timeout, async t => {
  const a = await fixture(t), b = await fixture(t), s = await setup(t)
  const created = await s.ui('keySave', { name: 'shared', expectedProtection: 'master', secret: a.secret, rememberPassphrase: true })
  const p = await s.save(basic, { mode: 'useKey', keyRef: ref(created.keys[0]) })
  await s.ui('keySave', { name: 'standalone', expectedProtection: 'master', secret: b.secret, rememberPassphrase: true })
  const { backup } = await s.ui('export')
  const other = await setup(t, { create: false, options: { device: mockDevice() } })
  const imported = await other.ui('import', { expectedProtection: 'none', backup, master })
  assert.equal(imported.importedKeys, 2)
  assert.equal(byId(imported, p.id).keyName, 'shared')
  assert.equal(byId(imported, p.id).pin, null)
  const repeated = await other.ui('import', { expectedProtection: 'device', backup, master })
  assert.equal(repeated.importedKeys, 0)
  assert.deepEqual(repeated.keys, imported.keys)
  const collision = s.service.vault.read()
  const living = { ...collision, profiles: [], keys: [{ ...collision.keys[0], secret: credentials('key', b.secret) }] }
  mergeBackup(living, collision)
  assert.ok(living.keys[0].secret.privateKey.trim() === b.secret.privateKey.trim())
  assert.notEqual(living.profiles[0].keyId, living.keys[0].id)
  assert.ok(living.keys.find(k => k.id === living.profiles[0].keyId).secret.privateKey.trim() === a.secret.privateKey.trim())
  assert.notEqual(living.keys[0].name, living.keys[1].name)
  assert.equal(living.keys.length, 2)
  publicOnly(created, p, backup, imported, repeated, other.store.commits)
})

test('key library: backups preserve independent key identities when both now prompt for the same passphrase', timeout, async t => {
  const s = await setup(t), f = await fixture(t)
  const first = await s.save({ ...basic, name: 'A' }, { mode: 'replace', secret: f.secret, keyName: 'primary', rememberPassphrase: true })
  const second = await s.save({ ...basic, name: 'B' }, { mode: 'replace', secret: f.secret, keyName: 'other', rememberPassphrase: false })
  const view = await s.ui('list')
  await s.ui('keySave', { ...ref(view.keys.find(k => k.id === first.keyId)), version: view.catalogVersion,
    expectedProtection: 'master', name: first.keyName, passphrase: '' })
  const { backup } = await s.ui('export')
  const target = await setup(t, { create: false, options: { device: mockDevice() } })
  const imported = await target.ui('import', { expectedProtection: 'none', backup, master })
  assert.equal(imported.importedKeys, 2)
  assert.notEqual(byId(imported, first.id).keyId, byId(imported, second.id).keyId)
  assert.ok(imported.keys.every(k => k.uses === 1 && !k.hasPassphrase))
  const updated = await target.ui('keySave', { ...ref(imported.keys.find(k => k.name === 'primary')),
    name: first.keyName, passphrase: f.secret.passphrase, version: imported.catalogVersion, expectedProtection: 'device' })
  assert.ok(byId(updated, first.id).hasPassphrase && byId(updated, second.id).needsPassphrase)
  publicOnly(backup, imported, updated)
})

test('key library: login remembers a file independently of its passphrase, supports explicit sharing and no silent rebind', timeout, async t => {
  const f = await fixture(t), s = await setup(t)
  const input = { ...f.profile, auth: 'key' }, p = await s.trust(await s.save(input))
  await assert.rejects(s.connect(p, { secret: { privateKey: f.secret.privateKey.repeat(2), passphrase: f.secret.passphrase },
    remember: true, keyName: 'file' }), { code: 'badKey' })
  assert.deepEqual((await s.ui('list')).keys, [])
  assert.deepEqual(f.attempts, [])
  const first = await s.ui('connect', { ...login(p), secret: f.secret, remember: true, rememberPassphrase: false, keyName: 'server-key' })
  assert.ok(first.keys[0].encrypted && !first.keys[0].hasPassphrase && !first.terminals[0].reusable)
  await s.ui('disconnect', { terminalId: first.terminalId })
  const q = await s.save({ ...input, name: 'Q' })
  const other = await s.ui('connect', { ...login(q), keyRef: ref(first.keys[0]), passphrase: f.secret.passphrase,
    remember: true, rememberPassphrase: false })
  assert.ok(other.keys[0].uses === 2 && other.profiles.every(item => item.needsPassphrase))
  const args = { ...login(byId(other, p.id)), keyRef: ref(first.keys[0]), passphrase: f.secret.passphrase,
    remember: true, rememberPassphrase: true }
  await assert.rejects(s.ui('connect', { ...args, version: first.catalogVersion }), { code: 'stale' })
  const saved = await s.ui('connect', { ...args, version: other.catalogVersion })
  assert.equal(saved.keys.length, 1)
  assert.ok(saved.profiles.every(item => item.hasPassphrase && !item.needsPassphrase))
  assert.ok(saved.terminals.find(e => e.terminalId === saved.terminalId).reusable)
  assert.ok(saved.terminals.every(e => e.state === 'online'))
  await assert.rejects(s.connect(q, { keyRef: args.keyRef }), { code: 'stale' })
  publicOnly(first, other, saved)
  sealed(s.store)
})

test('trust challenge is scoped and one-shot; changed host keys block even saved credentials before authentication', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const p = await s.save(f.profile, { mode: 'replace', secret: { password: f.password } })
  const request = { ...ref(p), pin: f.pin }
  await assert.rejects(s.ui('connect', request), { code: 'stale' })
  const proof = await s.ui('probe', ref(p))
  assert.equal(proof.pin, f.pin)
  assert.deepEqual(f.attempts, [])
  const trust = { ...ref(p), ...proof }
  await assert.rejects(s.ui('trust', { ...trust, token: 'other' }), { code: 'expired' })
  await assert.rejects(s.ui('trust', trust, { scope: { ...s.scope, peer: randomUUID() } }), { code: 'vaultLocked' })
  await assert.rejects(s.ui('trust', trust, { scope: { ...s.scope, session: randomUUID() } }), { code: 'expired' })
  await s.ui('trust', trust)
  await assert.rejects(s.ui('trust', trust), { code: 'expired' })
  const alias = await s.save({ ...f.profile, name: '别名', username: 'other' })
  assert.equal(alias.pin, f.pin)
  await f.close()
  const rotated = await fixture(t, p.port)
  await assert.rejects(s.ui('connect', request), { code: 'changed' })
  await assert.rejects(s.ui('connect', { ...request, pin: rotated.pin }), { code: 'stale' })
  assert.deepEqual(rotated.attempts, [])
  await assert.rejects(s.ui('forget', { ...request, confirmHost: 'incorrect' }), { code: 'stale' })
  const forgotten = await s.ui('forget', { ...request, confirmHost: p.host })
  assert.ok(forgotten.profiles.every(x => !x.pin))
  const verified = await s.trust(p)
  assert.equal(verified.pin, rotated.pin)
  const tid = await s.connect(verified)
  await assert.rejects(s.ui('forget', { ...ref(alias), pin: rotated.pin, confirmHost: p.host }), { code: 'inUse' })
  await assert.rejects(s.ui('remove', ref(p)), { code: 'inUse' })
  await assert.rejects(s.invoke({ action: 'save', profile: { ...f.profile, ...ref(p) } }), /inUse/)
  const edited = await s.save({ ...f.profile, ...ref(p), name: 'renamed' })
  assert.equal(edited.pin, rotated.pin)
  await assert.rejects(s.ui('remove', ref(edited)), { code: 'inUse' })
  assert.deepEqual(rotated.commands, [])
  await s.ui('disconnect', { terminalId: tid })
  await s.ui('remove', ref(edited))
  assert.equal((await s.ui('list')).profiles[0].pin, rotated.pin)
})

test('multiple sessions on one and two SSH servers use exact live terminal IDs, focused hints and per-command approvals', timeout, async t => {
  const s = await setup(t)
  const a = await fixture(t), b = await fixture(t)
  const p = await s.prepare(a, { name: '同名', folder: '站点/甲' })
  const q = await s.prepare(b, { name: '同名', folder: '站点/乙' })
  const first = await s.connect(p)
  const task = { action: 'exec', command: 'pwd' }
  await assert.rejects(s.invoke(task), missingTerminal)
  await assert.rejects(s.invoke({ action: 'disconnect' }), missingTerminal)
  await assert.rejects(s.ui('exec', { command: 'pwd' }), { code: 'notConnected' })
  const second = await s.connect(p), third = await s.connect(q)
  const expected = [first, second, third]
  assert.equal(new Set(expected).size, 3)
  const status = await s.ui('status')
  assert.equal(status.connected, 3)
  assert.ok(status.catalogVersion)
  assert.deepEqual(status.terminals.map(t => t.terminalId), expected)
  assert.deepEqual(status.terminals.map(t => t.profileId), [p.id, p.id, q.id])
  assert.deepEqual(status.terminals.map(t => t.target), [target(p), target(p), target(q)])
  const state = await s.invoke({ action: 'status' })
  assert.equal(state.version, manifest.version)
  assert.equal(state.version, status.version)
  assert.ok(compatibleHost(status))
  assert.ok(compatibleHost({ ...status, version: 'next-release' }))
  assert.equal(compatibleHost({ version: manifest.version }), false)
  assert.equal(compatibleHost({ ...status, uiProtocol: UI_PROTOCOL + 1 }), false)
  assert.deepEqual(state.terminals.map(t => t.terminalId), expected)
  assert.equal(state.focused, third)
  const watching = s.ui('watch', { revision: status.revision }, { signal: AbortSignal.timeout(2000) })
  await s.ui('select', { terminalId: second })
  const updated = await watching
  assert.notEqual(updated.revision, status.revision)
  assert.equal(updated.catalogVersion, status.catalogVersion)
  assert.deepEqual(updated.terminals.filter(t => t.focused).map(t => t.terminalId), [second])
  assert.equal((await s.invoke({ action: 'status' })).focused, second)
  const renamed = await s.ui('folder', { from: '站点', to: '新站点' })
  for (const e of renamed.terminals) {
    assert.equal(e.profileRevision, byId(renamed, e.profileId).revision)
    assert.equal(s.service.links.get(e.terminalId).profile.folder, e.profileId === p.id ? '新站点/甲' : '新站点/乙')
  }
  await assert.rejects(s.ui('folder', { from: '新站点', to: '' }), { code: 'inUse' })
  for (const terminalId of [p.id, p.name, target(q), second.slice(0, -1)]) {
    await assert.rejects(s.invoke({ ...task, terminalId }), missingTerminal)
    await assert.rejects(s.ui('exec', { command: 'bad', terminalId }), { code: 'notConnected' })
  }
  assert.equal(s.requests.length, 0)
  s.approval.answer = 'rejected'
  await assert.rejects(s.invoke({ ...task, terminalId: third }), /denied/)
  assert.deepEqual(b.commands, [])
  s.approval.answer = 'allowed-once'
  const approved = pauseApproval(s, { ...task, terminalId: third, timeoutSec: 14 })
  const approval = s.requests.at(-1)
  for (const prompt of [approval.reason, approval.displayReason.zh]) {
    assert.ok(prompt.includes(third) && prompt.includes(target(q)) && prompt.includes('14s') && prompt.includes('"pwd"'))
  }
  await s.ui('select', { terminalId: first })
  approved.allow()
  const result = await approved.pending
  assert.equal(result.target, target(q))
  assert.equal(result.terminalId, third)
  assert.equal(result.stdout, '回显：pwd')
  assert.deepEqual(b.commands, ['pwd'])
  assert.deepEqual(a.commands, [])
  await s.ui('exec', { terminalId: second, command: 'user message' })
  assert.equal((await s.ui('events', { terminalId: first })).events.length, 1)
  assert.deepEqual(a.commands, ['user message'])
  const removed = await s.invoke({ action: 'disconnect', terminalId: first })
  assert.deepEqual(removed, { terminalId: first, disconnected: true, target: target(p) })
  assert.equal(s.requests.length, 3)
  const remaining = await s.invoke({ action: 'status' })
  assert.equal(remaining.focused, second)
  assert.deepEqual(remaining.terminals.map(t => t.terminalId), [second, third])
  publicOnly(status, state, updated, s.requests, remaining, result)
})

test('Agent identity, session and owner fences cover status, events, commands, focus and disconnect; release is session-local', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const p = await s.prepare(f)
  const other = { ...s.scope, session: randomUUID() }
  const stranger = { ...s.scope, peer: randomUUID() }
  const otherAgent = { id: other.session, session: { id: other.session, header: { id: other.session } } }
  const terminalId = await s.connect(p)
  const second = (await s.ui('connect', login(p), { scope: other })).terminalId
  const task = { action: 'exec', terminalId, command: 'bad' }
  assert.equal((await s.ui('list', {}, { scope: stranger })).elsewhere, true)
  assert.equal((await s.ui('list', {}, { scope: stranger })).profiles, undefined)
  await assert.rejects(s.ui('lock', {}, { scope: stranger }), { code: 'vaultLocked' })
  await assert.rejects(s.ui('connect', login(p), { scope: { ...s.scope, session: 'manager' } }), { code: 'missingAgent' })
  for (const action of ['events', 'disconnect', 'exec', 'select']) {
    const body = action === 'exec' ? { terminalId, command: 'bad' } : { terminalId }
    await assert.rejects(s.ui(action, body, { scope: stranger }), { code: 'vaultLocked' })
    await assert.rejects(s.ui(action, body, { scope: other }), { code: 'notConnected' })
  }
  for (const who of [{ ...s.agent }, otherAgent]) {
    assert.deepEqual((await s.invoke({ action: 'status' }, who)).terminals, [])
    await assert.rejects(s.invoke(task, who), missingTerminal)
  }
  assert.equal(s.requests.length, 0)
  s.agents.set(otherAgent.id, otherAgent)
  s.service.attach(otherAgent)
  assert.equal((await s.invoke({ action: 'status' }, otherAgent)).focused, second)
  await assert.rejects(s.invoke(task, otherAgent), missingTerminal)
  assert.deepEqual(f.commands, [])
  s.service.release(other.session)
  await assert.rejects(s.ui('events', { terminalId: second }, { scope: other }), { code: 'notConnected' })
  assert.deepEqual((await s.ui('status')).terminals.map(t => t.terminalId), [terminalId])
  assert.equal('approvalsOff' in await s.ui('status'), false)
  s.approval.request = async req => req.agent.session === s.agent.session ? 'rejected' : 'allowed-once'
  await assert.rejects(s.invoke(task), /denied/)
  assert.deepEqual(f.commands, [])
  s.life.abort()
  assert.equal(s.service.unlocked, false)
  assert.equal(s.service.links.size, 0)
  assert.equal(s.service.recent.size, 0)
  assert.equal(s.service.focus.size, 0)
  await assert.rejects(s.ui('list'), { code: 'cancelled' })
})

function useFullAccess(s) {
  Object.assign(s.agent.session, { preset: 'danger-full-access', mode: 'danger-full-access', policy: 'never' })
  s.approval.overrideOf = session => session.policy
}

test('full access is scoped to user-connected execution, never credentials, management, other agents or arbitrary targets', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  useFullAccess(s)
  const state = () => s.invoke({ action: 'status' })
  const first = await state()
  assert.equal(first.terminals.length, 0)
  assert.deepEqual(first.permissions, { preset: 'danger-full-access', localSandbox: 'danger-full-access',
    approvalPolicy: 'never', canRequestApproval: false, remoteExec: 'direct', management: 'blocked' })
  publicOnly(first)
  const p = await s.prepare(f)
  const terminalId = await s.connect(p)
  const args = { action: 'exec', terminalId, generation: 1, command: 'cpu-sample' }
  const online = await state()
  assert.equal(online.terminals[0].exec, 'direct')
  assert.equal((await s.invoke(args)).authorization, 'full_access')
  assert.deepEqual(f.commands, ['cpu-sample'])
  const log = await s.ui('events', { terminalId })
  assert.equal(log.events.find(e => e.kind === 'command').authorization, 'full_access')
  for (const request of [{ action: 'list' }, { action: 'disconnect', terminalId }, { action: 'save', profile: basic },
    { action: 'remove', ...ref(p) }, { action: 'folder', from: '', to: 'example' }]) {
    await assert.rejects(s.invoke(request), /DSH_APPROVAL_DISABLED.*本次操作未执行/)
  }
  for (const op of ['connect', 'trust', 'unlock', 'shellInput', 'forwardAdd', 'reconnect']) {
    await assert.rejects(s.invoke({ action: op }), /invalid/)
  }
  await assert.rejects(s.invoke({ ...args, terminalId: 'T-unknown' }), missingTerminal)
  await assert.rejects(s.invoke({ ...args, generation: 2 }), /staleGeneration/)
  const other = { id: randomUUID() }
  other.session = { ...s.agent.session, id: other.id, header: { id: other.id } }
  s.agents.set(other.id, other)
  assert.deepEqual((await s.invoke({ action: 'status' }, other)).terminals, [])
  await assert.rejects(s.invoke(args, other), missingTerminal)
  const e = s.service.links.get(terminalId)
  e.ownerInitiated = false
  assert.equal((await state()).terminals[0].exec, 'blocked')
  await assert.rejects(s.invoke(args), /DSH_TERMINAL_NOT_AUTHORIZED.*命令未发送/)
  e.ownerInitiated = true
  await s.ui('lock')
  await assert.rejects(s.invoke(args), /vaultLocked/)
  assert.equal(s.requests.length, 0)
  assert.deepEqual(f.commands, ['cpu-sample'])
})

test('auto, workspace, read-only and switched permissions apply per call, not per SSH login', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  const exec = { action: 'exec', terminalId, command: 'test-session' }
  useFullAccess(s)
  s.approval.config.policy = 'never'
  for (const [preset, mode] of [['auto', 'danger-full-access'], ['workspace-write', 'workspace-write'], ['read-only', 'read-only']]) {
    Object.assign(s.agent.session, { preset, mode, policy: 'ask' })
    const status = await s.invoke({ action: 'status' })
    assert.equal(status.permissions.preset, preset)
    assert.equal(status.permissions.localSandbox, mode)
    assert.equal(status.permissions.approvalPolicy, 'ask')
    assert.equal(status.permissions.canRequestApproval, true)
    assert.equal(status.terminals[0].exec, 'approval_required')
    s.approval.answer = 'rejected'
    await assert.rejects(s.invoke(exec), /DSH_APPROVAL_REJECTED.*未发送到服务器/)
    s.approval.answer = 'allowed-once'
    assert.equal((await s.invoke(exec)).authorization, 'approved_once')
  }
  assert.equal(s.requests.length, 6)
  const pending = pauseApproval(s, exec)
  useFullAccess(s)
  pending.allow()
  await assert.rejects(pending.pending, /DSH_PERMISSION_CHANGED.*未发送到服务器/)
  assert.equal(f.commands.length, 3)
  assert.equal((await s.invoke(exec)).authorization, 'full_access')
  assert.equal(s.requests.length, 7)
  assert.equal(f.commands.length, 4)
  s.agent.session.preset = 'auto'
  await assert.rejects(s.invoke(exec), /DSH_APPROVAL_DISABLED/)
  assert.equal(f.commands.length, 4)
})

test('never, delegated or missing permission facts cannot confer full access; tool arguments cannot select the permission', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  const args = { action: 'exec', terminalId, command: 'not-sent' }
  useFullAccess(s)
  const session = s.agent.session
  const header = session.header
  for (const patch of [{ preset: 'custom' }, { preset: 'auto' }, { mode: 'read-only' }, { mode: 'invalid' },
    { header: { ...header, origin: 'subagent' } }, { header: { ...header, delegationDepth: 1 } }, { header: undefined }]) {
    useFullAccess(s)
    Object.assign(session, { header }, patch)
    const status = await s.invoke({ action: 'status' })
    assert.equal(status.permissions.remoteExec, 'blocked')
    const reason = 'header' in patch ? 'DSH_SESSION_RESTRICTED' : 'DSH_APPROVAL_DISABLED'
    assert.equal(status.permissions.reason, reason)
    assert.equal(status.terminals[0].state, 'online')
    assert.equal(status.terminals[0].exec, 'blocked')
    await assert.rejects(s.invoke(args), new RegExp(reason + '.*命令未发送到服务器'))
  }
  session.header = header
  s.policies.permissionPresets.current = () => { throw Error('sensitive diagnostic') }
  s.policies.sandboxPolicy = undefined
  const unavailable = await s.invoke({ action: 'status' })
  assert.equal(unavailable.permissions.preset, 'unknown')
  assert.equal(unavailable.permissions.localSandbox, 'unknown')
  publicOnly(unavailable)
  await assert.rejects(s.invoke(args), /DSH_APPROVAL_DISABLED/)
  s.approval.overrideOf = () => { throw Error('sensitive diagnostic') }
  await assert.rejects(s.invoke(args), /DSH_APPROVAL_UNAVAILABLE/)
  for (const key of ['mode', 'preset', 'permissions', 'authorization', 'ownerInitiated', 'session']) {
    await assert.rejects(s.invoke({ ...args, [key]: 'danger-full-access' }), /SSH: invalid/)
  }
  assert.equal(s.requests.length, 0)
  assert.deepEqual(f.commands, [])
})

test('switching away and back cancels an old grant without invalidating other chats or routine updates', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  const args = { action: 'exec', terminalId, command: 'verify' }
  const old = pauseApproval(s, args)
  s.policies.notify(s.agent.session, 'permissions', { currentValue: 'danger-full-access' }, 7)
  s.policies.notify(s.agent.session, 'permissions', { currentValue: 'workspace-write' }, 10)
  old.allow()
  await assert.rejects(old.pending, /DSH_PERMISSION_CHANGED.*命令未发送到服务器/)
  assert.deepEqual(f.commands, [])
  const fresh = pauseApproval(s, args)
  s.policies.notify({ id: randomUUID() }, 'permissions', { currentValue: 'danger-full-access' }, 12)
  s.policies.notify(s.agent.session, 'tokenUsage', {}, 15)
  fresh.allow()
  assert.equal((await fresh.pending).authorization, 'approved_once')
  assert.deepEqual(f.commands, ['verify'])
})

test('approval diagnostics identify local non-dispatch without exposing command text, provider errors or SSH credentials', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  const args = { action: 'exec', terminalId, command: 'not-sent' }
  const failure = code => error => {
    assert.ok(error.message.includes(`[${code}]`), error.message)
    assert.match(error.message, /命令未发送到服务器/)
    assert.doesNotMatch(error.message, /test-only|not-sent|sensitive diagnostic|127\.0\.0\.1/)
    return true
  }
  for (const [answer, reason] of [['rejected', 'DSH_APPROVAL_REJECTED'], ['cancelled', 'DSH_APPROVAL_CANCELLED'],
    ['unavailable', 'DSH_APPROVAL_UNAVAILABLE'], ['yes', 'DSH_APPROVAL_UNAVAILABLE']]) {
    s.approval.answer = answer
    await assert.rejects(s.invoke(args), failure(reason))
  }
  s.approval.request = async () => { throw Error('sensitive diagnostic') }
  await assert.rejects(s.invoke(args), failure('DSH_APPROVAL_UNAVAILABLE'))
  s.approval.config.policy = 'never'
  await assert.rejects(s.invoke(args), failure('DSH_APPROVAL_DISABLED'))
  assert.deepEqual(f.commands, [])
  assert.deepEqual((await s.ui('events', { terminalId })).events.map(e => e.kind), ['connected'])
  s.approval.config.policy = 'ask'
  s.approval.request = async () => 'allowed-once'
  await assert.rejects(s.invoke({ ...args, command: 'deny' }), /execRejected.*已通过本地授权/)
  assert.deepEqual(f.commands, ['deny'])
  assert.equal((await s.invoke({ ...args, command: 'fail' })).exitCode, 7)
})

test('direct execution after reconnect requires a fresh generation and never replays an interrupted command', timeout, async t => {
  const s = await setup(t, { options: { retries: [15] } })
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  useFullAccess(s)
  const exec = { action: 'exec', terminalId, command: 'wait', generation: 1 }
  const started = once(f.pty, 'exec', { signal: AbortSignal.timeout(4000) })
  const check = assert.rejects(s.invoke(exec), /outcome UNKNOWN/)
  await started
  f.drop()
  await check
  await waitFor(s, terminalId, e => e?.generation === 2)
  await assert.rejects(s.invoke(exec), /staleGeneration/)
  await assert.rejects(s.invoke({ ...exec, generation: undefined }), /staleGeneration/)
  assert.equal((await s.invoke({ ...exec, generation: 2, command: 'verify' })).authorization, 'full_access')
  assert.deepEqual(f.commands, ['wait', 'verify'])
  assert.equal(s.requests.length, 0)
})

test('late approvals cannot run on replacements, across agent changes, or after lock and re-unlock', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const p = await s.prepare(f)
  const first = await s.connect(p)
  const task = terminalId => ({ action: 'exec', command: 'never run', terminalId })
  const replacing = pauseApproval(s, task(first))
  await s.ui('disconnect', { terminalId: first })
  const second = await s.connect(p)
  assert.notEqual(second, first)
  replacing.allow()
  await assert.rejects(replacing.pending, /DSH_STALE_TERMINAL.*命令未发送到服务器/)
  const changing = pauseApproval(s, task(second))
  s.agents.set(s.agent.id, { ...s.agent })
  changing.allow()
  await assert.rejects(changing.pending, /DSH_STALE_SESSION.*命令未发送到服务器/)
  s.agents.set(s.agent.id, s.agent)
  const locking = pauseApproval(s, task(second))
  const saving = pauseApproval(s, { action: 'save', profile: basic })
  const locked = await s.ui('lock')
  assert.equal(locked.unlocked, false)
  assert.equal(locked.terminals, undefined)
  assert.equal(s.service.links.size, 0)
  assert.equal(s.service.recent.size, 0)
  await assert.rejects(s.ui('events', { terminalId: first }), { code: 'vaultLocked' })
  await s.ui('unlock', { master })
  await s.connect(p)
  locking.allow(); saving.allow()
  await assert.rejects(locking.pending, /DSH_STALE_VAULT.*命令未发送到服务器/)
  await assert.rejects(saving.pending, /DSH_STALE_VAULT.*本次操作未执行/)
  assert.deepEqual(f.commands, [])
  assert.equal((await s.ui('list')).profiles.length, 1)
  await s.stop()
  assert.equal(s.domain.closed, true)
  assert.equal(s.service.links.size, 0)
  assert.equal(s.service.recent.size, 0)
  assert.equal(s.service.closing.size, 0)
  assert.equal(s.service.vault.unlocked, false)
  await assert.rejects(s.ui('unlock', { master }), { code: 'cancelled' })
})

test('events stream user and AI commands and output before exit; the tool sees only its own bounded result', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  const read = (after = 0) => s.ui('events', { terminalId, after }, { signal: AbortSignal.timeout(3000) })
  const opening = await read()
  assert.deepEqual(opening.events.map(e => e.kind), ['connected'])
  let cursor = opening.cursor
  for (const source of ['user', 'ai']) {
    const manual = source === 'user'
    const args = { terminalId, command: `${source}-command` }
    const server = once(f.pty, 'execStream', { signal: AbortSignal.timeout(3000) })
    const waiting = read(cursor)
    const job = manual ? s.ui('exec', args) : s.invoke({ action: 'exec', ...args })
    const observe = async () => {
      const [received, stream] = await server
      try {
        assert.equal(received, args.command)
        const start = await waiting
        const command = start.events.find(e => e.kind === 'command')
        assert.equal(command.source, source)
        assert.equal(command.text, args.command)
        assert.ok(command.runId)
        assert.equal((await s.ui('status')).terminals[0].busy, true)
        const chunk = read(start.cursor)
        stream.write(`${source}-out`)
        stream.stderr.write(`${source}-err`)
        const progress = await chunk
        assert.ok(progress.events.some(e => e.kind === 'stdout' && e.text === `${source}-out`))
        assert.equal(progress.events.some(e => e.kind === 'exit'), false)
      } finally { stream.exit(0); stream.end() }
    }
    const [result] = await Promise.all([job, observe()])
    const page = await read(cursor)
    assert.equal(page.lost, false)
    assert.deepEqual(page.events.map(e => e.kind), ['command', 'stdout', 'stderr', 'exit'])
    assert.deepEqual(page.events.map(e => e.seq), [1, 2, 3, 4].map(n => cursor + n))
    assert.equal(page.events[2].text, `${source}-err`)
    assert.equal(page.events[3].exitCode, 0)
    assert.equal(result.exitCode, 0)
    if (manual) {
      assert.ok(!('stdout' in result) && !('stderr' in result))
      assert.equal(s.requests.length, 0)
    } else {
      assert.equal(result.stdout, 'ai-out')
      assert.equal(result.stderr, 'ai-err')
      assert.doesNotMatch(JSON.stringify([result, await s.invoke({ action: 'status' }), s.requests]), /user-command|user-out|user-err/)
    }
    cursor = page.cursor
  }
  const long = await s.invoke({ action: 'exec', terminalId, command: 'long' })
  assert.equal(long.truncated, true)
  assert.equal(Buffer.byteLength(long.stdout), 24576)
  await s.ui('exec', { terminalId, command: 'long' })
  await s.ui('exec', { terminalId, command: 'long' })
  const bounded = await read()
  assert.ok(bounded.lost && bounded.events[0].seq > 1)
  assert.ok(bounded.events.reduce((size, row) => size + row.text.length, 0) <= 256 * 1024)
  await assert.rejects(s.ui('events', { terminalId, after: -1 }), { code: 'invalid' })
  assert.doesNotMatch(JSON.stringify(s.store.commits), /user-command|user-out|ai-command|ai-out/)
})

test('AI stdout and stderr share a 24 KiB budget and never split a multibyte UTF-8 character', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  const budget = 24576
  // A 3-byte Chinese character would straddle the stdout or remaining stderr
  // boundary. A U+FFFD substitution would be both corrupt and over budget.
  for (const [stdout, stderr, expectedOut, expectedErr] of [
    ['甲'.repeat(8191) + 'ab汉', '', '甲'.repeat(8191) + 'ab', ''],
    ['甲'.repeat(8191) + 'a', '字', '甲'.repeat(8191) + 'a', ''],
    ['甲'.repeat(8190), '中文词', '甲'.repeat(8190), '中文'],
  ]) {
    f.pty.once('execStream', (_, stream) => {
      stream.write(stdout)
      if (stderr) stream.stderr.write(stderr)
      stream.exit(0); stream.end()
    })
    const result = await s.invoke({ action: 'exec', terminalId, command: 'utf8' })
    assert.equal(result.truncated, true)
    assert.ok(Buffer.byteLength(result.stdout) + Buffer.byteLength(result.stderr) <= budget)
    assert.ok(!result.stdout.includes('\ufffd') && !result.stderr.includes('\ufffd'))
    assert.equal(result.stdout, expectedOut)
    assert.equal(result.stderr, expectedErr)
  }
})

test('literal remote password echoes and private key blocks cannot escape through AI results, even with an unsaved override', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  for (const saved of [false, true]) {
    const cfg = { mode: 'replace', secret: { password: saved ? f.password : 'test-only: old credential' } }
    const profile = await s.save(f.profile, cfg)
    const p = profile.pin ? profile : await s.trust(profile)
    const terminalId = await s.connect(p, saved ? {} : { secret: { password: f.password } })
    f.pty.once('execStream', (_, stream) => {
      stream.write(`result: ${f.password}\n`)
      stream.stderr.write(`error: ${f.password}\n-----BEGIN OPENSSH PRIVATE KEY-----\nkey-material-only\n-----END OPENSSH PRIVATE KEY-----`)
      stream.exit(0); stream.end()
    })
    const result = await s.invoke({ action: 'exec', terminalId, command: 'show' })
    assert.match(result.stdout, /result:/)
    assert.match(result.stderr, /error:/)
    assert.doesNotMatch(JSON.stringify(result), /key-material-only|test-only|PRIVATE KEY/)
    publicOnly(result, s.requests, await s.invoke({ action: 'list' }))
    await s.ui('disconnect', { terminalId })
  }
})

test('cancelling one command closes only that terminal; closed history expires on release and never goes to the agent', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const p = await s.prepare(f)
  const first = await s.connect(p), second = await s.connect(p)
  const c = new AbortController()
  const received = once(f.pty, 'exec', { signal: AbortSignal.timeout(3000) })
  const pending = s.ui('exec', { terminalId: first, command: 'wait' }, { signal: c.signal })
  await received
  await assert.rejects(s.ui('exec', { terminalId: first, command: 'never' }), { code: 'busy' })
  c.abort()
  await assert.rejects(pending, { code: 'cancelled' })
  const page = await s.ui('events', { terminalId: first })
  assert.equal(page.closed, true)
  assert.equal(page.events.at(-1).kind, 'closed')
  assert.equal(page.events.at(-1).code, 'cancelled')
  await assert.rejects(s.ui('events', { terminalId: first }, { scope: { ...s.scope, session: randomUUID() } }), { code: 'notConnected' })
  const status = await s.invoke({ action: 'status' })
  assert.deepEqual(status.terminals.map(t => t.terminalId), [second])
  assert.doesNotMatch(JSON.stringify(status), /wait/)
  const result = await s.invoke({ action: 'exec', terminalId: second, command: 'ok' })
  assert.equal(result.stdout, '回显：ok')
  assert.deepEqual(f.commands, ['wait', 'ok'])
  s.service.release(s.scope.session)
  assert.equal(s.service.links.size, 0)
  assert.equal(s.service.recent.size, 0)
  await assert.rejects(s.ui('events', { terminalId: first }), { code: 'notConnected' })
})

test('encrypted backup merges by id, never overwrites saved data or imports trust, and starts new items without usage history', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const p = await s.prepare(f, { folder: '备份/子组' })
  const existing = await s.save(basic)
  const tid = await s.connect(p)
  await s.ui('disconnect', { terminalId: tid })
  assert.ok(byId(await s.ui('list'), p.id).lastUsed > 0)
  const { backup } = await s.ui('export')
  assert.deepEqual(backup, s.store.record.payload)
  publicOnly(backup)
  const keep = await s.save({ ...basic, ...ref(existing), name: '本机改名' })
  await s.ui('forget', { ...login(p), confirmHost: p.host })
  await s.ui('remove', ref(p))
  await s.ui('folder', { from: '备份', to: '' })
  await s.ui('change', { master, next: otherMaster })
  const current = structuredClone(s.store.record)
  await assert.rejects(s.ui('import', { backup, master: otherMaster }), { code: 'vaultAuth' })
  assert.deepEqual(s.store.record, current)
  const view = await s.ui('import', { backup: JSON.stringify(backup), master })
  assert.equal(view.imported, 1)
  assert.equal(view.skipped, 1)
  assert.deepEqual(byId(view, keep.id), keep)
  assert.deepEqual(view.folders, ['备份', '备份/子组'])
  const restored = byId(view, p.id)
  assert.equal(restored.saved, true)
  assert.equal(restored.pin, null)
  assert.equal(restored.lastUsed, 0)
  assert.notEqual(restored.revision, p.revision)
  await assert.rejects(s.connect(restored, { pin: f.pin }), { code: 'stale' })
  const repeated = await s.ui('import', { backup, master })
  assert.equal(repeated.imported, 0)
  assert.equal(repeated.skipped, 2)
  assert.deepEqual(repeated.profiles, view.profiles)
  const trusted = await s.trust(restored)
  assert.ok(await s.connect(trusted))
  await s.ui('lock')
  await assert.rejects(s.ui('unlock', { master }), { code: 'vaultAuth' })
  assert.equal(byId(await s.ui('unlock', { master: otherMaster }), p.id).pin, f.pin)
  publicOnly(view, repeated)
  sealed(s.store)
})

test('password visibility: exact unlocked profile only, never a key, proxy, tool action or catalog field', timeout, async t => {
  const s = await setup(t)
  const profile = { ...basic, auth: 'password' }
  const p = await s.save(profile, { mode: 'replace', secret: { password: 'test-only: login' },
    network: { proxy: { type: 'https', host: 'proxy.example', port: 443, username: 'tester', password: 'test-only: proxy' } } })
  const empty = await s.save(profile)
  const other = await s.save(basic)
  const view = await s.ui('list')
  const payload = { ...ref(p), expectedProtection: 'master', version: view.catalogVersion }
  const reveal = (diff, context) => s.ui('revealPassword', { ...payload, ...diff }, context)
  const writes = s.store.commits.length
  assert.equal(await reveal(), 'test-only: login')
  assert.equal(s.store.commits.length, writes)
  for (const item of [empty, other]) await assert.rejects(reveal(ref(item)), { code: 'needSecret' })
  await assert.rejects(reveal({ revision: randomUUID() }), { code: 'stale' })
  await assert.rejects(reveal({ expectedProtection: undefined }), { code: 'vaultMode' })
  await assert.rejects(reveal({ expectedProtection: 'device' }), { code: 'vaultMode' })
  await assert.rejects(reveal({ version: undefined }), { code: 'stale' })
  await assert.rejects(reveal({ proxy: true }), { code: 'invalid' })
  await assert.rejects(reveal({}, { scope: { ...s.scope, peer: randomUUID() } }), { code: 'vaultLocked' })
  await assert.rejects(reveal({}, { signal: AbortSignal.abort() }), { code: 'cancelled' })
  await assert.rejects(s.invoke({ action: 'revealPassword', ...ref(p) }), /invalid/)
  publicOnly(view, await s.ui('status'), await s.invoke({ action: 'list' }), s.requests)
  const rotated = await s.ui('change', { master, next: otherMaster })
  assert.notEqual(rotated.catalogVersion, payload.version)
  await assert.rejects(reveal(), { code: 'stale' })
  payload.version = rotated.catalogVersion
  assert.equal(await reveal(), 'test-only: login')
  await s.save({ ...profile, ...ref(p) }, { mode: 'replace', secret: { password: 'test-only: rotated' } })
  await assert.rejects(reveal(), { code: 'stale' })
  await s.ui('lock')
  await assert.rejects(reveal(), { code: 'vaultLocked' })
  await s.ui('unlock', { master: otherMaster })
  await assert.rejects(reveal(), { code: 'stale' })
  sealed(s.store)
})

test('locking during a pending saved-password read blocks the late result', timeout, async t => {
  const s = await setup(t)
  const p = await s.save({ ...basic, auth: 'password' }, { mode: 'replace', secret: { password: 'test-only' } })
  const version = (await s.ui('list')).catalogVersion
  const gate = Promise.withResolvers(), reached = Promise.withResolvers()
  const check = s.service.vault.assertCurrent.bind(s.service.vault)
  s.service.vault.assertCurrent = async () => { await check(); reached.resolve(); await gate.promise }
  const read = s.ui('revealPassword', { ...ref(p), expectedProtection: 'master', version })
  await reached.promise
  try { await s.ui('lock') } finally { gate.resolve() }
  await assert.rejects(read, { code: 'vaultLocked' })
})

test('HTTP: owner-only, same-origin, strict JSON and size gates, sealed persistence, real SSH exec and journal', timeout, async t => {
  const s = await setup(t, { create: false })
  const f = await fixture(t)
  const peer = { id: s.scope.peer, principal: { kind: 'owner' }, signal: s.scope.life, interactions: 'answer' }
  let who = peer
  const api = route(s.service, { getOrigin: () => origin })
  assert.equal(api.path, RPC_PATH)
  assert.equal(api.path, `/local-ssh/v${UI_PROTOCOL}`)
  assert.equal(api.kind, 'exact')
  assert.equal(api.auth, 'required')
  const server = createServer((req, res) => api.handler(req, res, who))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const origin = `http://127.0.0.1:${server.address().port}`
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections() }))
  const headers = { origin, 'sec-fetch-site': 'same-origin', 'content-type': 'application/json', 'x-local-ssh': '1' }
  async function post(action, data = {}, opts = {}) {
    const response = await fetch(origin + api.path + (opts.suffix || ''), {
      method: 'POST', headers: { ...headers, ...opts.headers }, signal: AbortSignal.timeout(5000),
      body: opts.raw ?? JSON.stringify({ session: s.scope.session, action, ...data }),
    })
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
    assert.match(response.headers.get('content-type'), /^application\/json/)
    const result = await response.json()
    publicOnly(result)
    assert.equal(response.status, result.error === 'forbidden' ? 403 : 200)
    return result
  }
  for (who of [undefined, { ...peer, principal: { kind: 'guest' } }, { ...peer, interactions: 'none' }, { ...peer, signal: AbortSignal.abort() }]) {
    assert.equal((await post('create', { master })).error, 'forbidden')
    assert.equal((await post('keySave', { name: 'example', secret: f.secret, expectedProtection: 'none' })).error, 'forbidden')
    assert.equal((await post('openDataDir')).error, 'forbidden')
  }
  who = peer
  for (const extra of [{ origin: 'https://example.org' }, { 'sec-fetch-site': 'cross-site' }, { 'x-local-ssh': '' }, { 'content-type': 'text/plain' }]) {
    assert.equal((await post('create', { master }, { headers: extra })).error, 'forbidden')
  }
  assert.equal((await post('status', {}, { suffix: '?unexpected' })).error, 'forbidden')
  assert.equal((await post('list', {}, { raw: '{test-only' })).error, 'invalid')
  assert.equal((await post('list', {}, { raw: Buffer.from([0x7b, 0xc0, 0x7d]) })).error, 'invalid')
  assert.equal((await post('list', {}, { raw: 'x'.repeat(120000) })).error, 'tooLarge')
  assert.equal((await post('list', { session: '../bad' })).error, 'invalid')
  const importing = { headers: { 'x-local-ssh-import': '1' } }
  assert.equal((await post('list', {}, importing)).error, 'invalid')
  assert.equal((await post('import', { backup: {}, master })).error, 'invalid')
  assert.equal((await post('importProfiles', { items: [] })).error, 'invalid')
  assert.equal((await post('importProfiles', { items: [] }, importing)).error, 'vaultLocked')
  assert.equal((await post('export')).error, 'vaultLocked')
  assert.equal(s.store.record, undefined)
  assert.equal((await post('create', { master })).value.unlocked, true)
  assert.equal((await post('openDataDir', { path: 'elsewhere' })).error, 'invalid')
  const library = await post('keySave', { name: 'example', secret: f.secret, rememberPassphrase: true, expectedProtection: 'master' })
  assert.ok(library.value.keys[0].hasPassphrase)
  const publicHeader = { headers: { 'x-local-ssh-public-key': '1' } }
  const pubRef = { ...ref(library.value.keys[0]), version: library.value.catalogVersion, expectedProtection: 'master' }
  assert.equal((await post('viewPublicKey', pubRef)).error, 'invalid')
  assert.equal((await post('previewPublicKey', { secret: f.secret, expectedProtection: 'master' })).error, 'invalid')
  assert.equal((await post('list', {}, publicHeader)).error, 'invalid')
  const info = keyFileInfo(f.secret.privateKey)
  assert.deepEqual((await post('viewPublicKey', pubRef, publicHeader)).value, info)
  assert.deepEqual((await post('previewPublicKey', { secret: f.secret, expectedProtection: 'master' }, publicHeader)).value, info)
  who = { ...peer, principal: { kind: 'guest' } }
  assert.equal((await post('viewPublicKey', pubRef, publicHeader)).error, 'forbidden')
  who = peer
  const { value: { profiles: [p] } } = await post('save', { profile: f.profile, mode: 'replace', secret: { password: f.password } })
  const reveal = { ...ref(p), expectedProtection: 'master', version: (await post('list')).value.catalogVersion }
  const revealHeader = { 'x-local-ssh-reveal': '1' }
  assert.equal((await post('revealPassword', reveal)).error, 'invalid')
  assert.equal((await post('list', {}, { headers: revealHeader })).error, 'invalid')
  assert.equal((await post('revealPassword', reveal, { headers: { ...revealHeader, origin: 'https://example.org' } })).error, 'forbidden')
  who = { ...peer, interactions: 'none' }
  assert.equal((await post('revealPassword', reveal, { headers: revealHeader })).error, 'forbidden')
  who = peer
  const visible = await fetch(origin + api.path, { method: 'POST', headers: { ...headers, ...revealHeader },
    signal: t.signal, body: JSON.stringify({ session: s.scope.session, action: 'revealPassword', ...reveal }) })
  assert.equal(visible.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await visible.json(), { value: f.password })
  const { value: proof } = await post('probe', ref(p))
  await post('trust', { ...ref(p), ...proof })
  const { value: { terminalId } } = await post('connect', { ...ref(p), pin: f.pin })
  const result = await post('exec', { terminalId, command: 'pwd' })
  assert.equal(result.value.exitCode, 0)
  assert.ok(!('stdout' in result.value))
  const { value: page } = await post('events', { terminalId })
  assert.equal(page.events.find(e => e.kind === 'stdout').text, '回显：pwd')
  assert.equal(page.events.find(e => e.kind === 'command').source, 'user')
  assert.equal((await post('disconnect', { terminalId })).value.connected, 0)
  const { value: { backup } } = await post('export')
  assert.equal((await post('import', { backup, master }, importing)).value.skipped, 1)
  const batch = { expectedProtection: 'master', version: (await post('list')).value.catalogVersion,
    items: [{ profile: { ...basic, auth: 'password' }, secret: { password: f.password } }] }
  assert.equal((await post('importProfiles', batch, { headers: { ...importing.headers, origin: 'https://example.org' } })).error, 'forbidden')
  assert.deepEqual(await post('importProfiles', { ...batch, items: [...batch.items, { profile: basic, secret: { privateKey: 'test-only' },
    keyName: 'new', rememberPassphrase: false }] }, importing), { error: 'badKey', importIndex: 1 })
  assert.equal((await post('importProfiles', batch, importing)).value.imported, 1)
  assert.equal((await post('lock')).value.unlocked, false)
  assert.equal((await post('list')).value.profiles, undefined)
  assert.equal((await post('unlock', { master })).value.profiles[0].saved, true)
  sealed(s.store)
})

test('PTY paste: one bracketed block crosses the UTF-8 frame and write queue boundaries intact', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  const { shellId } = await s.ui('shellOpen', { terminalId, cols: 80, rows: 18 })
  const ids = { terminalId, shellId }
  const start = '\x1b[200~', end = '\x1b[201~'
  const paste = start + 'a'.repeat(SHELL_INPUT_BYTES - start.length - 1) + '🧪' +
    '多行\r\t测试\u200d\u2028\u2029\x00\x1b[D'.repeat(4000) + end
  await assert.rejects(s.ui('shellInput', { ...ids, inputSeq: 0, text: paste }), { code: 'tooLarge' })
  const inputs = createShellInputs(async (frame, signal) => {
    assert.ok(frame.text && Buffer.byteLength(frame.text) <= SHELL_INPUT_BYTES)
    const written = s.ui('shellInput', frame, { signal })
    if (!frame.inputSeq) {
      assert.equal(frame.text.length, SHELL_INPUT_BYTES - 1)
      await assert.rejects(s.ui('shellInput', frame), { code: 'staleInput' })
    }
    await written
  })
  const next = await inputs.send({ ...ids, generation: 1 }, 0, paste)
  assert.ok(next > 4)
  let after = 0, output = ''
  while (!output.endsWith(end)) {
    const batch = await s.ui('events', { ...ids, after })
    assert.ok(!batch.closed && !batch.lost)
    output += batch.events.map(event => event.text).join('')
    after = batch.cursor
  }
  assert.equal(Buffer.concat(f.pty.received).toString(), paste)
  assert.equal((await s.ui('events', { ...ids, initial: true })).inputSeq, next)
  assert.deepEqual(f.commands, [])
})

test('private PTY routing rejects replays, wrong scope and old shell generations; AI never gets its stream', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const p = await s.prepare(f)
  const terminalId = await s.connect(p)
  const open = () => s.ui('shellOpen', { terminalId, cols: 80, rows: 18 })
  const { shellId } = await open()
  const ids = { terminalId, shellId }
  const initial = await s.ui('events', { ...ids, initial: true })
  assert.equal(initial.inputSeq, 0)
  const frame = { ...ids, inputSeq: 0, text: 'local-interactive-only' }
  const other = { ...s.scope, session: randomUUID() }
  await assert.rejects(s.ui('shellInput', frame, { scope: other }), { code: 'notConnected' })
  await assert.rejects(s.ui('events', ids, { scope: { ...s.scope, peer: randomUUID() } }), { code: 'vaultLocked' })
  await assert.rejects(s.invoke({ action: 'shellInput', ...frame }), /invalid/)
  await s.ui('shellInput', frame)
  await assert.rejects(s.ui('shellInput', frame), { code: 'staleInput' })
  let after = initial.cursor, text = ''
  while (!text.includes(frame.text)) {
    const batch = await s.ui('events', { ...ids, after })
    text += batch.events.map(e => e.text).join('')
    after = batch.cursor
  }
  assert.equal((await s.ui('events', { ...ids, initial: true })).inputSeq, 1)
  const ai = await s.invoke({ action: 'exec', terminalId, command: 'manual-isolation' })
  const journal = await s.ui('events', { terminalId })
  assert.doesNotMatch(JSON.stringify([ai, journal, s.requests, await s.invoke({ action: 'status' }), s.store.record]), /local-interactive-only/)
  await s.ui('shellClose', ids)
  const next = await open()
  assert.notEqual(next.shellId, shellId)
  await assert.rejects(s.ui('shellInput', frame), { code: 'shellClosed' })
  await s.ui('lock')
  await assert.rejects(s.ui('shellInput', { ...frame, shellId: next.shellId }), { code: 'vaultLocked' })
})

test('another process changing the encrypted record prevents a stale login before authentication', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const p = await s.prepare(f)
  const other = await setup(t, { store: s.store, create: false })
  await other.ui('unlock', { master })
  await other.ui('remove', ref(p))
  await assert.rejects(s.connect(p), { code: 'vaultConflict' })
  assert.deepEqual(f.attempts, [])
  assert.equal(s.service.unlocked, false)
})

test('failed legacy cleanup blocks edits and login but allows encrypted backup and safe retry', timeout, async t => {
  const f = await fixture(t)
  const p = profile({ ...f.profile, id: randomUUID(), revision: randomUUID() }, true)
  const legacy = { profiles: { [p.id]: p }, pins: { [pinKey(p)]: f.pin } }
  const s = await setup(t, { legacy, create: false })
  const table = s.domain.table('profiles'), del = table.deleteMany
  table.deleteMany = async () => { throw Error('simulated storage failure') }
  const created = await s.ui('create', { master })
  assert.ok(created.migrationWarning)
  await assert.rejects(s.save({ ...p, name: 'new' }), { code: 'migrationWarning' })
  await assert.rejects(s.connect(created.profiles[0], { secret: { password: f.password } }), { code: 'migrationWarning' })
  assert.equal(f.attempts.length, 0)
  assert.ok((await s.ui('export')).backup.ciphertext)
  table.deleteMany = del
  await s.ui('lock')
  assert.equal((await s.ui('unlock', { master })).migrationWarning, false)
  assert.equal(table.size, 0)
})

test('folder approvals do not reveal unrelated groups, move saved credentials or apply to newer records', timeout, async t => {
  const s = await setup(t)
  await s.save({ ...basic, folder: 'other', auth: 'password' }, { mode: 'replace', secret: { password: 'test-only' } })
  const result = await s.invoke({ action: 'folder', from: '', to: 'a' })
  assert.deepEqual(result, { from: '', to: 'a', changed: true })
  await assert.rejects(s.invoke({ action: 'folder', from: 'other', to: 'b' }), /userOnly/)
  const now = await s.ui('list')
  const pending = pauseApproval(s, { action: 'folder', from: 'a', to: 'b' })
  await s.save({ ...basic, folder: 'a' })
  pending.allow()
  await assert.rejects(pending.pending, /stale/)
  await assert.rejects(s.ui('folder', { from: 'a', to: '', version: now.catalogVersion }), { code: 'stale' })
})

async function waitFor(s, id, predicate) {
  const signal = AbortSignal.timeout(6500)
  let snap = await s.ui('status')
  for (;;) {
    signal.throwIfAborted()
    const e = snap.terminals?.find(term => term.terminalId === id)
    if (predicate(e)) return e
    snap = await s.ui('watch', { revision: snap.revision }, { signal })
  }
}

test('disconnect mid-AI-command: same tab, new generation, scoped notice and no replay, old PTY/approvals invalid', timeout, async t => {
  const s = await setup(t, { options: { retries: [10, 25] } })
  const server = await fixture(t)
  const p = await s.prepare(server)
  const terminalId = await s.connect(p)
  const tab = (await s.ui('status')).terminals[0]
  assert.equal(s.service.context(s.agent.session), '')
  const { shellId } = await s.ui('shellOpen', { terminalId, generation: 1, cols: 80, rows: 12 })
  const stale = pauseApproval(s, { action: 'exec', terminalId, command: 'not-sent' })
  const started = once(server.pty, 'exec')
  const pending = s.invoke({ action: 'exec', terminalId, generation: 1, command: 'wait' })
  const failure = assert.rejects(pending, /UNKNOWN/)
  await started
  server.drop()
  await failure
  const restored = await waitFor(s, terminalId, e => e?.generation === 2 && e.state === 'online')
  assert.equal(restored.number, tab.number)
  assert.equal(restored.shellId, null)
  assert.equal(restored.interruption.outcomeUnknown, true)
  assert.equal(restored.interruption.shellLost, true)
  const notice = s.service.context(s.agent.session)
  assert.ok(notice.includes(terminalId) && notice.includes('generation 2') && notice.includes('UNKNOWN'))
  assert.equal(s.service.context({ id: s.agent.id }), '')
  assert.doesNotMatch(notice, /wait|tester|127\.0\.0\.1|test-only|not-sent/)
  stale.allow(); await assert.rejects(stale.pending, /stale/)
  for (const generation of [undefined, 1]) {
    await assert.rejects(s.invoke({ action: 'exec', command: 'not-sent', terminalId, generation }), /staleGeneration/)
    await assert.rejects(s.ui('exec', { command: 'not-sent', terminalId, generation }), { code: 'staleGeneration' })
  }
  await assert.rejects(s.ui('shellInput', { terminalId, generation: 2, shellId, inputSeq: 0, text: 'not-sent' }), { code: 'shellClosed' })
  const r = await s.invoke({ action: 'exec', command: 'verify', terminalId, generation: 2 })
  assert.equal(r.exitCode, 0)
  assert.deepEqual(server.commands, ['wait', 'verify'])
  const journal = (await s.ui('events', { terminalId })).events
  for (const kind of ['connected', 'interrupted', 'restored', 'exit']) assert.ok(journal.some(e => e.kind === kind))
  await s.ui('disconnect', { terminalId, generation: 2 })
  assert.equal(s.service.context(s.agent.session), '')
})

test('legacy RSA host signatures work by default through probe, trust, login and recovery', timeout, async t => {
  const s = await setup(t, { options: { retries: [15] } })
  const f = await fixture(t, 0, 'ed25519', undefined, ['ssh-rsa'])
  const plain = await s.save(f.profile, { mode: 'replace', secret: { password: f.password } })
  await assert.rejects(s.ui('probe', { ...ref(plain), allowLegacyRsaHostKey: true }), { code: 'invalid' })
  const pinned = await s.trust(plain)
  assert.equal(pinned.pin, f.pin)
  assert.deepEqual(f.attempts, [])
  await s.ui('lock')
  const restored = byId(await s.ui('unlock', { master }), pinned.id)
  assert.equal(restored.network, undefined)
  const terminalId = await s.connect(restored)
  assert.deepEqual(f.attempts, ['password'])
  f.drop()
  await waitFor(s, terminalId, e => e?.generation === 2 && e.state === 'online')
  assert.deepEqual(f.attempts, ['password', 'password'])
  assert.equal(f.hostSignatures.at(-1), 'ssh-rsa')
  assert.deepEqual(f.commands, [])
  sealed(s.store)
})

test('old RSA and reconnect flags are validated but retired on read, copy, import and edit', timeout, async t => {
  const s = await setup(t)
  const network = { proxy: { type: 'direct' }, allowLegacyRsaHostKey: true, reconnect: false }
  const old = { version: 4, keys: [], folders: [], pins: {}, profiles: [{ ...basic, id: randomUUID(), revision: randomUUID(), network }] }
  const upgraded = validateCatalog(old)
  assert.equal(upgraded.autoReconnect, true)
  assert.deepEqual(upgraded.profiles[0].network, { proxy: network.proxy, forwards: [] })
  for (const flag of ['true', 1, null, {}, ['ssh-rsa']]) {
    await assert.rejects(s.save(basic, { network: { ...network, allowLegacyRsaHostKey: flag } }), { code: 'invalid' })
  }
  await assert.rejects(s.invoke({ action: 'save', profile: basic, network }), /invalid/)
  await assert.rejects(s.invoke({ action: 'save', profile: { ...basic, allowLegacyRsaHostKey: true } }), /invalid/)
  const p = await s.save(basic, { network })
  const renamed = await s.save({ ...basic, ...ref(p), name: 'legacy' })
  assert.equal(renamed.network.allowLegacyRsaHostKey, undefined)
  assert.equal(renamed.network.reconnect, undefined)
  assert.equal(s.service.publicList().profiles[0].network, undefined)
  const { backup } = await s.ui('export')
  const other = await setup(t)
  const imported = await other.ui('import', { backup, master })
  assert.equal(imported.profiles[0].network.allowLegacyRsaHostKey, undefined)
  const version = (await s.ui('list')).catalogVersion
  const view = await s.ui('copy', { ...ref(renamed), to: '', version, name: 'new' })
  assert.equal(byId(view, view.selected).network.allowLegacyRsaHostKey, undefined)
  assert.equal(byId(view, p.id).network.allowLegacyRsaHostKey, undefined)
  const moved = await s.save({ ...basic, ...ref(renamed), port: 2222 })
  assert.equal(moved.network.allowLegacyRsaHostKey, undefined)
  sealed(s.store)
})

test('manual reconnect with unsaved credential never reuses an older secret; host key changes block all retries', timeout, async t => {
  const s = await setup(t)
  const f = await fixture(t)
  const p = await s.trust(await s.save(f.profile))
  const terminalId = await s.connect(p, { secret: { password: f.password } })
  f.drop()
  const state = await waitFor(s, terminalId, e => e?.state === 'offline')
  assert.equal(state.reusable, false)
  await assert.rejects(s.ui('reconnect', { terminalId, generation: 1 }), { code: 'needSecret' })
  assert.deepEqual(f.attempts, ['password'])
  await s.ui('reconnect', { terminalId, generation: 1, secret: { password: f.password } })
  await f.close()
  await waitFor(s, terminalId, e => e?.state === 'offline')
  const replacement = await fixture(t, f.profile.port)
  await assert.rejects(s.ui('reconnect', { terminalId, generation: 2, secret: { password: f.password } }), { code: 'changed' })
  await assert.rejects(s.ui('reconnect', { terminalId, generation: 2 }), { code: 'changed' })
  assert.deepEqual(replacement.attempts, [])
  await s.ui('disconnect', { terminalId, generation: 2 })
})

test('auto retries are bounded, and locking cancels timers and blocks late reconnects', timeout, async t => {
  const s = await setup(t, { options: { retries: [10, 20] } })
  const f = await fixture(t)
  const terminalId = await s.connect(await s.prepare(f))
  await f.close()
  const failed = await waitFor(s, terminalId, e => e?.state === 'offline' && e.attempt === 2)
  assert.equal(failed.retryAt, null)
  assert.equal(failed.reason, 'refused')
  const active = await fixture(t)
  s.service.retries = [30000]
  const id = await s.connect(await s.prepare(active))
  active.drop()
  await waitFor(s, id, e => e?.state === 'waiting')
  const entry = s.service.links.get(id)
  await s.ui('lock')
  assert.equal(s.service.links.size, 0)
  assert.equal(entry.life.signal.aborted, true)
  assert.equal(s.service.context(s.agent.session), '')
  await assert.rejects(s.service.resume(entry, null, t.signal), { code: 'notConnected' })
  assert.deepEqual(active.attempts, ['password'])
})

async function checkEcho(port) {
  const socket = tcpConnect({ host: '127.0.0.1', port })
  const signal = AbortSignal.timeout(3500)
  try {
    await once(socket, 'connect', { signal })
    const reply = once(socket, 'data', { signal })
    socket.write('SSH forwarding check')
    assert.equal((await reply)[0].toString(), 'SSH forwarding check')
  } finally { socket.destroy() }
}

test('automatic and manual loopback forwarding: end-to-end TCP, pinned reconnect, stopped rules stay stopped, import inert', timeout, async t => {
  const s = await setup(t, { options: { retries: [10, 30] } })
  const f = await fixture(t)
  const remotePort = await f.echo()
  const rule = { localPort: 0, remoteHost: '127.0.0.1', remotePort }
  const network = { reconnect: true, proxy: { type: 'direct' }, forwards: [rule, { ...rule, auto: false }] }
  const p = await s.trust(await s.save(f.profile, { mode: 'replace', secret: { password: f.password }, network }))
  const terminalId = await s.connect(p)
  const control = { terminalId, generation: 1 }
  const [first, second] = (await s.ui('status')).terminals[0].forwards
  assert.ok(first.bound && first.auto && !second.bound)
  await checkEcho(first.bound)
  const manual = (await s.ui('forwardAdd', { ...control, rule })).terminals[0].forwards[2]
  await checkEcho(manual.bound)
  await s.ui('forwardStart', { ...control, id: second.id })
  await s.ui('forwardStop', { ...control, id: first.id })
  await assert.rejects(s.ui('forwardAdd', { ...control, rule: { ...rule, remoteHost: '0.0.0.1' } }), { code: 'badForward' })
  const wildcard = (await s.ui('forwardAdd', { ...control, rule: { ...rule, remoteHost: '0.0.0.0' } })).terminals[0].forwards.at(-1)
  assert.equal(wildcard.remoteHost, '0.0.0.0')
  await s.ui('forwardStop', { ...control, id: wildcard.id })
  await assert.rejects(s.invoke({ action: 'forwardAdd', ...control, rule }), /invalid/)
  const model = await s.invoke({ action: 'status' })
  assert.doesNotMatch(JSON.stringify(model), /localPort|forwards|remotePort|proxy/)
  f.drop()
  const resumed = await waitFor(s, terminalId, e => e?.generation === 2)
  assert.equal(resumed.forwards[0].bound, null)
  await checkEcho(resumed.forwards[1].bound)
  await checkEcho(resumed.forwards[2].bound)
  await assert.rejects(s.ui('forwardStop', { ...control, id: manual.id }), { code: 'staleGeneration' })
  const stopped = await s.ui('forwardStop', { terminalId, generation: 2, id: manual.id })
  assert.equal(stopped.terminals[0].forwards.length, 2)
  await s.ui('disconnect', { terminalId, generation: 2 })
  const { backup } = await s.ui('export')
  const other = await setup(t)
  const imported = await other.ui('import', { backup, master })
  assert.ok(imported.profiles[0].network.forwards.every(r => !r.auto))
  assert.equal(imported.profiles[0].pin, null)
})

test('real SSH probe, authentication and recovery use the selected proxy; proxy secrets stay outside UI and AI', timeout, async t => {
  const s = await setup(t, { options: { retries: [15] } })
  const f = await fixture(t)
  const sockets = new Set(), seen = []
  function track(c) {
    sockets.add(c); c.once('close', () => sockets.delete(c)); c.on('error', () => c.destroy()); return c
  }
  const proxyServer = tcpServer(c => {
    track(c).once('data', bytes => {
      const str = bytes.toString()
      if (!str.startsWith(`CONNECT 127.0.0.1:${f.profile.port} HTTP/1.1\r\n`) ||
        !str.includes('Basic ' + Buffer.from('demo-proxy-login:demo-proxy-secret').toString('base64'))) return c.end('HTTP/1.1 407 Denied\r\n\r\n')
      seen.push(true)
      const server = track(tcpConnect({ port: f.profile.port, host: '127.0.0.1' }, () => {
        c.write('HTTP/1.1 200 Connection established\r\n\r\n')
        c.pipe(server).pipe(c)
      }))
      c.on('close', () => server.destroy()); server.on('close', () => c.destroy())
    })
  })
  proxyServer.listen(0, '127.0.0.1'); await once(proxyServer, 'listening')
  t.after(() => new Promise(resolve => { for (const c of sockets) c.destroy(); proxyServer.close(resolve) }))
  const proxy = { type: 'http', host: '127.0.0.1', port: proxyServer.address().port, username: 'demo-proxy-login', password: 'demo-proxy-secret' }
  const p = await s.save(f.profile, { mode: 'replace', secret: { password: f.password }, network: { proxy } })
  const publicProxy = p.network.proxy
  assert.equal(p.network.proxyAuth, true)
  assert.doesNotMatch(JSON.stringify([p, s.store.record, await s.invoke({ action: 'list' })]), /demo-proxy|proxy-secret/)
  await assert.rejects(s.save({ ...f.profile, ...ref(p) }, { network: { proxy: { ...publicProxy, host: 'localhost' }, keepProxyAuth: true } }), { code: 'credentialBound' })
  const saved = await s.save({ ...f.profile, ...ref(p) }, { network: { proxy: publicProxy, keepProxyAuth: true } })
  const id = await s.connect(await s.trust(saved))
  assert.equal(seen.length, 2)
  const tagged = await s.save({ ...f.profile, ...ref(saved), tags: [{ name: 'proxy', color: '#123abc' }] }, { mode: 'keep' })
  assert.deepEqual(tagged.network, saved.network)
  const renamed = await s.save({ ...f.profile, ...ref(tagged), name: 'retained' }, { network: { proxy: publicProxy, keepProxyAuth: true } })
  f.drop()
  const next = await waitFor(s, id, e => e?.generation === 2)
  assert.equal(next.profileRevision, renamed.revision)
  assert.equal(next.route, 'http')
  assert.equal(seen.length, 3)
  const rotated = await s.save({ ...f.profile, ...ref(renamed) }, { network: { proxy: { ...proxy, password: 'test-only: replacement' } } })
  assert.equal(rotated.network.proxyAuth, true)
  assert.equal((await s.ui('status')).terminals[0].reusable, false)
  assert.equal((await s.invoke({ action: 'exec', terminalId: id, generation: 2, command: 'ok' })).exitCode, 0)
  f.drop()
  await waitFor(s, id, e => e?.state === 'offline')
  await assert.rejects(s.ui('reconnect', { terminalId: id, generation: 2 }), { code: 'stale' })
  assert.equal(seen.length, 3)
  publicOnly(rotated, next, s.service.links.get(id).profile)
  await s.ui('disconnect', { terminalId: id, generation: 2 })
  for (const sock of sockets) sock.destroy()
})

// Published interoperability vector (master-password case, not a user file):
// https://github.com/HyperSine/how-does-Xmanager-encrypt-password/blob/master/doc/how-does-Xmanager-encrypt-password.md#64-for-the-case-where-user-has-set-a-master-password
const xshellField = 'Rrm3P3AL0iDV7nBbS2bHvh7ZAvuN1NSJl8ZFL11+UJ+82+KAixa89O3OTAfRTg=='

test('profile import: known Xshell master, explicit passwords, unbound key, no trust and no credential projection', timeout, async t => {
  const s = await setup(t, { create: false, options: { device: mockDevice() } })
  const { entries } = parseImportSources([
    { name: 'Sessions/demo/hop.xsh', text: `[CONNECTION]\nHost=demo.example\nPort=2222\nProtocol=SSH\n[CONNECTION:AUTHENTICATION]\nMethod=0\nUserName=dev\nPassword=${xshellField}` },
    { text: 'host,username,password\nsecond.example,ops,test-only:very-private' },
    { text: 'Host example\n  HostName target.example\n  User dev\n  IdentityFile ~/.ssh/not-retrieved\n  ProxyCommand ignored' },
  ])
  const rows = importRows(entries.map(e => e.meta), [], '', 'lab')
  const items = rows.map((r, i) => importPayload(r, entries[i], importMode(r, null, true)))
  const body = { expectedProtection: 'none', version: null, items, xshellMaster: '123123' }
  for (const xshellMaster of [undefined, '', 'test-only:wrong', 'x'.repeat(1025)]) {
    await assert.rejects(s.ui('importProfiles', { ...body, xshellMaster }), { code: 'importUnlock' })
  }
  for (const xshell of ['bad', 'x'.repeat(22001), 'B' + xshellField.slice(1), xshellField + ' ', xshellField.slice(0, -4) + 'AA==']) {
    await assert.rejects(s.ui('importProfiles', { ...body, items: [items[1], { ...items[0], xshell }] }), { code: 'importUnlock', importIndex: 1 })
  }
  assert.equal(s.store.record, undefined)
  const view = await s.ui('importProfiles', body)
  assert.equal(view.imported, 3); assert.equal(view.importedKeys, 0); assert.equal(view.skipped, 0)
  assert.equal(view.protection, 'device'); assert.equal(s.store.commits.length, 1)
  assert.ok(view.profiles.every(p => !p.network && p.pin === null))
  assert.equal(view.profiles.find(p => p.name === 'example').saved, false)
  assert.equal(s.service.links.size, 0)
  const data = s.service.vault.read()
  assert.equal(data.profiles[0].secret.password, 'This is a test')
  assert.equal(data.profiles[0].folder, 'lab/demo'); assert.equal(data.profiles[1].secret.password, 'test-only:very-private')
  assert.doesNotMatch(JSON.stringify(data), /123123|Rrm3P3AL|not-retrieved/)
  const again = await s.ui('importProfiles', { expectedProtection: 'device', version: view.catalogVersion,
    items: [{ profile: items[0].profile, secret: { password: 'test-only:replacement' } }, items[2]] })
  assert.equal(again.skipped, 2); assert.equal(again.imported, 0)
  assert.deepEqual(s.service.vault.read(), data)
  const publicData = [view, again, await s.invoke({ action: 'list' }), s.store.commits, s.requests]
  publicOnly(...publicData)
  assert.doesNotMatch(JSON.stringify(publicData), /This is a test|Rrm3P3AL|not-retrieved|xshellMaster/)
})

test('profile import: Xshell-encrypted passphrase verifies a separately supplied key; remembering remains opt-in', timeout, async t => {
  const s = await setup(t)
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1',
    privateKeyEncoding: { format: 'pem', type: 'sec1', cipher: 'aes-256-cbc', passphrase: 'This is a test' } })
  const make = (name, rememberPassphrase) => ({ profile: { ...basic, name }, keyName: 'deployment', secret: { privateKey },
    rememberPassphrase, xshell: xshellField })
  const a = make('verify once', false), b = make('remember', true)
  const payload = { items: [a, b], expectedProtection: 'master', version: s.service.catalogStamp, xshellMaster: '123123' }
  const initial = s.store.commits.length
  await assert.rejects(s.ui('importProfiles', { ...payload, items: [a, { ...b, secret: { privateKey, passphrase: 'ambiguous' } }] }), { code: 'invalid' })
  await assert.rejects(s.ui('importProfiles', { ...payload, items: [a, { ...b, xshell: undefined, secret: { privateKey, passphrase: 'wrong' } }] }), { code: 'badKey' })
  assert.equal(s.store.commits.length, initial)
  const view = await s.ui('importProfiles', payload)
  assert.equal(view.importedKeys, 2); assert.equal(view.imported, 2)
  assert.equal(view.profiles.find(p => p.name === 'verify once').needsPassphrase, true)
  const linked = view.profiles.find(p => p.name === 'remember')
  assert.equal(linked.hasPassphrase, true)
  const keyRef = ref(view.keys.find(k => k.id === linked.keyId))
  const reuse = await s.ui('importProfiles', { expectedProtection: 'master', version: view.catalogVersion,
    items: [{ profile: basic, keyRef }, { profile: basic }] })
  assert.equal(reuse.imported, 1); assert.equal(reuse.skipped, 1); assert.equal(reuse.importedKeys, 0)
  assert.equal(reuse.profiles.find(p => p.name === basic.name).keyId, linked.keyId)
  assert.equal(s.service.vault.read().keys.filter(k => k.secret.passphrase).length, 1)
  publicOnly(view, reuse); sealed(s.store)
})

test('profile import: real loopback password and JSON private key logins require a separate host trust decision', timeout, async t => {
  const s = await setup(t), f = await fixture(t)
  const { entries } = parseImportSources([{ text: JSON.stringify([{ ...f.profile, password: f.password },
    { ...f.profile, name: 'use key', auth: 'key', ...f.secret }]) }])
  const items = importRows(entries.map(e => e.meta), [], '', '').map((row, i) =>
    importPayload(row, entries[i], importMode(row, null, true), null, { keyName: 'login', rememberPassphrase: true }))
  const view = await s.ui('importProfiles', { items, expectedProtection: 'master', version: s.service.catalogStamp })
  assert.equal(view.imported, 2); assert.equal(view.importedKeys, 1)
  assert.equal(view.keys[0].keyType, 'Ed25519')
  assert.equal(view.keys[0].publicPreview, publicKeyPreview(keyFileInfo(f.secret.privateKey).publicKey))
  assert.ok(view.profiles.every(p => p.saved && !p.pin)); assert.deepEqual(f.attempts, [])
  await s.connect(await s.trust(view.profiles.find(p => p.auth === 'password')))
  await s.connect((await s.ui('list')).profiles.find(p => p.auth === 'key'))
  assert.ok(f.attempts.includes('password') && f.attempts.includes('publickey'))
  publicOnly(view, await s.ui('list')); sealed(s.store)
})

test('profile import: reject revisions, extra fields, oversized selections, stale keys, lock and interrupted writes atomically', timeout, async t => {
  const s = await setup(t)
  const body = { version: s.service.catalogStamp, expectedProtection: 'master', items: [{ profile: basic }] }
  const previous = structuredClone(s.store.record)
  for (const bad of [{ revision: randomUUID() }, { keyId: randomUUID() }, { network: {} }, { pin: 'bad' }, { id: randomUUID() }]) {
    await assert.rejects(s.ui('importProfiles', { ...body, items: [...body.items, { profile: { ...basic, ...bad } }] }), { code: 'invalid' })
  }
  await assert.rejects(s.ui('importProfiles', body, { scope: { ...s.scope, peer: 'other' } }), { code: 'vaultLocked' })
  await assert.rejects(s.ui('importProfiles', { ...body, expectedProtection: undefined }), { code: 'vaultMode' })
  await assert.rejects(s.ui('importProfiles', { ...body, version: null }), { code: 'stale' })
  await assert.rejects(s.ui('importProfiles', { ...body, items: new Array(201).fill(body.items[0]) }), { code: 'importLimit' })
  await assert.rejects(s.ui('importProfiles', { ...body, items: new Array(17).fill({ profile: basic, secret: {} }) }), { code: 'importKeyLimit' })
  await assert.rejects(s.ui('importProfiles', { ...body, items: [...body.items,
    { profile: { ...basic, name: 'missing key' }, keyRef: { id: randomUUID(), revision: randomUUID() } }] }), { code: 'stale' })
  const controller = new AbortController(), pending = s.ui('importProfiles', body, { signal: controller.signal })
  controller.abort()
  await assert.rejects(pending, { code: 'cancelled' })
  s.store.beforeCommit = () => { throw Error('test-only: storage failure') }
  await assert.rejects(s.ui('importProfiles', body), { code: 'vaultStorage' })
  assert.deepEqual(previous, s.store.record); assert.equal((await s.ui('list')).profiles.length, 0)
  s.store.beforeCommit = undefined
  const first = s.save({ ...basic, name: 'concurrent' })
  const stale = s.ui('importProfiles', body)
  await first; await assert.rejects(stale, { code: 'stale' })
  assert.equal((await s.ui('list')).profiles.length, 1)
  await s.ui('lock'); await assert.rejects(s.ui('importProfiles', body), { code: 'vaultLocked' })
})

function mockDevice() {
  let key
  return { reads: 0, async protect(bytes) { key = Buffer.from(bytes); return { provider: 'keychain', token: 'a'.repeat(48) } },
    async recover() { this.reads++; return Buffer.from(key) }, async forget() { key?.fill(0) } }
}

test('device protection by default on first save; passive watches never unlock, explicit locks and master passwords survive entry', timeout, async t => {
  const device = mockDevice()
  const s = await setup(t, { create: false, options: { device } })
  assert.equal((await s.ui('list')).protection, 'none')
  assert.equal((await s.ui('enter')).configured, false)
  await assert.rejects(s.ui('temporary'), { code: 'vaultLocked' })
  assert.equal(s.store.record, undefined)
  await assert.rejects(s.ui('save', { profile: { ...basic, port: 0 }, expectedProtection: 'none' }), { code: 'badPort' })
  assert.equal(s.store.record, undefined)
  const f = await fixture(t)
  const first = await s.save(f.profile, { expectedProtection: 'none', mode: 'replace', secret: { password: f.password } })
  assert.equal(s.store.commits.length, 1)
  assert.equal(s.store.record.payload.kdf, 'device')
  const p = await s.trust(first)
  const terminalId = await s.connect(p)
  await s.ui('disconnect', { terminalId })
  await assert.rejects(s.ui('export'), { code: 'masterInvalid' })
  const portable = await s.ui('export', { backupPassword: master })
  assert.equal(portable.backup.version, 1)
  const installed = await s.ui('list')
  assert.equal(installed.protection, 'device')
  assert.equal(installed.profiles[0].id, p.id)
  publicOnly(installed, s.store.record)
  await s.ui('lock')
  assert.equal((await s.ui('list')).protection, 'device')
  assert.equal((await s.ui('enter')).unlocked, false)
  assert.equal(device.reads, 1)
  await s.stop()
  const reboot = await setup(t, { store: s.store, create: false, options: { device } })
  assert.equal((await reboot.ui('list')).unlocked, false)
  assert.equal((await reboot.ui('status')).canResume, true)
  await assert.rejects(reboot.invoke({ action: 'list' }), /vaultLocked/)
  assert.equal(device.reads, 1)
  assert.equal((await reboot.ui('enter')).profiles[0].id, p.id)
  assert.equal(device.reads, 2)
  await reboot.ui('lock')
  await reboot.ui('unlockDevice')
  assert.equal((await reboot.ui('setMaster', { next: master })).protection, 'master')
  await reboot.ui('lock')
  await assert.rejects(reboot.ui('unlockDevice'), { code: 'vaultMode' })
  assert.equal((await reboot.ui('enter')).unlocked, false)
  await assert.rejects(reboot.ui('save', { profile: basic, expectedProtection: 'none' }), { code: 'vaultMode' })
  assert.equal((await reboot.ui('unlock', { master })).profiles[0].id, p.id)
  await assert.rejects(reboot.ui('useDevice', { master: otherMaster }), { code: 'vaultAuth' })
  assert.equal((await reboot.ui('useDevice', { master })).protection, 'device')
})

test('first folder and first import use device protection, and a failed OS store never falls back to cleartext', timeout, async t => {
  const s = await setup(t, { create: false, options: { device: mockDevice() } })
  const input = { from: '', to: 'Demo/Web', version: null, expectedProtection: 'none' }
  assert.deepEqual((await s.ui('folder', input)).folders, ['Demo', 'Demo/Web'])
  await assert.rejects(s.ui('folder', input), { code: 'vaultMode' })
  await s.save(basic)
  const { backup } = await s.ui('export', { backupPassword: master })
  const imported = await setup(t, { create: false, options: { device: mockDevice() } })
  assert.equal((await imported.ui('import', { backup, master, expectedProtection: 'none' })).imported, 1)
  assert.equal(imported.store.record.payload.kdf, 'device')
  const failed = await setup(t, { create: false, options: { device: { async protect() { throw Error('not available') } } } })
  await assert.rejects(failed.ui('folder', input), { code: 'deviceUnavailable' })
  assert.equal(failed.store.record, undefined)
  assert.equal(failed.service.unlocked, false)
  await failed.ui('create', { master })
  assert.equal((await failed.ui('list')).protection, 'master')
})

test('a delayed credentials check cannot attach a terminal to a replacement Agent or change protection', timeout, async t => {
  const s = await setup(t, { create: false, options: { device: mockDevice() } })
  const f = await fixture(t)
  await s.ui('createDevice')
  const p = await s.trust(await s.save(f.profile))
  const gate = Promise.withResolvers()
  s.store.tail = gate.promise
  const pending = s.connect(p, { secret: { password: f.password }, remember: true, expectedProtection: 'device' })
  await assert.rejects(s.ui('setMaster', { next: master }), { code: 'busy' })
  s.service.release(s.agent.id)
  s.agents.set(s.agent.id, { ...s.agent })
  gate.resolve()
  await assert.rejects(pending, { code: 'cancelled' })
  assert.deepEqual(f.attempts, [])
  assert.equal(s.service.links.size, 0)
  await s.ui('setMaster', { next: master })
  await assert.rejects(s.ui('save', { profile: basic, expectedProtection: 'device' }), { code: 'vaultMode' })
  assert.equal((await s.ui('list')).profiles[0].saved, false)
})

test('a second login cannot replace the first terminal’s reconnect credentials', timeout, async t => {
  const s = await setup(t, { options: { retries: [15] } })
  const f = await fixture(t)
  const p = await s.prepare(f)
  const id = await s.connect(p)
  await assert.rejects(s.connect(p, { remember: true, secret: { password: 'other' } }), { code: 'rememberBusy' })
  assert.deepEqual(f.attempts, ['password'])
  f.drop()
  assert.equal((await waitFor(s, id, e => e?.generation === 2)).state, 'online')
  assert.deepEqual(f.attempts, ['password', 'password'])
})

test('manual bind failures never turn into automatic listeners on a later reconnect', timeout, async t => {
  const s = await setup(t, { options: { retries: [15] } })
  const f = await fixture(t)
  const block = tcpServer()
  block.listen(0, '127.0.0.1'); await once(block, 'listening')
  t.after(() => { if (block.listening) block.close() })
  const network = { forwards: [{ localPort: block.address().port, remotePort: await f.echo(), auto: false }] }
  const p = await s.trust(await s.save(f.profile, { mode: 'replace', secret: { password: f.password }, network }))
  const terminalId = await s.connect(p)
  const id = (await s.ui('status')).terminals[0].forwards[0].id
  await assert.rejects(s.ui('forwardStart', { id, terminalId, generation: 1 }), { code: 'portBusy' })
  await new Promise(resolve => block.close(resolve))
  f.drop()
  const e = await waitFor(s, terminalId, entry => entry?.generation === 2)
  assert.equal(e.forwards[0].bound, null)
  assert.equal(e.forwards[0].desired, false)
})
