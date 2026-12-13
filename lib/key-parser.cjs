'use strict'

// Worker-only. File verification and SSH authentication must use the same
// parser. Import just the vendored codec; verification needs no SSH client.
const { createPrivateKey } = require('node:crypto')
const { parseKey } = require('../vendor/ssh2/lib/protocol/keyParser.cjs')

function parsePrivateKey({ privateKey, passphrase }) {
  // ssh2 handles conventional PEM and OpenSSH. Convert PKCS#8 RSA/EC when
  // supported by the local OpenSSL/BoringSSL implementation.
  if (/^-----BEGIN (?:ENCRYPTED )?PRIVATE KEY-----/.test(privateKey)) {
    const key = createPrivateKey({ key: privateKey, passphrase })
    const type = { rsa: 'pkcs1', ec: 'sec1' }[key.asymmetricKeyType]
    if (!type) throw new Error('badKey')
    privateKey = key.export({ format: 'pem', type })
    passphrase = undefined
  }
  const parsed = parseKey(privateKey, passphrase)
  const key = Array.isArray(parsed) ? parsed[0] : parsed
  if (!key?.isPrivateKey?.() || key.type === 'ssh-dss') throw new Error('badKey')
  return key
}

module.exports = { parsePrivateKey }
