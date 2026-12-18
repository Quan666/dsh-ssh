'use strict'

// One local import check. Return only the verified, comment-free public line,
// never private material, a signature, the parsed object or a diagnostic.
const { parentPort, workerData } = require('node:worker_threads')
const { createPublicKey } = require('node:crypto')
const { Ber } = require('../vendor/asn1/lib/index.cjs')
const { makeBufferParser } = require('../vendor/ssh2/lib/protocol/utils.cjs')
const { SUPPORTED_CIPHER } = require('../vendor/ssh2/lib/protocol/constants.cjs')
const { CIPHER_INFO } = require('../vendor/ssh2/lib/protocol/crypto.cjs')
const { parseKey } = require('../vendor/ssh2/lib/protocol/keyParser.cjs')
const { parsePrivateKey } = require('./key-parser.cjs')

function requireValid(ok) {
  if (!ok) throw new Error('badKey')
}

// Check the envelope and public key before attempting to unlock a private key.
function openSSH(data, encrypted) {
  const file = makeBufferParser()
  file.init(data)
  requireValid(file.readRaw(15)?.toString() === 'openssh-key-v1\0')
  const cipher = file.readString(true, 32), kdf = file.readString(true, 16)
  const options = file.readString()
  let info = { blockLen: 8, authLen: 0 }
  if (encrypted) {
    requireValid(SUPPORTED_CIPHER.includes(cipher) && kdf === 'bcrypt')
    const params = makeBufferParser()
    params.init(options)
    requireValid(params.readString(128)?.length >= 8)
    const rounds = params.readUInt32BE()
    requireValid(rounds >= 1 && rounds <= 1024 && !params.avail())
    info = CIPHER_INFO[cipher]
  } else requireValid(cipher === 'none' && kdf === 'none' && options?.length === 0)

  requireValid(file.readUInt32BE() === 1)
  const pub = file.readString(), payload = file.readString()
  requireValid(pub?.readUInt32BE() <= 19 && payload?.length > pub.length + 16 &&
    payload.length % info.blockLen === 0 && file.avail() === info.authLen)
  const key = parseKey(pub)
  requireValid(key.isPrivateKey() === false && key.type !== 'ssh-dss' && key.getPublicSSH().equals(pub))
  checkPublicKey(key)
  if (key.type === 'ssh-ed25519') requireValid(payload.length >= pub.length + 80)
  return pub
}

function checkPublicKey(key) {
  const info = createPublicKey(key.getPublicPEM())
  if (key.type === 'ssh-rsa') {
    // Avoid unbounded native signing work for a bogus, oversized modulus.
    const bits = info.asymmetricKeyDetails.modulusLength
    requireValid(bits >= 512 && bits <= 16384)
  }
}

// EncryptedPrivateKeyInfo (PBES2 + PBKDF2). Bound native KDF work *before*
// createPrivateKey: worker.terminate() cannot preempt a synchronous C call.
const cbc = new Map([
  ['2.16.840.1.101.3.4.1.2', [16, 16]],   // AES-128
  ['2.16.840.1.101.3.4.1.22', [24, 16]],  // AES-192
  ['2.16.840.1.101.3.4.1.42', [32, 16]],  // AES-256
  ['1.2.840.113549.3.7', [24, 8]],         // 3DES
])
function encryptedPKCS8(file) {
  const sequence = reader => new Ber.Reader(reader.readString(0x30, true))
  const algorithm = sequence(file)
  requireValid(algorithm.readOID() === '1.2.840.113549.1.5.13')
  const params = sequence(algorithm), kdf = sequence(params)
  requireValid(kdf.readOID() === '1.2.840.113549.1.5.12')
  const pbkdf = sequence(kdf)
  const salt = pbkdf.readString(Ber.OctetString, true), rounds = pbkdf.readInt()
  requireValid(salt.length >= 8 && salt.length <= 128 && rounds >= 1 && rounds <= 2000000)
  const encryption = sequence(params)
  const [size, block] = cbc.get(encryption.readOID())
  if (pbkdf.peek() === Ber.Integer) requireValid(pbkdf.readInt() === size)
  if (pbkdf.remain) {
    const prf = sequence(pbkdf)
    requireValid(/^1\.2\.840\.113549\.2\.(?:[7-9]|10|11)$/.test(prf.readOID()))
    if (prf.remain) requireValid(prf.readString(Ber.Null, true).length === 0 && !prf.remain)
  }
  requireValid(encryption.readString(Ber.OctetString, true).length === block)
  const payload = file.readString(Ber.OctetString, true)
  requireValid(payload.length >= 48 && payload.length % block === 0 &&
    [file, algorithm, params, encryption, kdf, pbkdf].every(reader => !reader.remain))
}

function envelope(pem, encrypted) {
  const lines = pem.split(/\r?\n/)
  if (pem.startsWith('PuTTY-User-Key-File-')) {
    const { pub, key, encrypted: locked } = require('./putty.cjs').puttyEnvelope(pem)
    requireValid(locked === encrypted)
    checkPublicKey(key)
    return { pub }
  }
  const label = /^-----BEGIN ((?:OPENSSH |RSA |EC |ENCRYPTED )?PRIVATE KEY)-----$/.exec(lines.shift())?.[1]
  requireValid(label && lines.pop() === `-----END ${label}-----`)
  const traditional = label === 'RSA PRIVATE KEY' || label === 'EC PRIVATE KEY'
  let cipher
  if (traditional && encrypted) {
    requireValid(lines.shift() === 'Proc-Type: 4,ENCRYPTED')
    const [, name, iv] = /^DEK-Info: ([\w-]+),([\da-f]+)$/i.exec(lines.shift())
    cipher = SUPPORTED_CIPHER.map(id => CIPHER_INFO[id]).find(c => c.sslName === name.toLowerCase())
    requireValid(cipher && !cipher.authLen && iv.length === cipher.ivLen * 2 && lines.shift() === '')
  }
  // Buffer.from(base64) itself tolerates garbage, truncation and extra blocks.
  const body = lines.join('')
  const data = Buffer.from(body, 'base64')
  requireValid(data.length && data.toString('base64') === body)
  if (label === 'OPENSSH PRIVATE KEY') return { pub: openSSH(data, encrypted) }
  if (cipher) {
    requireValid(data.length >= (label === 'RSA PRIVATE KEY' ? 256 : 48) &&
      (cipher.stream || data.length % cipher.blockLen === 0))
    return { cipher }
  }
  const file = new Ber.Reader(data)
  requireValid(file.readSequence(0x30) && file.length === file.remain)
  if (label === 'ENCRYPTED PRIVATE KEY') {
    requireValid(encrypted)
    encryptedPKCS8(file)
  } else requireValid(!encrypted && file.peek() === Ber.Integer)
  return {}
}

// ssh2 decrypts traditional PEM with auto-padding disabled. Some native RSA
// readers silently ignore everything after the DER sequence, even bad padding.
function checkPadding(key, cipher) {
  const body = key.getPrivatePEM().split('\n').slice(1, -1).join('')
  const data = Buffer.from(body, 'base64')
  const file = new Ber.Reader(data)
  requireValid(file.readSequence(0x30) && file.length > 0)
  const pad = file.remain - file.length
  if (cipher.stream) requireValid(pad === 0)
  else requireValid(pad > 0 && pad <= cipher.blockLen && data.subarray(-pad).every(byte => byte === pad))
}

function verify({ secret, encrypted }) {
  const { pub, cipher } = envelope(secret.privateKey, encrypted)
  if (encrypted && !secret.passphrase) return 'keyEnterPhrase'
  const key = parsePrivateKey(secret)
  if (pub) requireValid(key.getPublicSSH().equals(pub))
  else checkPublicKey(key)
  if (cipher) checkPadding(key, cipher)
  // Some PEM readers extract only the public fields. Prove a usable matching
  // private key locally, using the same signing implementation as SSH login.
  const challenge = Buffer.from('dsh-ssh private key import')
  const hash = key.type === 'ssh-rsa' ? 'sha256' : undefined
  const signature = key.sign(challenge, hash)
  requireValid(Buffer.isBuffer(signature) && key.verify(challenge, signature, hash) === true)
  return `${key.type} ${key.getPublicSSH().toString('base64')}`
}

try {
  parentPort.postMessage(verify(workerData))
} catch { parentPort.postMessage(false) }
