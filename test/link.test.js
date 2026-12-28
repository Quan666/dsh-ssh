import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createHash } from 'node:crypto'
import ssh2 from '../vendor/index.cjs'
import { Link } from '../lib/link.js'
import { fixture } from './fixture.js'

const size = { cols: 100, rows: 28 }
const greeting = '\x1b[32m测试\x1b[0m $ '
const noop = () => {}
const run = (link, command = 'exec', timeoutSec = 3) => link.run({ command, timeoutSec })

test('user-only PTY: no automatic input, UTF-8, ANSI, Ctrl keys, resize, exec isolation and reopen', { timeout: 11000 }, async t => {
  const f = await fixture(t)
  const { pty } = f
  const link = new Link(noop)
  let ends = 0
  try {
    await assert.rejects(link.openShell(size, null, noop, noop), { code: 'lost' })
    await link.open(f.profile, f.pin, f.secret)
    assert.deepEqual(pty.requests, [])
    const request = once(pty, 'request')
    const greeted = Promise.withResolvers()
    const echoed = Promise.withResolvers()
    const echo = '输入 🧪\r\x03\x1b[D\x1b[A\u0000'
    const fragmented = Promise.withResolvers()
    const end = Promise.withResolvers()
    let output = ''
    function onData(s) {
      output += s
      if (output.includes(greeting)) greeted.resolve()
      if (output.includes(echo)) echoed.resolve()
      if (output.includes('日本')) fragmented.resolve()
    }
    const initial = new AbortController()
    const opening = link.openShell(size, initial.signal, onData, () => { ++ends; end.resolve() })
    await assert.rejects(link.openShell(size, null, noop, noop), { code: 'shellBusy' })
    assert.equal(await opening, true)
    initial.abort() // A finished open request is not the channel's lifetime.
    const [args] = await request
    assert.deepEqual(args, { ...size, width: 0, height: 0, term: 'xterm-256color', modes: {} })
    await greeted.promise
    assert.equal(output, greeting)
    assert.deepEqual(pty.requests, ['pty', 'shell'])
    assert.deepEqual(pty.received, [])
    assert.deepEqual(f.commands, [])
    assert.equal(link.busy, false)
    await assert.rejects(link.openShell(size, null, noop, noop), { code: 'shellBusy' })
    const resize = once(pty, 'resize')
    link.shellResize({ cols: 80, rows: 31 })
    link.shellResize({ cols: 140, rows: 45 })
    assert.deepEqual((await resize)[0], { cols: 140, rows: 45, width: 0, height: 0 })
    await link.shellInput(echo)
    const result = await run(link, 'private-exec')
    await echoed.promise
    assert.equal(result.stdout, '回显：private-exec')
    assert.equal(result.stderr, 'stderr 示例')
    assert.equal(output, greeting + echo)
    assert.deepEqual(f.commands, ['private-exec'])
    assert.equal(Buffer.concat(pty.received).toString('utf8'), echo)
    const bytes = Buffer.from('日本')
    pty.sessions[0].write(bytes.subarray(0, 2))
    pty.sessions[0].write(bytes.subarray(2))
    await fragmented.promise
    pty.sessions[0].stderr.write('stderr-pty')
    pty.sessions[0].end()
    await end.promise
    assert.equal(output, greeting + echo + '日本stderr-pty')
    assert.throws(() => link.shellInput('closed'), { code: 'shellClosed' })
    assert.throws(() => link.shellResize(size), { code: 'shellClosed' })
    assert.equal(ends, 1)
    const next = Promise.withResolvers()
    await link.openShell(size, null, next.resolve, () => { ++ends })
    assert.equal(await next.promise, greeting)
    const closed = once(pty, 'closed')
    link.closeShell(); link.closeShell()
    await closed
    assert.equal(ends, 2)
    assert.equal((await run(link)).exitCode, 0)
    assert.deepEqual(pty.requests, ['pty', 'shell', 'pty', 'shell'])
  } finally { await link.close() }
})

test('PTY errors, validation, opening cancellation and callback failure never tear down exec', { timeout: 8000 }, async t => {
  const f = await fixture(t)
  const link = new Link(noop)
  const { pty } = f
  try {
    await link.open(f.profile, f.pin, { password: f.password })
    for (const invalid of [null, {}, { ...size, rows: 0 }, { ...size, cols: 1001 }, { ...size, rows: 12.5 }]) {
      await assert.rejects(link.openShell(invalid, null, noop, noop), { code: 'invalid' })
    }
    await assert.rejects(link.openShell(size, AbortSignal.abort(), noop, noop), { code: 'cancelled' })
    assert.deepEqual(pty.requests, [])
    for (const mode of ['reject-pty', 'reject-shell']) {
      pty.mode = mode
      await assert.rejects(link.openShell(size, null, noop, noop), { code: 'shellRejected' })
    }
    pty.mode = 'stall'
    const ac = new AbortController()
    const req = once(pty, 'request')
    const opening = link.openShell(size, ac.signal, noop, noop)
    await req
    ac.abort()
    await assert.rejects(opening, { code: 'cancelled' })
    assert.equal((await run(link)).exitCode, 0)
    pty.mode = 'accept'
    const end = Promise.withResolvers()
    await link.openShell(size, null, () => { throw new Error('presentation failure') }, end.resolve)
    await end.promise
    await link.openShell(size, null, noop, noop)
    assert.throws(() => link.shellInput('你'.repeat(6000)), { code: 'tooLarge' })
    assert.throws(() => link.shellInput(null), { code: 'invalid' })
    assert.throws(() => link.shellResize({ ...size, rows: -1 }), { code: 'invalid' })
    const writes = Array.from({ length: 4 }, () => link.shellInput('a'.repeat(16384)))
    assert.throws(() => link.shellInput('z'), { code: 'busy' })
    link.closeShell()
    await Promise.all(writes.map(write => assert.rejects(write, { code: 'shellClosed' })))
    assert.equal((await run(link)).exitCode, 0)
  } finally { await link.close() }
})

test('PTY delivery applies backpressure, keeps final output and does not mix into exec', { timeout: 9000 }, async t => {
  const f = await fixture(t)
  const link = new Link(noop)
  const resume = Promise.withResolvers()
  try {
    await link.open(f.profile, f.pin, { password: f.password })
    const start = Promise.withResolvers(), end = Promise.withResolvers()
    const packets = []
    await link.openShell(size, null, text => {
      packets.push(text)
      start.resolve()
      return resume.promise
    }, end.resolve)
    await start.promise
    const bulk = Buffer.from('中'.repeat(48000) + '✓ final')
    f.pty.sessions[0].end(bulk)
    const r = await run(link, 'parallel')
    assert.equal(r.stdout, '回显：parallel')
    assert.deepEqual(packets, [greeting])
    resume.resolve()
    await end.promise
    assert.equal(packets.join(''), greeting + bulk.toString('utf8'))
    assert.ok(packets.length >= 10)
    assert.ok(packets.every(s => Buffer.byteLength(s) <= 16388))
  } finally { resume.resolve(); await link.close() }
})

test('PTY and pending exec close exactly once on timeout; termination exists before onClose', { timeout: 7000 }, async t => {
  const f = await fixture(t)
  const events = []
  const link = new Link(code => { events.push([code, link.termination instanceof Promise]) })
  try {
    await link.open(f.profile, f.pin, { password: f.password })
    const exec = once(f.pty, 'exec')
    const pending = run(link, 'wait', 1)
    await exec
    await link.openShell(size, null, noop, () => events.push('end'))
    await assert.rejects(pending, { code: 'timedOut' })
    await link.close()
    assert.deepEqual(events, ['end', ['timedOut', true]])
  } finally { await link.close() }
})

test('an unresponsive PTY request times out in 10 seconds without dropping the SSH connection', { timeout: 16000 }, async t => {
  const f = await fixture(t)
  const link = new Link(noop)
  try {
    await link.open(f.profile, f.pin, { password: f.password })
    f.pty.mode = 'stall'
    const start = performance.now()
    let ends = 0
    await assert.rejects(link.openShell(size, null, noop, () => { ++ends }), { code: 'timedOut' })
    assert.ok(performance.now() - start >= 9900)
    assert.equal(ends, 0)
    assert.deepEqual(f.pty.requests, ['pty'])
    assert.equal((await run(link)).exitCode, 0)
    f.pty.mode = 'accept'
    await link.openShell(size, null, noop, () => { ++ends })
    await link.close('idle')
    assert.equal(ends, 1)
  } finally { await link.close() }
})

test('RSA host probes accept SHA-2 or legacy SHA-1 by default with the same SHA-256 pin and no authentication', { timeout: 15000 }, async t => {
  const pair = ssh2.utils.generateKeyPairSync('rsa', { bits: 2048 })
  const pin = 'SHA256:' + createHash('sha256').update(ssh2.utils.parseKey(pair.public).getPublicSSH()).digest('base64').slice(0, -1)
  for (const signature of ['ssh-rsa', 'rsa-sha2-256', 'rsa-sha2-512']) {
    let attempts = 0
    const server = new ssh2.Server({ hostKeys: [pair.private], algorithms: { serverHostKey: [signature] } }, client => {
      client.on('error', noop)
      client.on('authentication', ctx => { attempts++; ctx.reject() })
    })
    const link = new Link(noop)
    try {
      server.listen(0, '127.0.0.1')
      await once(server, 'listening', { signal: t.signal })
      const probe = link.open({ host: '127.0.0.1', port: server.address().port, username: 'tester' }, undefined, undefined, t.signal)
      assert.equal(await probe, pin)
      assert.equal(attempts, 0)
    } finally {
      await link.close()
      await new Promise(resolve => server.close(resolve))
    }
  }
})

test('default host policy prefers SHA-2 even when the server offers ssh-rsa first', { timeout: 15000 }, async t => {
  const f = await fixture(t, 0, 'ed25519', undefined, ['ssh-rsa', 'rsa-sha2-256', 'rsa-sha2-512'])
  const link = new Link(noop)
  try {
    await link.open(f.profile, f.pin, { password: f.password }, t.signal)
    assert.deepEqual(f.hostSignatures, ['rsa-sha2-512'])
    assert.deepEqual(f.attempts, ['password'])
  } finally { await link.close() }
})

test('ssh-rsa host support still enforces pins before login and only signs RSA user authentication with SHA-2', { timeout: 15000 }, async t => {
  const f = await fixture(t, 0, 'rsa', undefined, ['ssh-rsa'])
  async function open(pin) {
    const link = new Link(noop)
    try { return await link.open(f.profile, pin, pin ? f.secret : undefined, t.signal) }
    finally { await link.close() }
  }
  assert.equal(await open(null), f.pin)
  await assert.rejects(open('SHA256:' + 'x'.repeat(43)), { code: 'changed' })
  assert.deepEqual(f.attempts, [])
  assert.equal(await open(f.pin), true)
  assert.equal(f.hostSignatures.at(-1), 'ssh-rsa')
  assert.equal(f.signatures.length, 1)
  assert.ok(['sha256', 'sha512'].includes(f.signatures[0]))
})

test('host compatibility does not enable SHA-1 key exchange, CBC or SHA-1 MACs; report only fixed mismatch codes', { timeout: 15000 }, async t => {
  const key = ssh2.utils.generateKeyPairSync('ed25519')
  for (const [algorithms, code] of [
    [{ kex: ['diffie-hellman-group14-sha1'] }, 'kexMismatch'],
    [{ cipher: ['aes128-cbc'] }, 'cipherMismatch'],
    [{ cipher: ['aes128-ctr'], hmac: ['hmac-sha1'] }, 'macMismatch'],
  ]) {
    let attempted = false
    const server = new ssh2.Server({ hostKeys: [key.private], algorithms }, client => {
      client.on('error', noop)
      client.on('authentication', ctx => { attempted = true; ctx.reject() })
    })
    const link = new Link(noop)
    try {
      server.listen(0, '127.0.0.1')
      await once(server, 'listening', { signal: t.signal })
      await assert.rejects(link.open({ host: '127.0.0.1', port: server.address().port, username: 'tester' },
        undefined, undefined, t.signal), { code, message: code })
      assert.equal(attempted, false)
    } finally {
      await link.close()
      await new Promise(resolve => server.close(resolve))
    }
  }
})

for (const algo of ['rsa', 'ecdsa']) {
  test(`encrypted ${algo} key signs a real SSH login`, { timeout: 12000 }, async t => {
    const f = await fixture(t, 0, algo)
    const link = new Link(() => {})
    try {
      await link.open(f.profile, f.pin, f.secret)
      if (algo === 'rsa') assert.ok(['sha256', 'sha512'].includes(f.signatures[0]))
      assert.equal((await link.run({ command: 'ok', timeoutSec: 1 })).exitCode, 0)
    } finally { await link.close() }
  })
}

test('SSH probe, password, encrypted OpenSSH key and exec over loopback', { timeout: 20000 }, async t => {
  const f = await fixture(t)
  const links = []
  function fresh() {
    const link = new Link(() => {})
    links.push(link)
    return link
  }
  try {
    assert.equal(await fresh().open(f.profile), f.pin)
    assert.deepEqual(f.attempts, [])
    await assert.rejects(fresh().open(f.profile, 'SHA256:' + 'x'.repeat(43), { password: f.password }), { code: 'changed' })
    assert.deepEqual(f.attempts, [])
    await assert.rejects(fresh().open(f.profile, f.pin, { password: 'wrong' }), { code: 'authFailed' })
    await assert.rejects(fresh().open(f.profile, f.pin, { ...f.secret, passphrase: 'wrong' }), { code: 'badKey' })
    const ssh = fresh()
    await ssh.open(f.profile, f.pin, { password: f.password })
    assert.deepEqual(f.commands, [])
    const run = command => ssh.run({ command, timeoutSec: 3 })
    const r = await run('fail')
    assert.equal(r.stdout, '回显：fail')
    assert.equal(r.stderr, 'stderr 示例')
    assert.equal(r.exitCode, 7)
    assert.equal((await run('unknown')).exitCode, null)
    const long = await run('long')
    assert.equal(long.truncated, true)
    assert.equal(long.stdout.length, 24576)
    await assert.rejects(run('deny'), { code: 'execRejected' })
    const key = fresh()
    await key.open(f.profile, f.pin, f.secret)
    const result = await key.run({ command: 'check-key', timeoutSec: 2 })
    assert.equal(result.exitCode, 0)
    assert.equal(result.stdout, '回显：check-key')
    assert.deepEqual(f.commands, ['fail', 'unknown', 'long', 'deny', 'check-key'])
    const waiting = ssh.run({ command: 'wait', timeoutSec: 1 })
    assert.throws(() => run('blocked'), { code: 'busy' })
    await assert.rejects(waiting, { code: 'timedOut' })
    assert.equal(ssh.closed, true)
  } finally {
    await Promise.all(links.map(l => l.close()))
  }
})
