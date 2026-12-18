import { importIdentity } from '../lib/protocol.js'
import { keyDisplayInfo, keyFileKind, privateKeyInput } from '../lib/key-kind.js'
import { parseClientConfig } from './import-config.js'

// The import form holds only the public projection. Read the original native
// inputs again on confirmation, never serializing the source into React state.
const unsafe = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const limit = 8 * 1024 * 1024
const format = () => { throw new Error('importFormat') }
function requireSize(ok) { if (!ok) throw new Error('importLimit') }
function checkProtocol(value) {
  if (value && (typeof value !== 'string' || !/^ssh2?$/i.test(value))) throw new Error('importProtocol')
}
function unsafeLabel(value) {
  const colon = value.indexOf(':')
  return unsafe.test(value) || /-----BEGIN|PRIVATE KEY/i.test(value) || (colon >= 0 && value.lastIndexOf('@') > colon)
}
function leaf(value) {
  if (typeof value !== 'string' || /-----BEGIN|PRIVATE KEY|:\/\//i.test(value)) return ''
  const base = value.slice(Math.max(value.lastIndexOf('\\'), value.lastIndexOf('/')) + 1).trim()
  return !unsafeLabel(base) && base.length <= 255 && !/^(?:none|default|<.*>)$/i.test(base) ? base : ''
}

function xshell(text, name) {
  // Never let a proxy, logon script or a second connection supply fields to
  // the login above it. Xshell Password/Passphrase are NEVER plaintext.
  const sections = new Map(), supported = ['connection', 'connection:authentication',
    'connection:authentication:publickey', 'connection:authentication:password', 'sessioninfo']
  let section
  for (const line of text.split(/\r\n?|\n/)) {
    const part = line.trim()
    if (part.startsWith('[')) {
      const id = part.slice(1, -1).trim().toLowerCase()
      section = null
      if (!part.endsWith(']') || !supported.includes(id)) continue
      if (sections.has(id)) format()
      sections.set(id, section = Object.create(null))
    } else if (section) {
      const equal = part.indexOf('=')
      if (equal <= 0) continue
      const field = part.slice(0, equal).trim().toLowerCase()
      if (!/^(?:host|port|username|protocol|name|method|userkey|userkeyfile|keyfile|password|passphrase)$/.test(field)) continue
      if (field in section) format()
      section[field] = part.slice(equal + 1).trim()
    }
  }
  const conn = sections.get('connection'), auth = sections.get('connection:authentication') || {}
  if (!conn) format()
  checkProtocol(conn.protocol)
  const pub = sections.get('connection:authentication:publickey')
  const pass = sections.get('connection:authentication:password')
  for (const values of [[conn.username, auth.username, pub?.username, pass?.username],
    [auth.password, pass?.password, conn.password], [auth.passphrase, pub?.passphrase]]) {
    if (new Set(values.filter(Boolean)).size > 1) format()
  }
  const keyHint = leaf(auth.userkey || auth.userkeyfile || auth.keyfile || pub?.keyfile || pub?.userkey)
  const xshellPassword = auth.password || pass?.password || conn.password
  const xshellPhrase = auth.passphrase || pub?.passphrase
  const key = /^(?:1|public[ -]?key|key)$/i.test(auth.method) ||
    (!!(keyHint || xshellPhrase) && !xshellPassword && !/^password$/i.test(auth.method))
  const path = name.replaceAll('\\', '/').replace(/^(?:.*\/)?sessions\//i, '').split('/')
  const label = path.pop().replace(/\.xsh$/i, '')
  return { name: label || conn.name || sections.get('sessioninfo')?.name, folder: path.join('/'),
    host: conn.host, port: conn.port, username: auth.username || conn.username || (key ? pub?.username : pass?.username), auth: key ? 'key' : 'password',
    keyHint, xshellPassword, xshellPhrase }
}

function sshLine(line) {
  let user, port, keyHint, dest
  if (/^ssh(?:\.exe)?\s/i.test(line)) {
    // A small data grammar, not a shell. Reject commands and unknown options.
    const parts = [], token = /(?:"[^"\r\n]*"|'[^'\r\n]*'|[^\s"']+)(?:\s+|$)/y
    while (token.lastIndex < line.length) {
      const word = token.exec(line)
      if (!word || parts.length >= 10) format()
      parts.push(word[0].trimEnd())
    }
    for (let i = 1; i < parts.length; i++) {
      const word = parts[i]
      if (word.startsWith('-')) {
        const option = word[1], value = word.slice(2) || parts[++i]
        if (!value) format()
        if (option === 'p' && !port) port = value
        else if (option === 'l' && !user) user = value
        else if (option === 'i' && !keyHint) keyHint = leaf(value.replace(/^(['"])(.*)\1$/, '$2')) || format()
        else format()
      } else if (dest) format()
      else dest = word
    }
  } else dest = line
  if (!dest || /\s/.test(dest)) format()
  const uri = /^ssh:\/\//i.test(dest)
  if (!uri && dest.includes('://')) throw new Error('importProtocol')
  if (uri) dest = dest.slice(6).replace(/\/$/, '')
  if (/[/?#\\]/.test(dest)) format()
  const at = dest.indexOf('@')
  let password
  if (at !== -1) {
    if (!at || user || at !== dest.lastIndexOf('@')) format()
    const login = dest.slice(0, at), colon = login.indexOf(':')
    if (colon !== -1 && !uri) format()
    user = uri ? decodeURIComponent(colon < 0 ? login : login.slice(0, colon)) : login
    if (!validUser(user)) format()
    if (colon !== -1) password = decodeURIComponent(login.slice(colon + 1))
    dest = dest.slice(at + 1)
  }
  if (dest.startsWith('[') || dest.indexOf(':') === dest.lastIndexOf(':')) {
    const address = /^(\[[\da-f:.]+\]|[^:\[\]]+)(?::([^:]*))?$/i.exec(dest)
    if (!address || (port && address[2] !== undefined) || address[2] === '') format()
    dest = address[1]; port ??= address[2]
  }
  if (password && keyHint) format()
  return { host: dest, username: user, port, password, keyHint }
}

const columnNames = new Map(Object.entries({
  name: 'name label alias session 会话 会话名称 名称 别名', host: 'host hostname ip address ipaddress 主机 主机地址 地址 域名',
  port: 'port sshport portnumber 端口 端口号', username: 'username user login 用户 用户名 账号',
  folder: 'folder group groupname 文件夹 分组 目录', password: 'password 密码 登录密码',
  protocol: 'protocol 协议', auth: 'auth authentication 认证方式', keyHint: 'identityfile keyfile userkey 私钥名',
}).flatMap(([field, names]) => names.split(' ').map(name => [name, field])))

// One record per line. Delimiters and doubled quotes inside quoted cells are
// data. Never trim a password or infer it from an unknown header.
function cells(line, delimiter) {
  const result = []
  for (let i = 0; i <= line.length;) {
    requireSize(result.length < 64)
    let value = ''
    if (line[i] === '"') {
      i++
      while (true) {
        const end = line.indexOf('"', i)
        if (end < 0) format()
        value += line.slice(i, end); i = end + 1
        if (line[i] !== '"') break
        value += '"'; i++
      }
      if (i < line.length && line[i] !== delimiter) format()
    } else {
      const end = line.indexOf(delimiter, i)
      value = line.slice(i, end < 0 ? line.length : end)
      if (value.includes('"')) format()
      i = end < 0 ? line.length : end
    }
    result.push(value); i++
  }
  return result
}

function tableHeader(first) {
  const delimiter = first.includes('\t') ? '\t' : ','
  if (!first.includes(delimiter) || first.length > 4096 || !/host|address|\bip\b|主机|地址|域名/i.test(first) ||
      /^\s*(?:ssh\s|[SDBZ]:"|\[|Windows Registry Editor|REGEDIT4)/i.test(first) || first.includes('=#') || first.includes('= #')) return
  const values = cells(first, delimiter)
  if ((values.length === 3 || values.length === 4) && /^\d*$/.test(values[1].trim())) return
  const names = values.map(c => columnNames.get(c.toLowerCase().replace(/[ _-]/g, '')))
  if (!names.includes('host') || names.filter(Boolean).length < 2) return
  const known = names.filter(Boolean)
  if (new Set(known).size !== known.length) format()
  return { delimiter, names }
}

function normalized(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) format()
  checkProtocol(input.protocol)
  const { password, passphrase, xshellPassword, xshellPhrase } = input
  const privateKey = input.privateKey && privateKeyInput(input.privateKey)
  if (input.privateKey && !privateKey) throw new Error('badKeyFile')
  for (const field of [password, passphrase, xshellPassword, xshellPhrase, privateKey]) {
    if (field != null && typeof field !== 'string') format()
  }
  if ([password, passphrase].some(v => v && (v.length > 4096 || v.includes('\0')))) throw new Error('badSecret')
  const keyHint = leaf(input.keyHint)
  const keyKind = privateKey ? keyFileKind(privateKey) : ''
  if (keyKind === 'invalid') throw new Error('badKeyFile')
  const rawAuth = input.auth?.trim().toLowerCase()
  const auth = rawAuth || (privateKey || keyHint ? 'key' : 'password')
  if (!['key', 'password'].includes(auth) || (privateKey && auth !== 'key') ||
      (password && auth !== 'password') || (passphrase && !privateKey)) format()
  let host = input.host?.trim().toLowerCase() || ''
  if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1)
  if (!host || host.length > 253 || unsafe.test(host)) throw new Error('badHost')
  if (host.includes(':')) {
    if (!/^[a-f\d.:]+$/.test(host)) throw new Error('badHost')
    try { host = new URL(`http://[${host}]`).hostname.slice(1, -1) } catch { throw new Error('badHost') }
  } else if (/^[\d.]+$/.test(host)) {
    const numbers = host.split('.')
    if (numbers.length !== 4 || !numbers.every(n => String(+n) === n && +n <= 255)) throw new Error('badHost')
  } else if (host.replace(/\.$/, '').split('.').some(x => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x))) throw new Error('badHost')
  const port = input.port === '' || input.port == null ? 22 : input.port
  if (!['number', 'string'].includes(typeof port) || !/^[0-9]{1,5}$/.test(port) || +port < 1 || +port > 65535) throw new Error('badPort')
  if (typeof input.username === 'string' && unsafe.test(input.username)) throw new Error('badUser')
  const username = input.username?.trim() || ''
  if (username && !validUser(username)) throw new Error('badUser')
  const name = input.name?.trim() || host.slice(0, 64)
  if (name.length > 64 || unsafeLabel(name)) throw new Error('importName')
  const folder = cleanFolder(input.folder || '')
  const meta = { name, host, port: +port, username, folder, auth, keyHint, keyKind,
    ...(privateKey && keyDisplayInfo(privateKey)),
    protectedLogin: input.protectedLogin === true, login: xshellPassword ? 'xshell' : password ? 'plain' : '',
    phrase: xshellPhrase ? 'xshell' : passphrase ? 'plain' : '' }
  return { meta, password, privateKey, passphrase, xshellPassword, xshellPhrase }
}

function validUser(value) { return value && value.length <= 96 && !/[\s@:]/.test(value) && !unsafe.test(value) }
function cleanFolder(value) {
  if (typeof value !== 'string' || value.length > 240) throw new Error('badFolder')
  const parts = value.trim().replaceAll('\\', '/').split('/').map(s => s.trim())
  if (!parts.join('/')) return ''
  if (parts.length > 6 || parts.join('/').length > 240 || unsafeLabel(value) || parts.some(s => !s || s.length > 48 || s === '.' || s === '..')) {
    throw new Error('badFolder')
  }
  return parts.join('/')
}

function jsonRow(row) {
  if (!row || Array.isArray(row) || typeof row !== 'object') format()
  const { name, host, port, username, folder, auth, protocol, password, privateKey, passphrase } = row
  return { name: name ?? row.label, host: host ?? row.hostname ?? row.address, port, username: username ?? row.user,
    folder: folder ?? row.group, auth, protocol: protocol ?? row.type, password, privateKey, passphrase }
}

function finalShellRow(row) {
  // Some versions spell the discriminator with a single 'n'. Its password
  // and opaque key id are not portable plaintext JSON credentials.
  const type = row.conection_type ?? row.connection_type
  if (type != null && type !== 100 && type !== '100') throw new Error('importProtocol')
  if (row.delete_time > 0) format()
  return { name: row.name, host: row.host, port: row.port, username: row.user_name,
    auth: row.secret_key_id || row.authentication_type === 2 ? 'key' : 'password',
    protectedLogin: !!row.password }
}

export function parseImportSources(inputs) {
  requireSize(inputs.length <= 200)
  const entries = []
  let total = 0
  for (const { name = '', text: raw } of inputs) {
    requireSize(raw.length <= 12 * 1024 * 1024)
    const text = raw.replace(/^\uFEFF/, '')
    total += new TextEncoder().encode(text).length
    const first = text.trimStart()
    requireSize(total <= (inputs.length === 1 && first.startsWith('{') ? 12 * 1024 * 1024 : limit))
    let lines = 0
    for (const c of text) if (c === '\r' || c === '\n') requireSize(++lines <= 100000)
    const file = leaf(name)
    function append(source, line, read) {
      requireSize(entries.length < 200)
      let entry
      try {
        const row = read()
        entry = row?.error ? { meta: { error: row.error } } : normalized(row)
      } catch (e) {
        if (e.message === 'importLimit') throw e
        const known = ['badHost', 'badPort', 'badUser', 'badFolder', 'badSecret', 'badKeyFile', 'importName', 'importProtocol']
        entry = { meta: { error: known.includes(e.message) ? e.message : 'importFormat' } }
      }
      entry.meta = { ...entry.meta, source, line, file, index: entries.length }
      entries.push(entry)
    }
    if (!/\.xsh$/i.test(name) && /^\{|^\[\s*(?:\{|\])/.test(first)) {
      let json
      try { json = JSON.parse(text) } catch { throw new Error('importFormat') }
      if (json?.format === 'local-ssh-console/vault') {
        if (inputs.length !== 1) throw new Error('importBackupAlone')
        return { backup: json }
      }
      requireSize(total <= limit)
      const rows = Array.isArray(json) ? json : Array.isArray(json?.profiles) ? json.profiles : [json]
      for (const [i, row] of rows.entries()) {
        const finalShell = /_connect(?:ion|_config)\.json$/i.test(name) || row?.user_name !== undefined ||
          row?.conection_type !== undefined || row?.connection_type !== undefined || row?.secret_key_id !== undefined
        append(finalShell ? 'FinalShell' : 'JSON', i + 1, () => finalShell ? finalShellRow(row) : jsonRow(row))
      }
      continue
    }
    if (inputs.length === 1 && text.length <= 65536) {
      const privateKey = privateKeyInput(text)
      const keyKind = keyFileKind(privateKey)
      if (keyKind !== 'invalid' && (keyKind === 'encrypted' || keyDisplayInfo(privateKey).keyType)) {
        return { key: { ...keyDisplayInfo(privateKey), keyKind, name: file.slice(0, 64).toWellFormed() }, privateKey }
      }
    }
    if (/^(?:ecdsa-sha2-|ssh-(?:rsa|ed25519|dss)\s|sk-ssh-|-----BEGIN (?:RSA )?PUBLIC KEY-----)/i.test(first)) throw new Error('publicNotLogin')
    if (/\.(?:ppk|pem|key|pri|xkey|pub|der)$/i.test(name) ||
        /-----BEGIN [^\r\n]{0,64}PRIVATE KEY-----|PuTTY-User-Key-File-|---- BEGIN SSH2 |^Private-Lines:/im.test(text)) throw new Error('importKeyOnly')
    const records = text.split(/\r\n?|\n/)
    const start = records.findIndex(s => s.trim() && !/^\s*[#;]/.test(s))
    if (start < 0) continue
    const initial = records[start].trim()
    if (/\.xsh$/i.test(name) || (/^\[(?:connection(?::[^\]]+)?|sessioninfo|information|terminal(?::[^\]]+)?|logging|appearance)\]$/i.test(initial) &&
        /^[ \t]*\[connection\][ \t]*$/im.test(text))) {
      append('Xshell', start + 1, () => xshell(text, name)); continue
    }
    const header = tableHeader(records[start])
    if (!header) {
      const config = /^(?:ssh(?:\.exe)?\s|host$)/i.test(initial) ? null : parseClientConfig(text, name)
      if (config) {
        for (const row of config.rows) append(config.source, row.line, () => row)
        continue
      }
      if (/^\[.+\]$/.test(initial) && !/^\[[\da-f.:]+\]$/i.test(initial)) { append('INI', start + 1, format); continue }
    }
    for (let i = header ? start + 1 : start; i < records.length; i++) {
      const line = records[i]
      if (!line.trim() || /^\s*[#;]/.test(line)) continue
      requireSize(line.length <= 65536)
      const table = header || (!/^\s*ssh(?:\s|:|\.exe\s)/i.test(line) && /[,\t]/.test(line))
      // Reject the whole input if a quoted cell spans physical lines. A
      // continuation can contain a password that looks like another host.
      const data = table && cells(line, header?.delimiter || (line.includes('\t') ? '\t' : ','))
      append(table ? 'CSV' : 'SSH', i + 1, () => {
        if (!table) return sshLine(line.trim())
        const names = header?.names || ['host', 'port', 'username', 'password']
        if (header ? data.length !== names.length : data.length < 3 || data.length > 4) format()
        const row = {}
        for (const [j, value] of data.entries()) if (names[j]) row[names[j]] = names[j] === 'password' ? value : value.trim()
        return row
      })
    }
  }
  if (!entries.length) throw new Error('importEmpty')
  return { entries }
}

export function importRows(preview, profiles, fallback, prefix) {
  const existing = new Set(profiles.map(importIdentity)), seen = new Set()
  return preview.map(meta => {
    if (meta.error) return meta
    const { host, name, port, auth } = meta
    const username = meta.username || fallback.trim()
    if (!validUser(username)) return { ...meta, error: username ? 'badUser' : 'importMissingUser' }
    let folder
    try { folder = cleanFolder([prefix.trim(), meta.folder].filter(Boolean).join('/')) }
    catch { return { ...meta, error: 'badFolder' } }
    const profile = { host, name, port, auth, username, folder }
    // A destination prefix changes collisions with the vault, but not which
    // of two repeated source rows the user explicitly chose.
    const id = importIdentity({ ...profile, folder: meta.folder }), repeated = seen.has(id)
    seen.add(id)
    return { ...meta, profile, id, repeated, ...(existing.has(importIdentity(profile)) && { error: 'importDuplicate' }) }
  })
}

// A repeated source row stays off until the user explicitly selects it. Never
// promote another row's credential just because the first was deselected.
export function selectedImportRows(rows, excluded, preferred) {
  return rows.filter(r => !r.error && !excluded.has(r.index) &&
    (preferred.has(r.id) ? preferred.get(r.id) === r.index : !r.repeated))
}

// Import modes are UI decisions, never read from an untrusted source. Neither
// an id, a matching key name nor a path in a source can link a saved key.
export function importMode(row, choice, include) {
  if (choice?.mode) return choice.mode
  // Never bind an imported credential to a new account supplied as a fallback.
  // A deliberate per-row selection remains possible after filling it in.
  if (include && row.username && row.auth === 'password' && row.login) return 'importFromPassword'
  if (include && row.username && row.auth === 'key' && row.keyKind) return 'importFromKey'
  return row.auth === 'key' ? 'importAskKey' : 'importAskPassword'
}

export function needsXshellMaster(row, mode, choice) {
  return (mode === 'importFromPassword' && row.login === 'xshell') ||
    (mode === 'importAttachKey' && row.phrase === 'xshell' && choice?.usePhrase === true)
}

export function importPayload(row, entry, mode, choice, supplied) {
  const auth = ['importFromPassword', 'importEnterPassword', 'importAskPassword'].includes(mode) ? 'password' : 'key'
  const profile = { ...row.profile, auth }
  switch (mode) {
    case 'importAskKey': case 'importAskPassword': return { profile }
    case 'importEnterPassword': return { profile, secret: { password: supplied.password } }
    case 'importFromPassword': return row.login === 'xshell' ? { profile, xshell: entry.xshellPassword } :
      { profile, secret: { password: entry.password } }
    case 'importFromKey': case 'importAttachKey': {
      const secret = mode === 'importFromKey' ? { privateKey: entry.privateKey,
        passphrase: supplied.passphrase || entry.passphrase } : supplied.secret
      return { profile, secret, keyName: supplied.keyName, rememberPassphrase: supplied.rememberPassphrase,
        ...(needsXshellMaster(row, mode, choice) && { xshell: entry.xshellPhrase }) }
    }
    default:
      if (!choice?.keyRef) throw new Error('stale')
      return { profile, keyRef: choice.keyRef }
  }
}
