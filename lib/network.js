import { randomUUID } from 'node:crypto'
import { check, codeOf, fields, SshError } from './validation.js'
import { normalizeProxy, resolveProxy } from './proxy.js'

const proxyCodes = new Set(['badProxy', 'systemProxyMissing', 'systemProxyUnsupported', 'proxyConnect', 'proxyAuth', 'proxyTls', 'timedOut', 'cancelled'])
function parseProxy(raw) {
  try { return normalizeProxy(raw) } catch { throw new SshError('badProxy') }
}
export async function resolveRoute(network, p, signal) {
  if (!network?.proxy || network.proxy.type === 'direct') return { type: 'direct' }
  try {
    const resolved = await resolveProxy(network.proxy, { host: p.host, port: p.port }, signal)
    check(resolved && ['direct', 'http', 'https', 'socks4', 'socks5'].includes(resolved.type), 'badProxy')
    return resolved
  } catch (error) { throw new SshError(proxyCodes.has(error.code) ? error.code : 'proxyConnect') }
}

export function rule(raw) {
  fields(raw, ['localPort', 'remotePort', 'remoteHost', 'auto'])
  const { localPort, remotePort, remoteHost = '127.0.0.1', auto = true } = raw
  check(Number.isInteger(localPort) && (localPort === 0 || (localPort >= 1024 && localPort <= 65535)) &&
    Number.isInteger(remotePort) && remotePort >= 1 && remotePort <= 65535 &&
    ['127.0.0.1', '0.0.0.0', '::1'].includes(remoteHost) && typeof auto === 'boolean', 'badForward')
  return { localPort, remotePort, remoteHost, auto }
}
export function networkOptions(raw, old) {
  if (raw === undefined) return old
  // Validate retired per-profile flags in old vaults and backups, but never
  // persist them again or let them override the current connection policy.
  fields(raw, ['proxy', 'reconnect', 'forwards', 'allowLegacyRsaHostKey', ...(old ? ['keepProxyAuth'] : [])])
  const { reconnect = true, forwards = [], allowLegacyRsaHostKey = false } = raw
  check(typeof allowLegacyRsaHostKey === 'boolean')
  check(typeof reconnect === 'boolean' && Array.isArray(forwards), 'badForward')
  const proxy = parseProxy(raw.proxy)
  if (raw.keepProxyAuth) {
    check(old?.proxy?.password && !proxy.username && !proxy.password && proxy.type === old.proxy.type &&
      proxy.host === old.proxy.host && proxy.port === old.proxy.port, 'credentialBound')
    proxy.username = old.proxy.username
    proxy.password = old.proxy.password
  }
  const checked = forwards.map(rule)
  const ports = checked.map(f => f.localPort).filter(Boolean)
  check(ports.length === new Set(ports).size, 'badForward')
  return { proxy, forwards: checked }
}
export function networkView(network) {
  const { proxy, forwards } = network
  const { type, host, port } = proxy
  return { proxy: { type, ...(host ? { host, port } : {}) }, proxyAuth: !!proxy.password, forwards }
}

// Bound in-flight starts, not listeners. Leave headroom in Link's control queue.
const START_BATCH = 12

// The rules live for one terminal, not for the entire server. If the local
// port is occupied, leave that specific rule stopped and report the conflict.
export class PortRules {
  constructor(rules, changed, activity) {
    this.changed = changed
    this.activity = activity
    this.items = new Map()
    for (const r of rules || []) this.add(r, true)
  }
  add(raw, saved = false) {
    const r = rule(raw)
    const id = randomUUID()
    const item = { ...r, id, saved, auto: saved && r.auto, desired: saved && r.auto, phase: 'off', error: null, bound: null }
    this.items.set(id, item)
    return item
  }
  list() { return Array.from(this.items.values(), item => ({ ...item })) }
  detach() {
    if (this.link) this.link.onForward = undefined
    this.link = null
    for (const item of this.items.values()) {
      item.bound = null
      item.phase = item.desired ? 'pending' : 'off'
      item.error = null
    }
  }
  async attach(link) {
    this.link = link
    link.onForward = ({ id, type, code }) => {
      const item = this.items.get(id)
      if (!item || this.link !== link) return
      if (type === 'activity') {
        if (item.error) { item.error = null; this.changed() }
        return this.activity()
      }
      if (item.phase === 'stopping' && type === 'closed') return
      if (type === 'closed') { item.bound = null; item.phase = 'off' }
      item.error = code || 'forwardClosed'
      this.changed()
    }
    // A failed bind only stops that rule. Publish one snapshot after attach,
    // and never start queued rules on a replacement link.
    const batch = []
    for (const item of this.items.values()) {
      if (link !== this.link || link.closed) break
      if (!item.desired) continue
      batch.push(this.set(item.id, true, { notify: false }))
      if (batch.length === START_BATCH) {
        await Promise.allSettled(batch)
        batch.length = 0
      }
    }
    if (batch.length) await Promise.allSettled(batch)
    if (this.items.size && link === this.link && !link.closed) this.changed()
  }
  async set(id, enabled, { notify = true } = {}) {
    const link = this.link, item = this.items.get(id)
    check(link && !link.closed && item && typeof enabled === 'boolean', 'forwardClosed')
    check(!['starting', 'stopping'].includes(item.phase), 'busy')
    if (enabled && item.bound) return
    item.error = null
    item.desired = enabled
    item.phase = enabled ? 'starting' : 'stopping'
    if (notify) this.changed()
    try {
      if (enabled) {
        const { localPort, remoteHost, remotePort } = item
        const bound = await link.forward('start', { id, localPort, remoteHost, remotePort })
        check(link === this.link && !link.closed, 'forwardClosed')
        item.bound = bound
        item.phase = 'listening'
      } else {
        if (item.bound) await link.forward('stop', { id })
        check(link === this.link, 'forwardClosed')
        item.bound = null
        item.phase = 'off'
        item.error = null
        if (!item.saved) this.items.delete(id)
      }
    } catch (error) {
      if (link === this.link) {
        item.phase = item.bound ? 'listening' : 'off'
        item.error = codeOf(error)
        if (!item.bound) item.desired = false
      }
      throw error
    } finally { if (notify) this.changed() }
  }
}
