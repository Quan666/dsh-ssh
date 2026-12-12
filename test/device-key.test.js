import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { DeviceKey, validDeviceRef } from '../lib/device-key.js'
import { SshError } from '../lib/validation.js'

const fail = e => e instanceof SshError && e.code === 'deviceUnavailable' && e.message === 'deviceUnavailable' && !e.cause
const keychain = '/Users/synthetic user/Library/Keychains/login.keychain-db'

// No command runner other than the optional synthetic DPAPI test accesses an
// OS key mechanism. The runners inspect requests; they never execute programs.
for (const platform of ['win32', 'darwin', 'linux']) {
  test(`${platform}: exact helper and fixed namespace, device secret only on stdin, no arbitrary argv`, async () => {
    const sample = randomBytes(32), wrapped = randomBytes(240)
    const requests = []
    let stored = '', account, stdinRef, returned
    const api = new DeviceKey({ platform, async run(file, args, input) {
      requests.push({ file, args })
      const text = input.toString('utf8')
      stdinRef = input
      if (platform === 'win32') {
        if (args.at(-1).includes('::Protect(')) { stored = text; return Buffer.from(wrapped.toString('base64')) }
        if (text !== wrapped.toString('base64')) throw new Error('bad DPAPI input')
        return (returned = Buffer.from(stored))
      }
      if (platform === 'darwin') {
        if (args[0] === 'login-keychain') return Buffer.from(`    "${keychain}"\n`)
        if (args.includes('-i')) {
          const m = /^add-generic-password -a ([a-f0-9]{48}) -s local\.dsh\.ssh\.vault -T "" -w ([a-f0-9]{64}) "(.*)"\n$/.exec(text)
          if (m?.[3] !== keychain) throw new Error('malformed interactive command')
          account = m[1]; stored = m[2]
          return Buffer.alloc(0)
        }
        if (args[0] === 'find-generic-password') return (returned = Buffer.from(stored + '\n'))
      } else {
        if (args[0] === 'store') { account = args.at(-1); stored = text; return Buffer.alloc(0) }
        if (args[0] === 'lookup') return (returned = Buffer.from(stored))
      }
      return Buffer.alloc(0)
    } })
    const ref = await api.protect(sample)
    assert.ok(validDeviceRef(ref))
    assert.equal(stored, sample.toString(platform === 'win32' ? 'base64' : 'hex'))
    assert.ok(stdinRef.every(b => b === 0))
    const key = await api.recover(ref)
    assert.ok(key.equals(sample))
    assert.ok(returned.every(b => b === 0))
    await api.forget(ref)
    for (const { file, args } of requests) {
      assert.equal(file, ({ win32: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', darwin: '/usr/bin/security', linux: '/usr/bin/secret-tool' })[platform])
      for (const format of ['base64', 'base64url', 'hex']) {
        assert.ok(!JSON.stringify([args, ref]).includes(sample.toString(format)))
      }
    }
    const argv = requests.map(x => x.args)
    if (platform === 'win32') {
      assert.equal(ref.token, wrapped.toString('base64url'))
      assert.equal(argv.length, 2)
      for (const args of argv) {
        assert.deepEqual(args.slice(0, 4), ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command'])
        assert.match(args.at(-1), /::CurrentUser/)
        assert.match(args.at(-1), /\[Console\]::In\.ReadToEnd\(\)/)
        assert.doesNotMatch(args.at(-1), /LocalMachine|Invoke-Expression|Write-Host|ExecutionPolicy/i)
      }
    } else if (platform === 'darwin') {
      assert.equal(ref.token, account)
      assert.deepEqual(argv, [
        ['login-keychain'], ['-q', '-i'],
        ['login-keychain'], ['find-generic-password', '-a', account, '-s', 'local.dsh.ssh.vault', '-w', keychain],
        ['login-keychain'], ['delete-generic-password', '-a', account, '-s', 'local.dsh.ssh.vault', keychain],
      ])
    } else {
      assert.equal(ref.token, account)
      const fields = ['service', 'local.dsh.ssh.vault', 'account', account]
      assert.deepEqual(argv, [['store', '--label=DSH SSH vault', ...fields], ['lookup', ...fields], ['clear', ...fields]])
    }
    sample.fill(0); key.fill(0)
  })
}

test('device API rejects malformed references, wrong platforms and invalid key lengths before spawn', async () => {
  let calls = 0
  const key = randomBytes(32)
  const run = async () => { ++calls; throw Error('unexpected') }
  const api = new DeviceKey({ platform: 'darwin', run })
  for (const data of [null, {}, 'bad', key.subarray(1), randomBytes(33)]) await assert.rejects(api.protect(data), fail)
  for (const token of ['', 'abc', '-w', 'a'.repeat(48) + '\n', 'b'.repeat(47) + ';', 'A'.repeat(48), 4, null]) {
    const ref = { provider: 'keychain', token }
    await assert.rejects(api.recover(ref), fail)
    await assert.rejects(api.forget(ref), fail)
  }
  await assert.rejects(api.recover({ provider: 'secret-service', token: 'c'.repeat(48) }), fail)
  await assert.rejects(api.protect(key, AbortSignal.abort()), fail)
  await assert.rejects(new DeviceKey({ platform: 'other', run }).protect(key), fail)
  assert.equal(calls, 0)
  assert.equal(validDeviceRef({ provider: 'dpapi', token: 'ABCD' }), false)
  assert.equal(validDeviceRef({ provider: 'dpapi', token: 'a'.repeat(6145) }), false)
})

test('helper diagnostics, unsafe login path, malformed output and timeout/cancellation never leak', async () => {
  const sample = randomBytes(32)
  for (const path of ['malformed', `"${keychain}"\nsecond-command`, `"/Users/q\"/Library/Keychains/login.keychain-db"`,
    `"/Users/path/../q/Library/Keychains/login.keychain-db"`, '"/tmp/fake"', `"/Users/q\n/Library/Keychains/login.keychain-db"`]) {
    const requests = []
    const api = new DeviceKey({ platform: 'darwin', run: async (file, args) => { requests.push(args); return Buffer.from(path) } })
    await assert.rejects(api.protect(sample), fail)
    assert.deepEqual(requests, [['login-keychain']])
  }
  const ref = { provider: 'secret-service', token: 'f'.repeat(48) }
  for (const output of [null, Buffer.alloc(8200), Buffer.from('z'.repeat(64)), Buffer.from('a'.repeat(65)), Buffer.alloc(0)]) {
    const api = new DeviceKey({ platform: 'linux', run: async () => output })
    await assert.rejects(api.recover(ref), fail)
  }
  const bad = new DeviceKey({ platform: 'linux', run: async () => { throw Error('sensitive helper stderr') } })
  await assert.rejects(bad.protect(sample), fail)
  await assert.rejects(bad.recover(ref), fail)
  await assert.rejects(bad.forget(ref), fail)
  const c = new AbortController()
  const output = Buffer.from(sample.toString('hex'))
  const aborted = new DeviceKey({ platform: 'linux', run: async () => { c.abort(); return output } })
  await assert.rejects(aborted.recover(ref, c.signal), fail)
  assert.ok(output.every(b => !b))
})

// Opt-in only: never run an OS helper on test hosts unless explicitly requested.
if (process.platform === 'win32' && process.env.DSH_SSH_VERIFY_DPAPI === '1') {
  test('Windows CurrentUser DPAPI in-memory random round-trip without DSH storage', { timeout: 65000 }, async () => {
    const api = new DeviceKey(), sample = randomBytes(32)
    let key
    try {
      const ref = await api.protect(sample)
      assert.equal(ref.provider, 'dpapi')
      key = await api.recover(ref)
      assert.ok(key.equals(sample))
    } finally { key?.fill(0); sample.fill(0) }
  })
}
