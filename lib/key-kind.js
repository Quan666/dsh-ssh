// Shared by the browser and Host. The file itself determines whether a
// password is needed. This is a UI hint, never a substitute for decryption.
export function keyFileKind(text) {
  if (typeof text !== 'string' || text.length > 65536) return 'invalid'
  const pem = text.trim()
  if (pem.startsWith('PuTTY-User-Key-File-')) {
    const ppk = /^PuTTY-User-Key-File-[23]: (?:ssh-rsa|ssh-ed25519|ecdsa-sha2-nistp(?:256|384|521))\r?\nEncryption: (none|aes256-cbc)\r?\n/.exec(pem)
    if (!ppk || !/\nPrivate-MAC: (?:[a-f\d]{40}|[a-f\d]{64})$/i.test(pem)) return 'invalid'
    return ppk[1] === 'none' ? 'plain' : 'encrypted'
  }
  const header = /^-----BEGIN ((?:OPENSSH |ENCRYPTED |RSA |EC )?PRIVATE KEY)-----\r?\n/.exec(pem)
  if (!header || !pem.endsWith(`-----END ${header[1]}-----`)) return 'invalid'
  if (header[1] === 'ENCRYPTED PRIVATE KEY') return 'encrypted'
  const prefix = pem.slice(header[0].length, header[0].length + 256)
  if (header[1] !== 'OPENSSH PRIVATE KEY') {
    return /^(?:Proc-Type: 4,ENCRYPTED\r?\n)?DEK-Info: /.test(prefix) ? 'encrypted' : 'plain'
  }
  // OpenSSH's PEM label is the same for encrypted and plain keys. Read the
  // length-prefixed cipher and KDF names, not the comment or the filename.
  try {
    const bytes = atob(prefix.replace(/\r?\n/g, '').slice(0, 72))
    if (!bytes.startsWith('openssh-key-v1\0')) return 'invalid'
    let pos = 15
    function readName() {
      if (bytes.slice(pos, pos + 3) !== '\0\0\0') return ''
      const length = bytes.charCodeAt(pos + 3)
      pos += 4
      if (!length || length > 32 || pos + length > bytes.length) return ''
      const name = bytes.slice(pos, pos + length)
      pos += length
      return name
    }
    const cipher = readName(), kdf = readName()
    if (cipher === 'none' && kdf === 'none') return 'plain'
    if (cipher && cipher !== 'none' && kdf === 'bcrypt') return 'encrypted'
  } catch { /* malformed header */ }
  return 'invalid'
}

// Display hints only. The isolated worker still has to unlock the key and
// prove that it can sign. All byte strings below are binary strings (atob).
const sshKeyCurves = [
  { name: 'nistp256', size: 32, oid: '\x2a\x86\x48\xce\x3d\x03\x01\x07' },
  { name: 'nistp384', size: 48, oid: '\x2b\x81\x04\x00\x22' },
  { name: 'nistp521', size: 66, oid: '\x2b\x81\x04\x00\x23' },
]

export function sshKeyType(type) {
  if (type === 'ssh-ed25519') return 'Ed25519'
  if (type === 'ssh-rsa') return 'RSA'
  if (sshKeyCurves.some(c => type === `ecdsa-sha2-${c.name}`)) return 'ECDSA'
  return null
}

function keyRequire(ok) {
  if (!ok) throw new Error('badKey')
}

// Every nested reader is confined to its parent field. Read unsigned lengths
// without signed bit shifts; a 64 KiB PEM needs at most two DER length bytes.
function keyReader(bytes) {
  let pos = 0
  function take(size) {
    keyRequire(size <= bytes.length - pos)
    const start = pos
    pos += size
    return bytes.slice(start, pos)
  }
  function uint(size) {
    let value = 0
    for (const byte of take(size)) value = value * 256 + byte.charCodeAt(0)
    return value
  }
  function der(tag) {
    keyRequire(uint(1) === tag)
    let size = uint(1)
    if (size >= 128) {
      keyRequire(size === 129 || size === 130)
      const width = size - 128
      size = uint(width)
      keyRequire(size >= (width === 1 ? 128 : 256))
    }
    return take(size)
  }
  return {
    take, der, uint32: () => uint(4), field: () => take(uint(4)),
    get left() { return bytes.length - pos },
    get tag() { return bytes.charCodeAt(pos) },
  }
}

// DER positive INTEGER and SSH positive mpint share the same sign padding.
function keyPositive(value, max) {
  keyRequire(value.length <= max && value.charCodeAt(0) < 128 &&
    (value[0] !== '\0' || value.charCodeAt(1) >= 128))
}

function keyRSAPrivate(n, d, p, q, coefficient) {
  for (const field of [d, p, q, coefficient]) keyPositive(field, n.length)
  keyRequire(p.length + q.length >= n.length && p.length + q.length <= n.length + 2)
}

// Only a complete, exactly shaped public blob may reach the output encoder.
// In a clear OpenSSH file also check the duplicated public fields, private
// field boundaries, comment and padding. Never use the latter as output.
function keyBlobInfo(blob, plain) {
  const pub = keyReader(blob), priv = plain && keyReader(plain)
  const name = pub.field(), keyType = sshKeyType(name)
  keyRequire(keyType)
  if (priv) keyRequire(priv.uint32() === priv.uint32() && priv.field() === name)
  if (keyType === 'Ed25519') {
    const point = pub.field()
    keyRequire(point.length === 32 && /[^\0]/.test(point))
    if (priv) {
      keyRequire(priv.field() === point)
      const pair = priv.field()
      keyRequire(pair.length === 64 && pair.slice(32) === point)
    }
  } else if (keyType === 'RSA') {
    const e = pub.field(), n = pub.field()
    keyPositive(e, 9)
    keyPositive(n, 2049)
    keyRequire(e !== '\x01' && (e.length < 9 || e[0] === '\0') && e.charCodeAt(e.length - 1) % 2 === 1)
    keyRequire(n.length >= 65 && (n.length < 2049 || n[0] === '\0') && n.charCodeAt(n.length - 1) % 2 === 1)
    if (priv) {
      keyRequire(priv.field() === n && priv.field() === e)
      const d = priv.field(), coefficient = priv.field()
      keyRSAPrivate(n, d, priv.field(), priv.field(), coefficient)
    }
  } else {
    const curve = pub.field(), point = pub.field()
    const size = sshKeyCurves.find(c => curve === c.name)?.size
    keyRequire(size && name === `ecdsa-sha2-${curve}` && point.length === 1 + 2 * size &&
      point[0] === '\x04' && /[^\0]/.test(point.slice(1)))
    if (size === 66) keyRequire(point.charCodeAt(1) <= 1 && point.charCodeAt(67) <= 1)
    if (priv) {
      keyRequire(priv.field() === curve && priv.field() === point)
      const scalar = priv.field()
      // ssh2 always prepends a zero byte to its fixed-width EC scalar.
      if (scalar.length === size + 1 && scalar[0] === '\0') keyRequire(/[^\0]/.test(scalar))
      else keyPositive(scalar, size)
    }
  }
  keyRequire(!pub.left)
  if (priv) {
    priv.field() // comment
    const padding = priv.left
    keyRequire(padding < 8 && priv.take(padding) === '\x01\x02\x03\x04\x05\x06\x07'.slice(0, padding))
  }
  return { keyType, publicKey: `${name} ${btoa(blob)}` }
}

export function publicKeyInfo(line) {
  if (typeof line !== 'string' || line.length > 4096) return null
  try {
    const info = keyBlobInfo(atob(line.slice(line.indexOf(' ') + 1)))
    // Exact re-encoding checks the prefix, single space, padding and absence
    // of a comment or additional lines, even where atob tolerates whitespace.
    return info.publicKey === line ? info : null
  } catch { return null }
}

export function publicKeyPreview(line) {
  const info = publicKeyInfo(line)
  if (!info) return null
  const [name, body] = info.publicKey.split(' ')
  return `${name} ${body.slice(0, 12)}…${body.slice(-10)}`
}

function keyOpenSSHInfo(data) {
  const file = keyReader(data)
  keyRequire(file.take(15) === 'openssh-key-v1\0')
  const cipher = file.field(), kdf = file.field(), options = keyReader(file.field())
  const plain = cipher === 'none'
  let block = 8, auth = 0
  if (plain) keyRequire(kdf === 'none' && !options.left)
  else {
    const gcm = /^aes(?:128|256)-gcm(?:@openssh\.com)?$/.test(cipher)
    keyRequire(kdf === 'bcrypt' && (gcm || /^aes(?:128|192|256)-(?:ctr|cbc)$/.test(cipher) || cipher === '3des-cbc'))
    const salt = options.field(), rounds = options.uint32()
    keyRequire(salt.length >= 8 && salt.length <= 128 && rounds >= 1 && rounds <= 1024 && !options.left)
    if (cipher !== '3des-cbc') block = 16
    if (gcm) auth = 16
  }
  keyRequire(file.uint32() === 1)
  const blob = file.field(), payload = file.field()
  keyRequire(file.left === auth && payload.length % block === 0 && payload.length > blob.length + 16)
  const info = keyBlobInfo(blob, plain ? payload : null)
  if (info.keyType === 'Ed25519') keyRequire(payload.length >= blob.length + 80)
  return info
}

function keyDEROnly(bytes, tag) {
  const reader = keyReader(bytes), value = reader.der(tag)
  keyRequire(!reader.left)
  return value
}

function keySSHField(value) {
  // Bounded by the 64 KiB PEM input, including its base64 expansion.
  return String.fromCharCode(0, 0, value.length >> 8, value.length & 255) + value
}

function keyDERInfo(label, data) {
  const curveOf = oid => sshKeyCurves.find(c => oid === c.oid)
  let file = keyReader(keyDEROnly(data, 0x30)), rsa = label === 'RSA PRIVATE KEY', curve
  if (label === 'PRIVATE KEY') { // PKCS#8 PrivateKeyInfo
    keyRequire(file.der(2) === '\0')
    const algorithm = keyReader(file.der(0x30)), oid = algorithm.der(6)
    if (oid === '\x2b\x65\x70') {
      keyRequire(!algorithm.left && keyDEROnly(file.der(4), 4).length === 32 && !file.left)
      return { keyType: 'Ed25519', publicKey: null }
    }
    rsa = oid === '\x2a\x86\x48\x86\xf7\x0d\x01\x01\x01' // rsaEncryption
    if (rsa) keyRequire(algorithm.der(5) === '')
    else {
      keyRequire(oid === '\x2a\x86\x48\xce\x3d\x02\x01') // id-ecPublicKey
      curve = curveOf(algorithm.der(6))
      keyRequire(curve)
    }
    const inner = file.der(4)
    keyRequire(!algorithm.left && !file.left)
    file = keyReader(keyDEROnly(inner, 0x30))
  }
  if (rsa) { // PKCS#1, two primes. Only n and e are public.
    keyRequire(file.der(2) === '\0')
    const n = file.der(2), e = file.der(2), d = file.der(2), p = file.der(2), q = file.der(2)
    keyPositive(file.der(2), p.length)
    keyPositive(file.der(2), q.length)
    keyRSAPrivate(n, d, p, q, file.der(2))
    keyRequire(!file.left)
    return keyBlobInfo(keySSHField('ssh-rsa') + keySSHField(e) + keySSHField(n))
  }
  // SEC1 ECPrivateKey. The curve may come from the PKCS#8 wrapper; the
  // public point is optional. Do not derive it from the private octets.
  keyRequire(file.der(2) === '\x01')
  const scalar = file.der(4)
  if (file.tag === 0xa0) {
    const inner = curveOf(keyDEROnly(file.der(0xa0), 6))
    keyRequire(inner && (!curve || inner === curve))
    curve = inner
  }
  keyRequire(curve && scalar.length === curve.size && /[^\0]/.test(scalar))
  if (!file.left) return { keyType: 'ECDSA', publicKey: null }
  const bits = keyDEROnly(file.der(0xa1), 3)
  keyRequire(!file.left && bits[0] === '\0')
  return keyBlobInfo(keySSHField(`ecdsa-sha2-${curve.name}`) + keySSHField(curve.name) + keySSHField(bits.slice(1)))
}

export function keyFileInfo(text) {
  try {
    keyRequire(typeof text === 'string' && text.length <= 65536)
    if (text.trimStart().startsWith('PuTTY-User-Key-File-')) {
      const fields = text.trim().split(/\r?\n/)
      const n = Number(/^Public-Lines: (\d+)$/.exec(fields[3])?.[1])
      keyRequire(n > 0 && n <= 100 && /^(?:Private-Lines: \d+|Key-Derivation: Argon2(?:id|i|d))$/.test(fields[4 + n]))
      const info = publicKeyInfo(fields[0].split(': ')[1] + ' ' + fields.slice(4, 4 + n).join(''))
      keyRequire(info)
      return info
    }
    const lines = text.trim().split(/\r?\n/)
    const label = /^-----BEGIN ((?:OPENSSH |RSA |EC )?PRIVATE KEY)-----$/.exec(lines.shift())?.[1]
    keyRequire(label && lines.pop() === `-----END ${label}-----`)
    const encrypted = lines[0] === 'Proc-Type: 4,ENCRYPTED'
    let block
    if (encrypted) {
      keyRequire(label === 'RSA PRIVATE KEY' || label === 'EC PRIVATE KEY')
      lines.shift()
      const [, cipher, iv] = /^DEK-Info: (AES-(?:128|192|256)-(?:CBC|CTR)|DES-EDE3-CBC),([\da-f]+)$/i.exec(lines.shift())
      block = /^AES/i.test(cipher) ? 16 : 8
      keyRequire(iv.length === 2 * block && lines.shift() === '')
      if (/-CTR$/i.test(cipher)) block = 1
    }
    const body = lines.join(''), data = atob(body)
    keyRequire(data.length && btoa(data) === body)
    if (encrypted) {
      const rsa = label === 'RSA PRIVATE KEY'
      keyRequire(data.length >= (rsa ? 256 : 48) && data.length % block === 0)
      return { keyType: rsa ? 'RSA' : 'ECDSA', publicKey: null }
    }
    return label === 'OPENSSH PRIVATE KEY' ? keyOpenSSHInfo(data) : keyDERInfo(label, data)
  } catch {
    // Includes encrypted PKCS#8: its algorithm and public key are not visible.
    return { keyType: null, publicKey: null }
  }
}

// Unlike the OpenSSH public blob, a PEM EC point can be ignored by the
// authentication parser. Check it against the worker before offering a copy.
export function keyDisplayInfo(text) {
  const info = keyFileInfo(text)
  return { ...info, verifyPoint: info.keyType === 'ECDSA' && !text.trimStart().startsWith('-----BEGIN OPENSSH ') }
}

// Normalize only the outer representation. The worker still checks the
// actual structure, KDF limits, passphrase and a local signature.
export function privateKeyInput(value) {
  if (typeof value !== 'string' || value.length > 65536) return ''
  let text = value.trim().replace(/\r\n?/g, '\n')
  if (text.startsWith('-----BEGIN ') && !text.includes('\n')) text = text.replace(/\\r\\n|\\n/g, '\n')
  if (text.startsWith('PuTTY-User-Key-File-')) return text
  const block = /^-----BEGIN ((?:OPENSSH |EC |RSA |ENCRYPTED )?PRIVATE KEY)-----([\s\S]+)-----END \1-----$/.exec(text)
  if (block) {
    const body = block[2].trim().split('\n').map(s => s.trim()).join('\n')
    if (/-----/.test(body)) return ''
    const content = body.startsWith('Proc-Type:') ? body : body.replace(/\s/g, '').match(/.{1,64}/g)?.join('\n')
    return content ? `-----BEGIN ${block[1]}-----\n${content}\n-----END ${block[1]}-----` : ''
  }
  // A bare Base64 private envelope is accepted only when the binary format
  // identifies itself. A one-line OpenSSH public key is never a private key.
  if (!/^[A-Za-z0-9+/=\s]+$/.test(text)) return ''
  try {
    const bytes = atob(text)
    let label = 'OPENSSH '
    if (!bytes.startsWith('openssh-key-v1\0')) {
      const der = keyReader(keyDEROnly(bytes, 0x30))
      if (der.tag === 0x30) {
        const algorithm = keyReader(der.der(0x30))
        keyRequire(algorithm.der(6) === '\x2a\x86\x48\x86\xf7\x0d\x01\x05\x0d' && der.tag === 4)
        label = 'ENCRYPTED '
      } else {
        const version = der.der(2)
        keyRequire(version === '\0' || version === '\x01')
        label = der.tag === 2 ? 'RSA ' : der.tag === 4 ? 'EC ' : der.tag === 0x30 ? '' : null
        keyRequire(label !== null)
      }
    }
    const body = btoa(bytes).match(/.{1,64}/g).join('\n')
    const pem = `-----BEGIN ${label}PRIVATE KEY-----\n${body}\n-----END ${label}PRIVATE KEY-----`
    return pem.length <= 65536 ? pem : ''
  } catch { return '' }
}

export async function privateKeyFileText(file) {
  if (file.size > 65536) throw new Error('tooLarge')
  const bytes = new Uint8Array(await file.arrayBuffer())
  try {
    if (bytes[0] === 0x30 || bytes[0] === 0x6f && bytes[14] === 0) {
      const pem = privateKeyInput(btoa(String.fromCharCode(...bytes)))
      if (pem) return pem
    }
    const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8'
    return new TextDecoder(encoding, { fatal: true }).decode(bytes)
  } finally { bytes.fill(0) }
}
