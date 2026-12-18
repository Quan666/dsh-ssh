'use strict'

// Worker-only. File verification and SSH authentication must use the same
// parser. Import just the vendored codec; verification needs no SSH client.
const { createPrivateKey, randomBytes } = require('node:crypto')
const { parseKey } = require('../vendor/ssh2/lib/protocol/keyParser.cjs')

// ssh2 accepts Ed25519 only in OpenSSH format. Wrap the native key in a
// single-key, unencrypted envelope in memory, never in the stored credential.
function ed25519OpenSSH(key) {
  const { x, d } = key.export({ format: 'jwk' })
  const point = Buffer.from(x, 'base64url')
  const uint32 = value => {
    const bytes = Buffer.alloc(4)
    bytes.writeUInt32BE(value)
    return bytes
  }
  const field = bytes => Buffer.concat([uint32(bytes.length), bytes])
  const pub = Buffer.concat([field(Buffer.from('ssh-ed25519')), field(point)])
  const none = field(Buffer.from('none')), check = randomBytes(4)
  const seed = Buffer.from(d, 'base64url')
  let file
  try {
    if (seed.length !== 32 || point.length !== 32) throw new Error('badKey')
    // Two checkints, public fields, a 64-byte seed+point string and an empty
    // comment occupy 131 bytes. Pad to the next 8-byte block for cipher none.
    file = Buffer.concat([
      Buffer.from('openssh-key-v1\0'), none, none, uint32(0), uint32(1), field(pub),
      uint32(136), check, check, pub, uint32(64), seed, point, uint32(0), Buffer.from([1, 2, 3, 4, 5]),
    ])
    return `-----BEGIN OPENSSH PRIVATE KEY-----\n${file.toString('base64')}\n-----END OPENSSH PRIVATE KEY-----`
  } finally {
    seed.fill(0)
    file?.fill(0)
  }
}

function parsePrivateKey({ privateKey, passphrase }) {
  // ssh2 handles conventional PEM and OpenSSH. Convert PKCS#8 when
  // supported by the local OpenSSL/BoringSSL implementation.
  if (/^-----BEGIN (?:ENCRYPTED )?PRIVATE KEY-----/.test(privateKey)) {
    const key = createPrivateKey({ key: privateKey, passphrase })
    if (key.asymmetricKeyType === 'ed25519') privateKey = ed25519OpenSSH(key)
    else {
      const type = { rsa: 'pkcs1', ec: 'sec1' }[key.asymmetricKeyType]
      if (!type) throw new Error('badKey')
      privateKey = key.export({ format: 'pem', type })
    }
    passphrase = undefined
  }
  const parsed = privateKey.startsWith('PuTTY-User-Key-File-') ? require('./putty.cjs').parsePutty(privateKey, passphrase) : parseKey(privateKey, passphrase)
  const key = Array.isArray(parsed) ? parsed[0] : parsed
  if (!key?.isPrivateKey?.() || key.type === 'ssh-dss') throw new Error('badKey')
  return key
}

module.exports = { parsePrivateKey }
