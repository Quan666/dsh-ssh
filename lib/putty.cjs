'use strict'

// Worker-only PuTTY v2/v3 reader. Authenticate before parsing private fields.
const { argon2Sync, createHash, createHmac, createDecipheriv, timingSafeEqual, randomBytes } = require('node:crypto')
const { parseKey } = require('../vendor/ssh2/lib/protocol/keyParser.cjs')
function valid(ok) { if (!ok) throw Error('badKey') }
function number(n) { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b }
function field(b) { return Buffer.concat([number(b.length), b]) }
function reader(data) {
  let p = 0
  return { next() {
    const length = data.readUInt32BE(p); p += 4
    valid(length > 0 && length <= data.length - p)
    const start = p; p += length
    return data.subarray(start, p)
  }, get left() { return data.length - p } }
}

function puttyEnvelope(text) {
  const lines = text.split(/\r?\n/)
  const [, version, type] = /^PuTTY-User-Key-File-([23]): (ssh-rsa|ssh-ed25519|ecdsa-sha2-nistp(?:256|384|521))$/.exec(lines[0])
  let i = 1
  const value = label => {
    const line = lines[i++]
    valid(line?.startsWith(label + ': '))
    return line.slice(label.length + 2)
  }
  const integer = (label, max) => {
    const raw = value(label)
    valid(/^\d{1,7}$/.test(raw) && +raw > 0 && +raw <= max)
    return +raw
  }
  const block = label => {
    const n = integer(label + '-Lines', 1024)
    const raw = lines.slice(i, i + n).join(''); i += n
    const data = Buffer.from(raw, 'base64')
    valid(data.length && data.toString('base64') === raw)
    return data
  }
  const encryption = value('Encryption'), comment = value('Comment'), pub = block('Public')
  valid(encryption === 'none' || encryption === 'aes256-cbc')
  const key = parseKey(pub)
  valid(key.type === type && !key.isPrivateKey() && key.getPublicSSH().equals(pub))
  const encrypted = encryption !== 'none'
  let params
  if (encrypted && version === '3') {
    const algorithm = value('Key-Derivation').toLowerCase()
    valid(['argon2i', 'argon2d', 'argon2id'].includes(algorithm))
    const memory = integer('Argon2-Memory', 65536), passes = integer('Argon2-Passes', 128)
    const parallelism = integer('Argon2-Parallelism', 8), salt = value('Argon2-Salt')
    valid(/^(?:[a-f\d]{2}){8,64}$/i.test(salt) && memory * passes <= 524288)
    params = { algorithm, memory, passes, parallelism, nonce: Buffer.from(salt, 'hex') }
  }
  const payload = block('Private'), mac = value('Private-MAC')
  valid(i === lines.length && /^[a-f\d]+$/i.test(mac) && mac.length === (version === '3' ? 64 : 40))
  valid(!encrypted || payload.length % 16 === 0)
  return { version, type, encryption, encrypted, comment, pub, key, params, payload, mac }
}

function parsePutty(text, passphrase) {
  const { version, type, encryption, encrypted, comment, pub, params, payload, mac } = puttyEnvelope(text)
  const password = Buffer.from(encrypted ? passphrase || '' : '')
  let material, plain, file, secret, macKey
  try {
    if (encrypted) {
      valid(password.length)
      if (params) {
        const { algorithm, ...options } = params
        material = argon2Sync(algorithm, { ...options, message: password, tagLength: 80 })
        macKey = material.subarray(48)
      } else {
        material = Buffer.alloc(48)
        for (const n of [0, 1]) createHash('sha1').update(number(n)).update(password).digest().copy(material, 20 * n, 0, n ? 12 : 20)
      }
      const cipher = createDecipheriv('aes-256-cbc', material.subarray(0, 32), material.subarray(32, 48))
      cipher.setAutoPadding(false)
      plain = cipher.update(payload); cipher.final()
    } else plain = payload
    if (version === '2') macKey = createHash('sha1').update('putty-private-key-file-mac-key').update(password).digest()
    const hmac = createHmac(version === '2' ? 'sha1' : 'sha256', macKey || Buffer.alloc(0))
    for (const part of [Buffer.from(type), Buffer.from(encryption), Buffer.from(comment), pub, plain]) hmac.update(number(part.length)).update(part)
    valid(timingSafeEqual(hmac.digest(), Buffer.from(mac, 'hex')))
    const inner = reader(plain), outer = reader(pub), check = randomBytes(4)
    const fields = [check, check, field(outer.next())]
    if (type === 'ssh-rsa') {
      const e = outer.next(), n = outer.next(), d = inner.next(), p = inner.next(), q = inner.next(), iqmp = inner.next()
      valid(n.length <= 2049 && e.length <= 9 && [d, p, q, iqmp].every(v => v.length <= n.length))
      fields.push(...[n, e, d, iqmp, p, q].map(field))
    } else if (type === 'ssh-ed25519') {
      const point = outer.next(), seed = inner.next()
      valid(seed.length === 32 && point.length === 32)
      fields.push(field(point), number(64), seed, point)
    } else {
      const curve = outer.next(), point = outer.next(), scalar = inner.next()
      valid(type === 'ecdsa-sha2-' + curve.toString() && scalar.length <= 67)
      fields.push(field(curve), field(point), field(scalar))
    }
    valid(!outer.left && (encrypted ? inner.left < 16 : !inner.left))
    fields.push(number(0))
    const padding = (8 - fields.reduce((size, part) => size + part.length, 0) % 8) % 8
    secret = Buffer.concat([...fields, Buffer.from([1, 2, 3, 4, 5, 6, 7]).subarray(0, padding)])
    const none = field(Buffer.from('none'))
    file = Buffer.concat([Buffer.from('openssh-key-v1\0'), none, none, number(0), number(1), field(pub), number(secret.length), secret])
    return parseKey(`-----BEGIN OPENSSH PRIVATE KEY-----\n${file.toString('base64')}\n-----END OPENSSH PRIVATE KEY-----`)
  } finally {
    for (const buf of [password, material, macKey, plain, secret, file]) buf?.fill(0)
  }
}
module.exports = { puttyEnvelope, parsePutty }
