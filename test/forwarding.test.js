import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createConnection, createServer } from 'node:net'
import test from 'node:test'
import assert from 'node:assert/strict'
import ssh2 from '../vendor/index.cjs'
import { createForwarding } from '../lib/forwarding.cjs'
import { fixture } from './fixture.js'

const host = '127.0.0.1'
const timeout = { timeout: 12000 }
const rule = (remotePort, localPort = 0, remoteHost = host) => ({ id: randomUUID(), localPort, remoteHost, remotePort })

async function setup(t, observer) {
  const f = await fixture(t)
  const ssh = new ssh2.Client()
  const events = []
  const manager = createForwarding(ssh, event => { events.push(event); observer?.(event) })
  t.after(async () => { await manager.dispose(); ssh.destroy() })
  ssh.on('error', () => {})
  await assert.rejects(manager.start(rule(80)), { code: 'forwardClosed' })
  const ready = once(ssh, 'ready')
  ssh.connect({ host, port: f.profile.port, username: f.profile.username, password: f.password,
    authHandler: ['password'], readyTimeout: 4000,
    hostVerifier: key => `SHA256:${createHash('sha256').update(key).digest('base64').slice(0, -1)}` === f.pin,
  })
  await ready
  return { f, ssh, manager, events }
}

function socketFor(t, port) {
  const socket = createConnection({ host, port })
  socket.on('error', () => {})
  socket.setTimeout(5000, () => socket.destroy(new Error('fixture timeout')))
  t.after(() => socket.destroy())
  return socket
}

async function echo(t, port, bytes) {
  const socket = socketFor(t, port)
  socket.end(bytes)
  const reply = []
  for await (const part of socket) reply.push(part)
  assert.ok(Buffer.concat(reply).equals(bytes), `incomplete echo, expected ${bytes.length} bytes`)
}

async function reusable(port) {
  const server = createServer()
  server.listen({ host, port, exclusive: true })
  try { await once(server, 'listening') }
  finally { await new Promise(resolve => server.close(resolve)) }
}

test('loopback-only authenticated direct-tcpip and exact validation, no destination contacted at bind', timeout, async t => {
  const { manager, f, ssh, events } = await setup(t)
  const good = rule(await f.echo())
  for (const input of [null, {}, { ...good, bindHost: '0.0.0.0' }, { ...good, remoteHost: 'localhost' },
    { ...good, remoteHost: '192.0.2.1' }, { ...good, remoteHost: '::ffff:127.0.0.1' }, { ...good, id: 'bad' },
    ...[true, 1, 1023, -1, 65536, '5000', 6000.5].map(localPort => ({ ...good, localPort })),
    ...[0, 65536, '3000', 6000.5, -1, null].map(remotePort => ({ ...good, remotePort }))]) {
    await assert.rejects(manager.start(input), { code: 'invalid' })
  }
  assert.throws(() => ssh.forwardOut(host, 1044, '192.0.2.1', 80, () => {}), /Invalid local/)
  assert.equal(ssh.forwardIn, undefined)
  const { localPort } = await manager.start(good)
  assert.ok(localPort >= 1024 && localPort <= 65535)
  assert.deepEqual(f.forwarded, [])
  assert.deepEqual(events, [])
  await assert.rejects(manager.start(good), { code: 'busy' })
  await assert.rejects(manager.start(rule(good.remotePort, localPort)), { code: 'portBusy' })
  await echo(t, localPort, Buffer.from('test-only: bytes\0中文'))
  assert.equal(f.forwarded.length, 1)
  assert.equal(f.forwarded[0].srcIP, host)
  assert.equal(f.forwarded[0].destIP, host)
  assert.equal(f.forwarded[0].destPort, good.remotePort)
  assert.ok(f.forwarded[0].srcPort > 0)
  await manager.stop(good.id)
  await assert.rejects(manager.stop(good.id), { code: 'forwardClosed' })
  await assert.rejects(manager.stop(2), { code: 'invalid' })
  assert.deepEqual(events, [{ id: good.id, type: 'activity' }, { id: good.id, type: 'closed' }])
  await reusable(localPort)
  assert.deepEqual(await manager.start({ ...good, localPort }), { localPort })
  await manager.dispose()
  await reusable(localPort)
  await assert.rejects(manager.start(good), { code: 'forwardClosed' })
  assert.deepEqual(f.commands, [])
  assert.deepEqual(f.pty.requests, [])
})

test('TCP binary streams exceed the SSH window, drain after input EOF and support concurrent channels', timeout, async t => {
  const { manager, f, events } = await setup(t)
  const input = rule(await f.echo())
  const { localPort } = await manager.start(input)
  await Promise.all([echo(t, localPort, randomBytes(3 * 1024 * 1024 + 59)),
    echo(t, localPort, randomBytes(60000)), echo(t, localPort, randomBytes(60000))])
  assert.equal(f.forwarded.length, 3)
  assert.ok(events.every(e => e.type === 'activity'))
})

test('an IPv6 server loopback service can be used through an IPv4-only local listener', timeout, async t => {
  const { manager, f } = await setup(t)
  let remotePort
  try { remotePort = await f.echo('::1') } catch (e) {
    if (['EADDRNOTAVAIL', 'EAFNOSUPPORT'].includes(e.code)) return t.skip('IPv6 unavailable on this machine')
    throw e
  }
  const { localPort } = await manager.start(rule(remotePort, 0, '::1'))
  await echo(t, localPort, randomBytes(128))
  assert.equal(f.forwarded[0].destIP, '::1')
  assert.equal(f.forwarded[0].srcIP, host)
})

test('SSH rejection is sanitized, does not close listener, and errors from a notifier are isolated', timeout, async t => {
  const { manager, f, events } = await setup(t, () => { throw Error('sensitive diagnostic') })
  const remotePort = await f.echo()
  const input = rule(remotePort)
  const { localPort } = await manager.start(input)
  f.pty.once('forwardRequest', (_, _accept, reject) => reject())
  const client = socketFor(t, localPort)
  const closed = new Promise(resolve => client.once('close', resolve))
  client.end('test-only: payload')
  await closed
  assert.deepEqual(events, [{ id: input.id, type: 'error', code: 'forwardRejected' }])
  await echo(t, localPort, randomBytes(64))
  assert.deepEqual(events.at(-1), { id: input.id, type: 'activity' })
})

test('stopping during channel negotiation closes the local socket and refuses late channel data', timeout, async t => {
  const { manager, f } = await setup(t)
  const input = rule(await f.echo())
  const { localPort } = await manager.start(input)
  const request = once(f.pty, 'forwardRequest')
  const client = socketFor(t, localPort)
  client.write('not forwarded')
  const closed = new Promise(resolve => client.once('close', resolve))
  const [, accept] = await request
  await Promise.all([manager.stop(input.id), closed])
  const channel = accept()
  const data = []
  channel.on('data', d => data.push(d))
  await once(channel, 'close')
  assert.deepEqual(data, [])
  await reusable(localPort)
})

test('end, close and idempotent dispose reap all established streams and listeners', timeout, async t => {
  const { manager, f, ssh, events } = await setup(t)
  const remotePort = await f.echo()
  const ports = await Promise.all([manager.start(rule(remotePort)), manager.start(rule(remotePort))])
  const active = await Promise.all(ports.map(async ({ localPort }) => {
    const client = socketFor(t, localPort)
    client.write('keep')
    assert.equal((await once(client, 'data'))[0].toString(), 'keep')
    return client
  }))
  const closed = active.map(c => new Promise(resolve => c.once('close', resolve)))
  const ended = once(ssh, 'close')
  f.drop()
  await Promise.all([...closed, ended])
  assert.equal(manager.dispose(), manager.dispose())
  await manager.dispose()
  await Promise.all(ports.map(({ localPort }) => reusable(localPort)))
  assert.equal(events.filter(x => x.type === 'closed').length, 2)
})

test('concurrent bind and stop never leave a late listener; maximum rule count applies', timeout, async t => {
  const { manager, f } = await setup(t)
  const input = rule(await f.echo())
  const active = await manager.start(input)
  await manager.stop(input.id)
  const starting = manager.start({ ...input, localPort: active.localPort })
  const stopping = manager.stop(input.id)
  await assert.rejects(starting, { code: 'forwardClosed' })
  await stopping
  await reusable(active.localPort)
  const listeners = await Promise.all(Array.from({ length: 16 }, () => manager.start(rule(input.remotePort))))
  await assert.rejects(manager.start(input), { code: 'limit' })
  await manager.dispose()
  await Promise.all(listeners.map(({ localPort }) => reusable(localPort)))
})

test('open timeout discards late data and a new local connection can still use the rule', { timeout: 15000 }, async t => {
  const { manager, f, events } = await setup(t)
  const input = rule(await f.echo())
  const { localPort } = await manager.start(input)
  const request = once(f.pty, 'forwardRequest')
  const socket = socketFor(t, localPort)
  socket.setTimeout(0)
  const closed = new Promise(resolve => socket.once('close', resolve))
  socket.write('do not replay')
  const [, accept] = await request
  await closed
  assert.deepEqual(events, [{ id: input.id, type: 'error', code: 'forwardTimeout' }])
  const ch = accept()
  const data = []
  ch.on('data', d => data.push(d))
  await once(ch, 'close')
  assert.deepEqual(data, [])
  await echo(t, localPort, randomBytes(80))
})

test('a bounded pool of simultaneous TCP streams is shared between all rules', timeout, async t => {
  const { manager, f, events } = await setup(t)
  const remotePort = await f.echo()
  const fwd = await manager.start(rule(remotePort))
  const extra = rule(remotePort)
  const overflow = await manager.start(extra)
  const active = await Promise.all(Array.from({ length: 16 }, async () => {
    const client = socketFor(t, fwd.localPort)
    client.write('keep')
    await once(client, 'data')
    return client
  }))
  const limit = socketFor(t, overflow.localPort)
  await new Promise(resolve => limit.once('close', resolve))
  assert.deepEqual(events.at(-1), { id: extra.id, type: 'error', code: 'limit' })
  assert.equal(f.forwarded.length, 16)
  const closed = active.map(c => new Promise(resolve => c.once('close', resolve)))
  await Promise.all([manager.dispose(), ...closed])
  await reusable(fwd.localPort)
  await reusable(overflow.localPort)
})
