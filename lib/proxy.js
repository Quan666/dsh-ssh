import { execFile } from 'node:child_process'
import { BlockList, isIP } from 'node:net'
import { dirname, win32 } from 'node:path'
import { promisify } from 'node:util'
import { address, check, SshError } from './validation.js'
import transport from './proxy-socket.cjs'

const exec = promisify(execFile)
const direct = () => ({ type: 'direct' })
const unsupported = () => { throw new SshError('systemProxyUnsupported') }
const missing = () => { throw new SshError('systemProxyMissing') }
const cancelled = signal => check(!signal?.aborted, 'cancelled')

export function normalizeProxy(input) {
  if (input === undefined) return direct()
  check(input && typeof input === 'object' && !Array.isArray(input) && Object.hasOwn(input, 'type'), 'badProxy')
  if (input.type === 'direct' || input.type === 'system') {
    check(Object.keys(input).length === 1, 'badProxy')
    return { type: input.type }
  }
  try { return transport.manualProxy(input) } catch { throw new SshError('badProxy') }
}

function hostName(raw) {
  const value = raw.replace(/^\[(.*)\]$/, '$1')
  if (isIP(value) === 6) return address(value)
  return value.toLowerCase().replace(/\.$/, '')
}

// NO_PROXY uses domain suffix matching; platform bypass lists use their own
// exact/wildcard semantics. Never resolve a target name just to test a network.
function bypass(target, entries, noProxy = false) {
  const host = hostName(target.host)
  const family = isIP(host)
  return entries.some(item => {
    let rule = item.trim().toLowerCase()
    if (!rule || rule.length > 512) return false
    if (rule === '<local>') return !family && !host.includes('.')
    if (rule.includes('/')) {
      const cidr = /^([^/]+)\/(\d{1,3})$/.exec(rule)
      if (!cidr || !family) return false
      const net = cidr[1].replace(/^\[(.*)\]$/, '$1')
      const bits = Number(cidr[2])
      if (isIP(net) !== family || bits > (family === 4 ? 32 : 128)) return false
      const set = new BlockList()
      set.addSubnet(net, bits, `ipv${family}`)
      return set.check(host, `ipv${family}`)
    }
    const port = /^(\[[^\]]+\]|[^:]+):(\d{1,5})$/.exec(rule)
    if (port && Number(port[2]) !== target.port) return false
    if (port) rule = port[1]
    if (rule === '*') return true
    if (rule.includes('%')) return false
    rule = hostName(rule)
    if (rule === host) return true
    if (noProxy || rule.startsWith('.')) {
      const suffix = rule.replace(/^\*?\./, '')
      if (suffix && !suffix.includes('*') && !family && !isIP(suffix)) return host === suffix || host.endsWith('.' + suffix)
    }
    if (noProxy || !rule.includes('*')) return false
    // Linear glob matcher for static OS wildcards. No regex compiled from user text.
    let i = 0, j = 0, star = -1, saved = -1
    while (i < host.length) {
      if (host[i] === rule[j]) { i++; j++ }
      else if (rule[j] === '*') { star = j++; saved = i }
      else if (star !== -1) { i = ++saved; j = star + 1 }
      else return false
    }
    while (rule[j] === '*') ++j
    return j === rule.length
  })
}

// A setting for HTTPS destinations is not necessarily a TLS *proxy*. Only
// https:// on the proxy URL itself enables the certificate-checked TLS hop.
function parseUrl(value, defaultType = 'http') {
  try {
    if (!value || value.length > 4096 || /[\s\\\p{Cc}\p{Cf}?#]/u.test(value)) unsupported()
    const text = value.includes('://') ? value : `${defaultType}://${value}`
    if (!/^[a-z0-9]+:\/\/[^/]+\/?$/i.test(text)) unsupported()
    const u = new URL(text)
    const type = u.protocol === 'socks5h:' ? 'socks5' : u.protocol.slice(0, -1)
    if (!['http', 'https', 'socks5'].includes(type)) unsupported()
    const route = { type, host: u.hostname, port: Number(u.port || ({ http: 80, https: 443, socks5: 1080 })[type]) }
    if (u.username || u.password) {
      route.username = decodeURIComponent(u.username)
      route.password = decodeURIComponent(u.password)
    }
    return normalizeProxy(route)
  } catch { unsupported() }
}

const winPath = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings'
const windowsFields = ['ProxyEnable', 'ProxyServer', 'ProxyOverride', 'AutoConfigURL', 'AutoDetect']
const gnomeBase = 'org.gnome.system.proxy'

// The settings reader receives only fixed selectors below. Never invoke a
// shell, user-supplied executable, PAC URL, WPAD discovery or project script.
async function readSetting(key, signal) {
  const env = process.env
  let bin, args, childEnv
  if (process.platform === 'win32') {
    check(windowsFields.includes(key), 'systemProxyUnsupported')
    const root = env.SystemRoot
    if (!root || !/^[a-z]:\\/i.test(root) || win32.normalize(root) !== root) missing()
    bin = win32.join(root, 'System32', 'reg.exe')
    args = ['query', winPath, '/v', key]
    childEnv = { SystemRoot: root, WINDIR: root }
  } else if (process.platform === 'darwin') {
    bin = '/usr/sbin/scutil'
    args = ['--proxy']
    childEnv = { LC_ALL: 'C' }
  } else if (process.platform === 'linux') {
    const [scheme, field] = key.split(':')
    bin = '/usr/bin/gsettings'
    args = ['get', gnomeBase + (scheme ? '.' + scheme : ''), field]
    // Do not forward arbitrary D-Bus transports (in particular unixexec),
    // GSettings extensions, project variables or executable search paths.
    childEnv = { LC_ALL: 'C', HOME: env.HOME, XDG_RUNTIME_DIR: env.XDG_RUNTIME_DIR,
      XDG_CONFIG_HOME: env.XDG_CONFIG_HOME }
  } else missing()
  try {
    const { stdout } = await exec(bin, args, { shell: false, windowsHide: true, signal, cwd: dirname(bin),
      timeout: 1800, maxBuffer: 65536, encoding: 'utf8', env: childEnv })
    return stdout.trim()
  } catch (error) {
    cancelled(signal)
    // reg.exe returns 1 for absent optional values. Mandatory keys are still
    // checked explicitly by windowsRoute before selecting a destination.
    if (process.platform === 'win32' && error.code === 1) return ''
    missing()
  }
}

async function windowsRoute(target, read) {
  const config = {}
  await Promise.all(windowsFields.map(async name => {
    const value = await read(name)
    if (!value) return
    for (const line of value.split(/\r?\n/)) {
      const fields = /^\s*(\w+)\s+REG_(?:DWORD|SZ)\s+(.*)$/i.exec(line)
      if (fields?.[1].toLowerCase() === name.toLowerCase()) config[name] = fields[2].trim()
    }
  }))
  if (config.AutoConfigURL || Number(config.AutoDetect)) unsupported()
  if (Number(config.ProxyEnable) !== 1 || !config.ProxyServer) missing()
  if (bypass(target, (config.ProxyOverride || '').split(';'))) return direct()
  const parts = config.ProxyServer.split(';').map(s => s.trim()).filter(Boolean)
  const map = new Map()
  for (const item of parts) {
    const parsed = /^(http|https|socks5?|ftp)\s*=\s*(.+)$/i.exec(item)
    if (parsed) map.set(parsed[1].toLowerCase(), parsed[2])
    else if (!item.includes('=') || item.includes('://')) map.set('all', item)
    else unsupported()
  }
  for (const key of ['socks5', 'socks', 'all', 'https', 'http']) {
    if (map.has(key)) return parseUrl(map.get(key), key.startsWith('socks') ? 'socks5' : 'http')
  }
  unsupported()
}

async function macRoute(target, read) {
  const values = new Map(), exceptions = []
  // scutil can append per-interface __SCOPED__ settings. They must never
  // override global addresses, authentication flags or bypass lists.
  const lines = (await read('scutil')).trim().split(/\r?\n/)
  if (!/^<dictionary>\s*\{$/.test(lines.shift()?.trim())) unsupported()
  const stack = ['root']
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    if (!stack.length) unsupported()
    if (line === '}') { stack.pop(); continue }
    const m = /^([^:]+?)\s*:\s*(.*)$/.exec(line)
    if (!m) unsupported()
    if (/^<(array|dictionary)>\s*\{$/.test(m[2])) {
      stack.push(m[1]); continue
    }
    if (stack.length === 2 && stack[1] === 'ExceptionsList' && /^\d+$/.test(m[1])) exceptions.push(m[2])
    else if (stack.length === 1) {
      if (values.has(m[1])) unsupported()
      values.set(m[1], m[2])
    }
  }
  if (stack.length) unsupported()
  if (values.get('ProxyAutoConfigEnable') === '1' || values.get('ProxyAutoDiscoveryEnable') === '1') unsupported()
  if (values.get('ExcludeSimpleHostnames') === '1') exceptions.push('<local>')
  if (bypass(target, exceptions)) return direct()
  for (const key of ['SOCKS', 'HTTPS', 'HTTP']) {
    if (values.get(key + 'Enable') === '1') {
      if (values.get(key + 'User') || values.get(key + 'Password')) unsupported()
      return normalizeProxy({ type: key === 'SOCKS' ? 'socks5' : 'http',
        host: values.get(key + 'Proxy'), port: Number(values.get(key + 'Port')) })
    }
  }
  missing()
}

async function linuxRoute(target, read) {
  // Accept only simple quoted GVariant strings. Do not eval or unescape code.
  const unquote = text => {
    const match = /^(['"])([^'"\\]*)\1$/.exec(text)
    if (!match) unsupported()
    return match[2]
  }
  const mode = unquote(await read(':mode'))
  if (mode === 'none') missing()
  if (mode !== 'manual') unsupported()
  const ignored = (await read(':ignore-hosts')).replace(/^@as\s+/, '')
  if (!/^\[.*\]$/.test(ignored)) unsupported()
  const exceptions = ignored.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean).map(unquote)
  if (bypass(target, exceptions)) return direct()
  const same = await read(':use-same-proxy')
  if (same !== 'true' && same !== 'false') unsupported()
  for (const name of same === 'true' ? ['http'] : ['socks', 'https', 'http']) {
    const host = unquote(await read(name + ':host'))
    if (!host) continue
    if (name === 'http' && await read('http:use-authentication') !== 'false') unsupported()
    return normalizeProxy({ type: name === 'socks' ? 'socks5' : 'http', host, port: Number(await read(name + ':port')) })
  }
  missing()
}

// The optional source object exists for deterministic, no-OS unit tests only;
// production passes exactly (config, target, signal) from the Host.
export async function resolveProxy(config, target, signal, sources) {
  cancelled(signal)
  const proxy = normalizeProxy(config)
  if (proxy.type !== 'system') return proxy
  const platform = sources ? sources.platform : process.platform
  const env = sources ? sources.env : process.env
  const timeout = AbortSignal.timeout(4200)
  const combined = signal ? AbortSignal.any([timeout, signal]) : timeout
  const read = key => (sources ? sources.read : readSetting)(key, combined)
  try {
    const endpoint = { host: address(target.host), port: target.port }
    check(Number.isInteger(target.port) && target.port >= 1 && target.port <= 65535, 'badProxy')
    const variable = name => env[name.toLowerCase()]?.trim() || env[name]?.trim()
    if (bypass(endpoint, (variable('NO_PROXY') || '').split(/[\s,]+/), true)) return direct()
    const url = variable('ALL_PROXY') || variable('HTTPS_PROXY') || variable('HTTP_PROXY')
    if (url) return parseUrl(url)
    const resolve = { win32: windowsRoute, darwin: macRoute, linux: linuxRoute }[platform]
    if (!resolve) missing()
    const route = await resolve(endpoint, read)
    cancelled(signal)
    if (timeout.aborted) missing()
    return route
  } catch (error) {
    cancelled(signal)
    if (error instanceof SshError && error.code === 'systemProxyUnsupported') unsupported()
    missing()
  }
}
