import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { check, SshError } from './validation.js'

// Only random device keys are ever passed to these helpers. No command line
// contains a secret, profile name, SSH endpoint, user-supplied path or script.
const WINDOWS = 'C:\\Windows'
const SYSTEM32 = WINDOWS + '\\System32'
const POWERSHELL = SYSTEM32 + '\\WindowsPowerShell\\v1.0\\powershell.exe'
const SECURITY = '/usr/bin/security'
const SECRET_TOOL = '/usr/bin/secret-tool'
const SERVICE = 'local.dsh.ssh.vault'
const PROVIDERS = { win32: 'dpapi', darwin: 'keychain', linux: 'secret-service' }
const LIMIT = 8192
const TIMEOUT = 30000
const unavailable = () => new SshError('deviceUnavailable')

// The JS string choice below is between two fixed programs; user input is
// base64 on stdin, never PowerShell source. Use the user scope, not LocalMachine.
const common = [
  "$ErrorActionPreference='Stop'",
  "[void][Reflection.Assembly]::Load('System.Security, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b03f5f7f11d50a3a')",
  "$entropy=[Text.Encoding]::ASCII.GetBytes('local.dsh.ssh.vault/DPAPI/v1')",
  '$scope=[Security.Cryptography.DataProtectionScope]::CurrentUser',
  '$src=[Convert]::FromBase64String([Console]::In.ReadToEnd())',
].join(';')
const finish = '[Console]::Out.Write([Convert]::ToBase64String($dst));[Array]::Clear($src,0,$src.Length);[Array]::Clear($dst,0,$dst.Length)'
const protectScript = common + ';$dst=[Security.Cryptography.ProtectedData]::Protect($src,$entropy,$scope);' + finish
const recoverScript = common + ';$dst=[Security.Cryptography.ProtectedData]::Unprotect($src,$entropy,$scope);' + finish

// Constrain helper configuration as well as argv: no user PATH, preload
// settings, alternate PowerShell module roots, D-Bus exec addresses or SSH env.
function environment(platform) {
  if (platform === 'win32') return {
    SystemRoot: WINDOWS, WINDIR: WINDOWS, PATH: SYSTEM32,
    PSModulePath: SYSTEM32 + '\\WindowsPowerShell\\v1.0\\Modules',
  }
  const env = { PATH: '/usr/bin:/bin', LANG: 'C' }
  if (platform === 'linux') {
    const uid = process.getuid?.()
    if (!Number.isInteger(uid)) throw unavailable()
    env.XDG_RUNTIME_DIR = `/run/user/${uid}`
    env.DBUS_SESSION_BUS_ADDRESS = `unix:path=${env.XDG_RUNTIME_DIR}/bus`
  }
  return env
}

async function systemCommand(file, args, input, signal) {
  if (signal?.aborted || input.length > LIMIT) throw unavailable()
  return new Promise((resolve, reject) => {
    const child = spawn(file, args, {
      shell: false, windowsHide: true, cwd: process.platform === 'win32' ? SYSTEM32 : '/',
      env: environment(process.platform), stdio: ['pipe', 'pipe', 'ignore'],
    })
    let failed = false, length = 0
    const chunks = []
    function abort() {
      failed = true
      try { child.kill('SIGKILL') } catch { /* already gone */ }
    }
    const timer = setTimeout(abort, TIMEOUT)
    signal?.addEventListener('abort', abort, { once: true })
    child.on('error', () => { failed = true })
    child.stdin.on('error', abort)
    child.stdout.on('error', abort)
    child.stdout.on('data', part => {
      length += part.length
      if (failed || length > LIMIT) { part.fill(0); abort() }
      else chunks.push(part)
    })
    child.once('close', code => {
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
      if (failed || code !== 0 || signal?.aborted) reject(unavailable())
      else resolve(Buffer.concat(chunks))
      for (const part of chunks) part.fill(0)
    })
    child.stdin.end(input)
  })
}

// The only persistent reference is a DPAPI ciphertext or a random account
// identifier scoped to this plugin's fixed service name, never a keychain path.
export function validDeviceRef(ref) {
  if (!ref || typeof ref.token !== 'string') return false
  if (ref.provider === 'dpapi') return ref.token.length >= 86 && ref.token.length <= 6144 &&
    Buffer.from(ref.token, 'base64url').toString('base64url') === ref.token
  return ['keychain', 'secret-service'].includes(ref.provider) && /^[0-9a-f]{48}$/.test(ref.token)
}

function fromBase64(data) {
  const text = data.toString('latin1')
  const decoded = Buffer.from(text, 'base64')
  if (decoded.toString('base64') !== text) { decoded.fill(0); throw unavailable() }
  return decoded
}

export class DeviceKey {
  #provider
  #run
  constructor({ platform = process.platform, run = systemCommand } = {}) {
    this.#provider = PROVIDERS[platform]
    this.#run = run
  }

  async #command(file, args, signal, input = Buffer.alloc(0)) {
    let output
    try {
      if (signal?.aborted) throw unavailable()
      output = await this.#run(file, args, input, signal)
      if (!Buffer.isBuffer(output) || output.length > LIMIT || signal?.aborted) throw unavailable()
      return output
    } catch {
      if (Buffer.isBuffer(output)) output.fill(0)
      throw unavailable()
    } finally { input.fill(0) }
  }

  async #dpapi(script, data, signal) {
    const output = await this.#command(POWERSHELL,
      ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', script], signal, Buffer.from(data.toString('base64')))
    try { return fromBase64(output) } finally { output.fill(0) }
  }

  async #loginKeychain(signal) {
    const reply = await this.#command(SECURITY, ['login-keychain'], signal)
    // security -i tokenizes quoted arguments. Reject backslashes, quotes,
    // controls and line breaks instead of escaping an arbitrary command.
    const path = /^\s*"(\/[^"\\\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+\/Library\/Keychains\/login\.keychain(?:-db)?)"\s*$/u.exec(reply.toString())?.[1]
    if (!path || Buffer.byteLength(path) > 2048 || path.includes('/../')) throw unavailable()
    return path
  }

  async protect(key, signal) {
    const provider = this.#provider
    check(Buffer.isBuffer(key) && key.length === 32 && provider, 'deviceUnavailable')
    if (provider === 'dpapi') {
      const blob = await this.#dpapi(protectScript, key, signal)
      const ref = { provider, token: blob.toString('base64url') }
      check(validDeviceRef(ref), 'deviceUnavailable')
      return ref
    }
    const token = randomBytes(24).toString('hex')
    if (provider === 'keychain') {
      const path = await this.#loginKeychain(signal)
      // Interactive mode accepts one command on piped stdin. Omitting -A/-U
      // avoids unrestricted access and overwriting any pre-existing item.
      const line = `add-generic-password -a ${token} -s ${SERVICE} -T "" -w ${key.toString('hex')} "${path}"\n`
      await this.#command(SECURITY, ['-q', '-i'], signal, Buffer.from(line))
    } else if (provider === 'secret-service') {
      await this.#command(SECRET_TOOL, ['store', '--label=DSH SSH vault', 'service', SERVICE, 'account', token],
        signal, Buffer.from(key.toString('hex')))
    } else throw unavailable()
    return { provider, token }
  }

  async recover(ref, signal) {
    check(validDeviceRef(ref) && ref.provider === this.#provider, 'deviceUnavailable')
    if (ref.provider === 'dpapi') {
      const key = await this.#dpapi(recoverScript, Buffer.from(ref.token, 'base64url'), signal)
      if (key.length !== 32) { key.fill(0); throw unavailable() }
      return key
    }
    const output = ref.provider === 'keychain'
      ? await this.#command(SECURITY, ['find-generic-password', '-a', ref.token, '-s', SERVICE, '-w', await this.#loginKeychain(signal)], signal)
      : await this.#command(SECRET_TOOL, ['lookup', 'service', SERVICE, 'account', ref.token], signal)
    try {
      const text = output.toString('latin1')
      if (!/^[a-f0-9]{64}\n?$/.test(text)) throw unavailable()
      return Buffer.from(text.slice(0, 64), 'hex')
    } finally { output.fill(0) }
  }

  async forget(ref, signal) {
    check(validDeviceRef(ref) && ref.provider === this.#provider, 'deviceUnavailable')
    if (ref.provider === 'dpapi') return // no separate keychain item
    if (ref.provider === 'keychain') {
      await this.#command(SECURITY, ['delete-generic-password', '-a', ref.token, '-s', SERVICE, await this.#loginKeychain(signal)], signal)
    } else await this.#command(SECRET_TOOL, ['clear', 'service', SERVICE, 'account', ref.token], signal)
  }
}
