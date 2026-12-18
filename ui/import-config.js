// Metadata only. Never follow references, run commands or copy arbitrary
// settings onto a row. The caller validates the final, user-edited drafts.
const rowLimit = 200
const unsafeText = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u

function bounded(value, limit = 4096) {
  if (value.length > limit) throw new Error('importLimit')
  return value
}

// Don't allocate an array proportional to the number of physical lines.
function* configLines(text) {
  const breaks = /\r\n?|\n/g
  let start = 0, line = 0
  while (start < text.length) {
    const end = breaks.exec(text)
    const value = text.slice(start, end?.index).trim()
    line++
    if (value && !/^[#;]/.test(value)) yield { value, line }
    if (!end) break
    start = breaks.lastIndex
  }
}

function decode(value) {
  // PuTTY session names and WinSCP strings use percent escapes, not form
  // encoding. Keep literal '+' and tolerate legacy non-UTF-8 labels.
  try { return decodeURIComponent(value).trim() } catch { return value }
}

function keyLabel(path) {
  if (!path || /-----BEGIN|PRIVATE KEY|:\/\//i.test(path)) return ''
  const name = path.slice(Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1).trim()
  if (name.length > 255 || unsafeText.test(name) || /^(?:none|~|\.{1,2})$|[%$`*?"<>:|=]/i.test(name)) return ''
  return name
}

function unsafeLabel(value) {
  if (!value) return false
  const colon = value.indexOf(':')
  return unsafeText.test(value) || (colon !== -1 && value.lastIndexOf('@') > colon)
}

function configRow(item) {
  const { line, name, folder, username, host, port = '22' } = item
  if (item.error) return { error: item.error, line }
  if (item.protocol !== undefined && !/^(?:ssh|ssh2)$/i.test(item.protocol)) return { error: 'importProtocol', line }
  // WinSCP FSProtocol: SCP, SFTP with SCP fallback, or SFTP only.
  if (item.fs !== undefined && !/^(?:[012]|scp|sftp|sftponly)$/i.test(item.fs)) return { error: 'importProtocol', line }
  if (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535) return { error: 'badPort', line }
  if (!host || host.length > 253 || !/^(?:[a-z0-9._-]+|[a-f\d.:]+|\[[a-f\d.:]+\])$/i.test(host) ||
    (username && (unsafeText.test(username) || /[\s@:]/.test(username))) ||
    unsafeLabel(name) || unsafeLabel(folder)) return { error: 'importFormat', line }
  const keyHint = keyLabel(item.identity)
  const row = { line, host, port: +port, auth: keyHint ? 'key' : 'password' }
  if (name) row.name = name
  if (folder) row.folder = folder
  if (username && !/[%$`]/.test(username)) row.username = username
  if (keyHint) row.keyHint = keyHint
  if (item.protectedLogin) row.protectedLogin = true
  return row
}

function sshWords(text) {
  // Only called on the five allowlisted directives. Preserve Windows path
  // separators, and honor quoted/escaped spaces and '#'.
  bounded(text, 65536)
  const words = []
  let quote = '', word = '', started = false
  for (let i = 0; i <= text.length; i++) {
    const c = text[i]
    if (c === undefined && quote) return []
    if (!quote && (c === undefined || c === '#' || c === ' ' || c === '\t')) {
      if (started) words.push(bounded(word))
      if (words.length > rowLimit) throw new Error('importLimit')
      if (c === '#' || c === undefined) break
      word = ''; started = false
      continue
    }
    started = true
    if (c === '\\' && /[\\"'\t #]/.test(text[i + 1])) word += text[++i]
    else if (quote === c) quote = ''
    else if (!quote && (c === '"' || c === "'")) quote = c
    else word += c
  }
  return words
}

function openSsh(lines) {
  const defaults = {}, entries = [], aliases = new Map()
  const fields = { hostname: 'host', port: 'port', user: 'username', identityfile: 'identity' }
  let current = [defaults], recognized = false, seen = new Set()
  for (const { value, line } of lines) {
    const directive = /^(host|match|hostname|port|user|identityfile)(?=[ \t=]|$)/i.exec(value)
    if (!directive) continue
    const key = directive[1].toLowerCase()
    if (key === 'match') { current = []; continue }
    const rest = value.slice(directive[0].length).trimStart().replace(/^=[ \t]*/, '')
    if (key === 'host') {
      // A headerless TSV can contain the literal hostname "host". Never
      // turn its username or password columns into OpenSSH aliases.
      if (/^host\t(?:\d*\t|[^\t]*\t[^\t]*\t)/i.test(value)) return null
      recognized = true
      current = []; seen = new Set()
      const names = sshWords(rest)
      if (names.length === 1 && names[0] === '*') { current = [defaults]; continue }
      // Do not turn wildcard or conditional blocks into concrete hosts or
      // global defaults. In particular, "* !except" is not a default.
      const negative = names.filter(n => n.startsWith('!'))
      if (negative.some(n => /[*?]/.test(n))) continue
      const excluded = new Set(negative.map(n => n.slice(1).toLowerCase()))
      if (!names.length) names.push('')
      for (const name of names) {
        if (name.startsWith('!') || /[*?%$`]/.test(name)) continue
        const id = name.toLowerCase()
        if (excluded.has(id)) continue
        let entry = aliases.get(id)
        if (!entry) {
          if (entries.length >= rowLimit) throw new Error('importLimit')
          entry = !name || /[\s@/\\=]/.test(name) ? { line, error: 'importFormat' } : { name, line }
          entries.push(entry)
          if (!entry.error) aliases.set(id, entry)
        }
        current.push(entry)
      }
      continue
    }
    // OpenSSH takes the first value obtained. A trailing Host * fills gaps;
    // a preceding one wins. Keep only the first identity as an unbound hint.
    const field = fields[key]
    if (!current.length || defaults[field] !== undefined || seen.has(field)) continue
    seen.add(field)
    const words = sshWords(rest)
    const argument = words.length === 1 ? words[0] : ''
    for (const target of current) target[field] ??= argument
  }
  if (!recognized) return null
  const rows = entries.map(entry => configRow({ host: entry.name, ...defaults, ...entry }))
  return { source: 'OpenSSH', rows }
}

function sessionName(path) {
  const split = path.lastIndexOf('/')
  return { name: path.slice(split + 1).trim(), folder: split < 0 ? '' : path.slice(0, split) }
}

function hexPort(value) {
  return /^[\da-f]{1,8}$/i.test(value) ? String(parseInt(value, 16)) : ''
}

// INI and registry exports contain a single value per setting. Don't guess
// which login a duplicate endpoint, protocol or username was meant for.
function assign(item, field, value) {
  if (item[field] !== undefined) item.error = 'importFormat'
  else item[field] = value
}

function sections(lines) {
  const rows = []
  let source, item
  function finish() {
    if (item && !item.workspace) {
      if (rows.length >= rowLimit) throw new Error('importLimit')
      // PuTTY also accepts a user@host destination in the Host Name field.
      if (source === 'PuTTY' && item.host?.includes('@')) {
        const at = item.host.indexOf('@'), user = item.host.slice(0, at)
        if (!user || /[:/]/.test(user) || (item.username && user !== item.username)) item.error = 'importFormat'
        item.username = user
        item.host = item.host.slice(at + 1)
      }
      rows.push(item.name ? configRow(item) : { error: 'importFormat', line: item.line })
    }
    item = null
  }
  for (const { value, line } of lines) {
    if (value.startsWith('[')) {
      finish()
      const reg = /^\[(?:HKEY_CURRENT_USER|HKCU)\\Software\\SimonTatham\\PuTTY\\Sessions(?:\\([^\\]*))?\]$/i.exec(value)
      const ini = /^\[Sessions\\(.*)\]$/i.exec(value)
      if (!reg && !ini) continue
      const kind = reg ? 'PuTTY' : 'WinSCP'
      source ??= kind
      if (source !== kind || (reg && reg[1] === undefined)) continue
      const path = decode(bounded((reg || ini)[1])).replaceAll('\\', '/')
      if (!/^Default Settings$/i.test(path)) item = { line, ...sessionName(path) }
      continue
    }
    if (!item) continue
    const reg = source === 'PuTTY'
    const match = reg ? /^"(HostName|UserName|PublicKeyFile|PortNumber|Protocol|Password)"\s*=\s*/i.exec(value)
      : /^(HostName|UserName|PublicKeyFile|PortNumber|Protocol|FSProtocol|Password|Passphrase|IsWorkspace|Link)\s*=\s*/i.exec(value)
    if (!match) continue
    const key = match[1].toLowerCase()
    if (key === 'password' || key === 'passphrase') {
      if (value.length > match[0].length && !value.endsWith('=""')) item.protectedLogin = true
      continue
    }
    let data = bounded(value.slice(match[0].length))
    if (reg && key === 'portnumber' && /^dword:/i.test(data)) data = hexPort(data.slice(6))
    else if (reg) data = /^".*"$/.test(data) ? data.slice(1, -1).replace(/\\([\\"])/g, '$1') : ''
    else data = decode(data)
    if (key === 'hostname') assign(item, 'host', data)
    if (key === 'username') assign(item, 'username', data)
    if (key === 'publickeyfile') assign(item, 'identity', data)
    if (key === 'portnumber') assign(item, 'port', data)
    if (key === 'protocol') assign(item, 'protocol', data)
    if (key === 'fsprotocol') assign(item, 'fs', data)
    if ((key === 'isworkspace' && data === '1') || (key === 'link' && data)) item.workspace = true
  }
  finish()
  return source ? { source, rows } : null
}

// Read SSH bookmarks only. Everything after the positional login fields
// (commands, gateways, proxy and terminal settings) stays in the source.
function mobaXterm(lines, single) {
  let folder = '', active = single
  const rows = []
  for (const { value, line } of lines) {
    if (value.startsWith('[')) {
      active = /^\[Bookmarks(?:_\d+)?\]$/i.test(value)
      folder = ''
      continue
    }
    if (!active) continue
    if (/^SubRep=/i.test(value)) { folder = bounded(value.slice(7)).replaceAll('\\', '/'); continue }
    const bookmark = /^([^=]+)=\s*(?:;\s*logout\s*)?#\d+#([^#]*)/i.exec(value)
    if (!bookmark) continue
    if (rows.length >= rowLimit) throw new Error('importLimit')
    const fields = bounded(bookmark[2], 65536).split('%', 15)
    if (fields[0] !== '0') { rows.push({ line, error: 'importProtocol' }); continue }
    const [, host, port, username] = fields
    rows.push(configRow({ line, name: bounded(bookmark[1]).trim(), folder, host, port,
      username: username === '<default>' || fields[12] === '-1' ? undefined : username,
      identity: fields[14] }))
  }
  return { source: 'MobaXterm', rows }
}

function secureCrt(lines, name) {
  const source = 'SecureCRT'
  const path = bounded(name).replaceAll('\\', '/').replace(/\.ini$/i, '')
  const root = /(?:^|\/)sessions\//i.exec(path)
  const relative = root ? path.slice(root.index + root[0].length) : path
  const item = sessionName(relative)
  if (/^(?:\/|[a-z]:)/i.test(relative)) delete item.folder
  let until = 0
  for (const { value, line } of lines) {
    if (line <= until) continue
    // Z values are counted lists, not additional configuration directives.
    const list = /^Z:"[^"]+"=([a-f\d]{8})$/i.exec(value)
    if (list) { until = line + parseInt(list[1], 16); continue }
    const field = /^(?:S:"(Hostname|Username|Protocol Name|Identity Filename(?: V2)?|Password(?: V2)?)"|D:"(\[SSH2\] Port|Is Session)")\s*=\s*/i.exec(value)
    if (!field) continue
    const key = (field[1] || field[2]).toLowerCase()
    if (key.startsWith('password')) {
      if (value.length > field[0].length) item.protectedLogin = true
      continue
    }
    const data = bounded(value.slice(field[0].length))
    if (key === 'hostname') { assign(item, 'host', data); item.line = line }
    if (key === 'username') assign(item, 'username', data)
    if (key === 'identity filename v2') item.identity = data
    if (key === 'identity filename') item.identity ??= data
    if (key === 'protocol name') { assign(item, 'protocol', data); item.line ??= line }
    if (key === '[ssh2] port') { assign(item, 'port', hexPort(data)); item.line ??= line }
    if (key === 'is session' && /^0+$/.test(data)) return { source, rows: [] }
  }
  if (/^(?:__FolderData__|Default)$/i.test(item.name)) return { source, rows: [] }
  return item.line ? { source, rows: [configRow(item)] } : null
}

export function parseClientConfig(text, name = '') {
  const input = configLines(bounded(text, 8 * 1024 * 1024))
  const first = input.next().value
  if (!first) return null
  function* lines() { yield first; yield* input }
  if (/^[^=]+=[ \t]*(?:;[ \t]*logout[ \t]*)?#\d+#\d+%/i.test(first.value)) return mobaXterm(lines(), true)
  if (first.value.startsWith('[') && /^[ \t]*\[Bookmarks(?:_\d+)?\][ \t]*$/im.test(text)) return mobaXterm(lines(), false)
  if (/^(?:\[|Windows Registry Editor Version |REGEDIT4$)/i.test(first.value)) return sections(lines())
  if (/^[SDBZ]:"/i.test(first.value)) return secureCrt(lines(), name)
  if (/\.[ct]sv$/i.test(name)) return null
  if (/^host\t(?:port|user(?:name)?|name|password|auth|folder)(?:\t|$)/i.test(first.value)) return null
  if (!/^[a-z][a-z\d]*(?:[ \t=]|$)/i.test(first.value)) return null
  return openSsh(lines())
}
