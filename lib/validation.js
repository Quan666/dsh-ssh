import { createHash } from 'node:crypto'
import { isIP } from 'node:net'
import { DEFAULT_TIMEOUT_SEC, TAG_LIMIT } from './protocol.js'

// Only fixed codes reach the UI. In particular, SSH, protocol and parser errors may
// contain data supplied by a server or fragments of a key and must not be echoed.
export class SshError extends Error {
  constructor(code) { super(code); this.code = code }
}
export function check(condition, code = 'invalid') {
  if (!condition) throw new SshError(code)
}
export function codeOf(e) { return e instanceof SshError ? e.code : 'internal' }
export function fields(obj, names) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).every(k => names.includes(k)))
}
const unsafe = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
function text(s, limit) {
  check(typeof s === 'string' && s.trim().length && s.length <= limit && !unsafe.test(s))
  return s.trim()
}
export function uuid(value) {
  check(typeof value === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(value))
  return value
}
export function address(host) {
  host = text(host, 253).toLowerCase()
  if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1)
  check(!host.includes('%'), 'badHost')
  if (isIP(host) === 6) return new URL(`http://[${host}]`).hostname.slice(1, -1)
  if (isIP(host) === 4) return host
  // Preserve an explicit DNS root dot both for resolution and for pinning.
  const labels = host.replace(/\.$/, '').split('.')
  check(!/^[0-9.]+$/.test(host) && labels.every(label =>
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)), 'badHost')
  return host
}
function profileTags(tags = []) {
  check(Array.isArray(tags) && tags.length <= TAG_LIMIT, 'badTags')
  const names = new Set()
  return tags.map(tag => {
    check(tag && typeof tag.name === 'string' && typeof tag.color === 'string' &&
      Object.keys(tag).length === 2 && /^#[0-9a-f]{6}$/i.test(tag.color), 'badTags')
    const name = tag.name.trim().normalize('NFC')
    const key = name.toLowerCase()
    check(name.length && name.length <= 24 && !unsafe.test(tag.name) && !names.has(key), 'badTags')
    names.add(key)
    return { name, color: tag.color.toLowerCase() }
  })
}

export const profileName = value => text(value, 64)
export function profile(input, stored = false) {
  // The retired flag is readable only for migration. Never project or save it.
  fields(input, ['name', 'host', 'port', 'username', 'auth', 'tags', 'id', 'revision', ...(stored ? ['favorite'] : [])])
  const host = address(input.host)
  const username = text(input.username, 96)
  check(!/\s|@/.test(username), 'badUser')
  check(Number.isInteger(input.port) && input.port > 0 && input.port <= 65535, 'badPort')
  check(['password', 'key'].includes(input.auth))
  check(input.favorite === undefined || typeof input.favorite === 'boolean')
  const obj = { name: profileName(input.name), host, port: input.port, username,
    auth: input.auth, tags: profileTags(input.tags) }
  if (stored || input.id !== undefined || input.revision !== undefined) {
    obj.id = uuid(input.id)
    obj.revision = uuid(input.revision)
  }
  return obj
}
export function target(p) {
  return `${p.username}@${isIP(p.host) === 6 ? `[${p.host}]` : p.host}:${p.port}`
}
export function pinKey(p) {
  return createHash('sha256').update(`${p.host}\0${p.port}`).digest('hex')
}
export function fingerprint(s) {
  check(typeof s === 'string' && /^SHA256:[A-Za-z0-9+/]{43}$/.test(s))
  return s
}

// DSH storageDomain calls valueSchema.parse at the durable read boundary.
// These same parsers also gate writes. Neither table can contain credentials.
export const domainSpec = {
  name: 'local_ssh_console', version: 1, layout: 'single',
  tables: {
    profiles: { valueSchema: { parse: raw => profile(raw, true) } },
    pins: { valueSchema: { parse: fingerprint } },
  },
}
export function credentials(auth, input) {
  fields(input, auth === 'key' ? ['privateKey', 'passphrase'] : ['password'])
  const secret = auth === 'key' ? input.passphrase ?? '' : input.password
  check(typeof secret === 'string' && secret.length <= 4096 && !secret.includes('\0'), 'badSecret')
  if (auth === 'password') {
    check(secret.length, 'badSecret')
    return { password: secret }
  }
  const { privateKey } = input
  check(typeof privateKey === 'string' && Buffer.byteLength(privateKey) <= 65536 &&
    /^(?:-----BEGIN (?:OPENSSH |EC |RSA |ENCRYPTED )?PRIVATE KEY-----|PuTTY-User-Key-File-[23]: (?:ssh-rsa|ssh-ed25519|ecdsa-sha2-nistp(?:256|384|521))\r?\n)/.test(privateKey.trim()), 'badKey')
  return { privateKey: privateKey.trim(), ...(secret ? { passphrase: secret } : {}) }
}
export function timeoutSeconds(value) {
  check(Number.isInteger(value) && value >= 1 && value <= 300, 'badTime')
  return value
}
export function command(input, defaultTimeout = DEFAULT_TIMEOUT_SEC) {
  const { command, timeoutSec = defaultTimeout } = input
  check(typeof command === 'string' && command.trim() && Buffer.byteLength(command) <= 16384 &&
    !unsafe.test(command.replace(/[\t\n]/g, '')), 'badCommand')
  return { command, timeoutSec: timeoutSeconds(timeoutSec) }
}
