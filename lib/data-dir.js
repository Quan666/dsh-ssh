import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { realpath, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { posix, win32 } from 'node:path'
import { check, SshError } from './validation.js'

const host = { platform: process.platform, env: process.env, homedir, realpath, stat, spawn }
const unsupported = 'dataDirUnsupported'
const failed = 'dataDirFailed'

// Check before normalization (which can hide a leading //) and again after
// realpath. Explorer also interprets commas, environment strings and CLSIDs.
function local(value, path) {
  check(typeof value === 'string' && value.isWellFormed() && !/\p{Cc}/u.test(value), failed)
  if (path === win32) {
    check(/^[a-z]:[\\/]/i.test(value) && !/[:"<>|*?%,]|\.\{/.test(value.slice(2)), unsupported)
  } else {
    check(/^\/(?!\/)/.test(value) && !/^\/(net|Network|Volumes)(\/|$)/i.test(path.resolve(value)), unsupported)
  }
  return path.resolve(value)
}

// Match dsh-credentials-local's resolveSpec and dsh-home-paths. Only the
// home setting expands ~; never resolve relative paths against the workspace.
function directory(store, path, os) {
  check(store?.name === 'credentials' && Object.getPrototypeOf(store)?.constructor?.name === 'LocalCredentialProvider', unsupported)
  const config = store.config
  check(config && typeof config === 'object' && !Array.isArray(config), unsupported)
  if (config.path != null) {
    const file = local(config.path, path)
    check(!/[\\/]$/.test(config.path) && !['', '.', '..'].includes(path.basename(config.path)), failed)
    return path.dirname(file)
  }
  const home = config.dshHome ?? (os.env.DSH_HOME?.trim() ? os.env.DSH_HOME : '~/.dsh')
  check(typeof home === 'string', failed)
  return local(/^~([\\/]|$)/.test(home) ? path.join(local(os.homedir(), path), home.slice(2)) : home, path)
}

// Only the Host supplies the store. The OS adapter is replaceable in tests;
// no request field selects a path or a command, and no path leaves the Host.
export async function openDataDir(store, signal, os = host) {
  try {
    signal?.throwIfAborted()
    const windows = os.platform === 'win32'
    check(windows || os.platform === 'darwin', unsupported)
    const path = windows ? win32 : posix
    const dir = local(await os.realpath(directory(store, path, os)), path)
    check((await os.stat(dir)).isDirectory(), failed)
    signal?.throwIfAborted()
    const options = { shell: false, stdio: 'ignore' }
    if (windows) {
      const root = os.env.SystemRoot
      check(/^[a-z]:\\Windows$/i.test(root), unsupported)
      const child = os.spawn(win32.join(root, 'explorer.exe'), [dir], {
        ...options, cwd: root, env: { SystemRoot: root, WINDIR: root },
      })
      // Explorer may remain running or hand off successfully and exit 1.
      // Do not wait for the window or kill a user's Explorer on cancellation.
      await once(child, 'spawn')
      child.unref()
    } else {
      const child = os.spawn('/usr/bin/open', ['-a', '/System/Library/CoreServices/Finder.app', dir], {
        ...options, cwd: '/', env: { PATH: '/usr/bin:/bin' }, signal, timeout: 5000,
      })
      const [code] = await once(child, 'close')
      check(code === 0, failed)
    }
    signal?.throwIfAborted()
  } catch (error) {
    if (signal?.aborted) throw new SshError('cancelled')
    throw new SshError(error instanceof SshError && error.code === unsupported ? unsupported : failed)
  }
}
