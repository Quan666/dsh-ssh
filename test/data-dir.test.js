import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { openDataDir } from '../lib/data-dir.js'
import { SshError } from '../lib/validation.js'

// Entirely synthetic. Neither credentials nor real paths or programs are used.
class LocalCredentialProvider {
  name = 'credentials'
  constructor(config = {}) { this.config = config }
}
const error = code => e => e instanceof SshError && e.code === code && e.message === code && !e.cause
const unsupported = error('dataDirUnsupported')
const failed = error('dataDirFailed')
const cancelled = error('cancelled')

function fixture(platform, exit = 0) {
  const calls = [], paths = []
  const os = {
    platform, env: { SystemRoot: 'D:\\Windows', PATH: 'untrusted', SECRET: 'not for subprocesses' },
    homedir: () => platform === 'win32' ? 'D:\\Users\\User' : '/Users/User',
    async realpath(dir) { paths.push(dir); return dir },
    async stat(dir) { paths.push(dir); return { isDirectory: () => true } },
    spawn(file, args, options) {
      const child = new EventEmitter()
      child.unref = () => { child.unrefed = true }
      calls.push({ file, args, options, child })
      queueMicrotask(() => {
        if (exit instanceof Error) return child.emit('error', exit)
        child.emit('spawn')
        if (exit !== null) child.emit('close', exit)
      })
      return child
    },
  }
  const run = (config, signal) => openDataDir(new LocalCredentialProvider(config), signal, os)
  return { os, calls, paths, run }
}

test('Explorer receives only the configured parent; exit 1 or staying open is normal', async () => {
  for (const code of [1, null]) {
    const { run, os, calls, paths } = fixture('win32', code)
    os.env.DSH_HOME = 'C:\\ignored'
    assert.equal(await run({ path: 'D:/user data/密钥 & 私有/store.yml', dshHome: 'D:/ignored' }), undefined)
    const dir = 'D:\\user data\\密钥 & 私有'
    assert.deepEqual(paths, [dir, dir])
    assert.equal(calls.length, 1)
    const [{ file, args, options, child }] = calls
    assert.equal(file, 'D:\\Windows\\explorer.exe')
    assert.deepEqual(args, [dir])
    assert.deepEqual(options, { cwd: 'D:\\Windows', shell: false, stdio: 'ignore',
      env: { SystemRoot: 'D:\\Windows', WINDIR: 'D:\\Windows' } })
    assert.ok(child.unrefed)
  }
})

test('Finder uses the provider home, then nonblank DSH_HOME, then the OS home', async () => {
  const { run, os, calls } = fixture('darwin')
  os.env.DSH_HOME = '~/override'
  await run({ dshHome: '/custom/directory' })
  await run({ path: '/folder with spaces/密钥/store.yml' })
  await run({ dshHome: '~' })
  await run({ dshHome: '~\\local' })
  await run({ path: null })
  os.env.DSH_HOME = '  '
  await run()
  const dirs = ['/custom/directory', '/folder with spaces/密钥', '/Users/User', '/Users/User/local',
    '/Users/User/override', '/Users/User/.dsh']
  assert.deepEqual(calls.map(c => c.args), dirs.map(dir => ['-a', '/System/Library/CoreServices/Finder.app', dir]))
  for (const { file, options } of calls) {
    assert.equal(file, '/usr/bin/open')
    assert.equal(options.shell, false)
    assert.equal(options.stdio, 'ignore')
    assert.deepEqual(options.env, { PATH: '/usr/bin:/bin' })
  }
})

test('unknown provider or OS never falls back to a guessed path', async () => {
  const { os, calls, paths, run } = fixture('win32')
  for (const store of [null, { name: 'credentials', config: {} }, new LocalCredentialProvider(null)]) {
    await assert.rejects(openDataDir(store, undefined, os), unsupported)
  }
  os.platform = 'linux'
  await assert.rejects(run(), unsupported)
  assert.deepEqual([calls, paths], [[], []])
})

test('reject remote and ambiguous paths before any filesystem operation', async () => {
  for (const [platform, paths] of [
    ['win32', ['\\\\server\\share', '\\\\?\\C:\\vault', 'C:relative', '\\root', 'C:\\%TEMP%', 'C:\\x,/select']],
    ['darwin', ['//server/share', 'smb://server', '/Volumes/share', '/net/server', '/Network/users']],
  ]) {
    const f = fixture(platform)
    for (const dir of [...paths, 'relative', '~other', 'file:///tmp']) {
      await assert.rejects(f.run({ dshHome: dir }), unsupported)
      await assert.rejects(f.run({ path: `${dir}/store` }), unsupported)
    }
    await assert.rejects(f.run({ path: '~/store' }), unsupported)
    await assert.rejects(f.run({ dshHome: 'bad\0value' }), failed)
    assert.deepEqual([f.calls, f.paths], [[], []])
  }
})

test('canonical paths, directory type, and system executable location are checked', async () => {
  const { os, calls, run } = fixture('win32')
  os.realpath = async () => '\\\\remote\\share'
  await assert.rejects(run(), unsupported)
  os.realpath = async () => 'D:\\Vault'
  os.stat = async () => ({ isDirectory: () => false })
  await assert.rejects(run(), failed)
  os.stat = async () => ({ isDirectory: () => true })
  os.env.SystemRoot = '\\\\remote\\Windows'
  await assert.rejects(run(), unsupported)
  assert.deepEqual(calls, [])
})

test('no native path or helper diagnostics escape on stat or spawn failure', async () => {
  const failure = new Error('sensitive native path')
  const { os, run, calls } = fixture('darwin')
  os.stat = async () => { throw failure }
  await assert.rejects(run(), failed)
  assert.deepEqual(calls, [])
  for (const platform of ['win32', 'darwin']) {
    const f = fixture(platform, failure)
    await assert.rejects(f.run(), failed)
    f.os.spawn = () => { throw failure }
    await assert.rejects(f.run(), failed)
  }
  await assert.rejects(fixture('darwin', 1).run(), failed)
})

test('cancellation before dispatch or during validation launches nothing', async () => {
  const { os, paths, run, calls } = fixture('win32')
  await assert.rejects(run({}, AbortSignal.abort()), cancelled)
  assert.deepEqual(paths, [])
  const controller = new AbortController()
  os.stat = async () => { controller.abort(); return { isDirectory: () => true } }
  await assert.rejects(run({}, controller.signal), cancelled)
  assert.deepEqual(calls, [])
})
