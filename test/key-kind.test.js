import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import ssh from '../vendor/index.cjs'
import { keyFileKind, keyFileInfo, publicKeyInfo, publicKeyPreview, sshKeyType } from '../lib/key-kind.js'

// Generate everything in memory. The reference bytes come from the same SSH
// codec used at login, not from the helper or the input's printable comment.
const passphrase = 'test-only secret 密码', comment = 'test-only/path/key 🗝️'
const unknown = { keyType: null, publicKey: null }
const pem = (key, type, cipher) => key.export({ type, format: 'pem', ...(cipher && { cipher, passphrase }) })

function expectPublic(text, keyType, reference) {
  const key = ssh.utils.parseKey(reference)
  const body = key.getPublicSSH().toString('base64'), publicKey = `${key.type} ${body}`
  assert.equal(sshKeyType(key.type), keyType)
  for (const input of [text, text.trim(), `\r\n${text.replaceAll('\n', '\r\n')}`]) {
    assert.deepEqual(keyFileInfo(input), { keyType, publicKey })
  }
  assert.deepEqual(publicKeyInfo(publicKey), { keyType, publicKey })
  const preview = publicKeyPreview(publicKey)
  assert.equal(preview, `${key.type} ${body.slice(0, 12)}…${body.slice(-10)}`)
  assert.ok(preview.length < publicKey.length)
  assert.equal(publicKeyInfo(preview), null)
}

function modify(text, change) {
  const lines = text.trim().split('\n'), begin = lines.shift(), end = lines.pop()
  const data = Buffer.from(lines.join(''), 'base64')
  return [begin, (change(data) ?? data).toString('base64'), end].join('\n')
}

function rejectPublic(line) {
  assert.equal(publicKeyInfo(line), null)
  assert.equal(publicKeyPreview(line), null)
}

for (const [algorithm, bits, keyType, cipher] of [
  ['ed25519', undefined, 'Ed25519', 'aes256-ctr'], ['rsa', 2048, 'RSA', 'aes128-cbc'],
  ['ecdsa', 256, 'ECDSA', 'aes256-gcm@openssh.com'], ['ecdsa', 384, 'ECDSA', 'aes128-ctr'],
  ['ecdsa', 521, 'ECDSA', 'aes192-ctr'],
]) {
  test(`OpenSSH ${algorithm}${bits ? ` ${bits}` : ''}: extract only the outer public bytes, plain and locked`, () => {
    for (const encrypted of [false, true]) {
      const pair = ssh.utils.generateKeyPairSync(algorithm, { bits, comment, ...(encrypted && { cipher, passphrase, rounds: 2 }) })
      assert.equal(keyFileKind(pair.private), encrypted ? 'encrypted' : 'plain')
      expectPublic(pair.private, keyType, pair.public)
      rejectPublic(pair.public) // Includes a comment
      rejectPublic(pair.private)
    }
  })
}

for (const [algorithm, options, legacy, keyType] of [
  ['rsa', { modulusLength: 2048 }, 'pkcs1', 'RSA'], ['ec', { namedCurve: 'prime256v1' }, 'sec1', 'ECDSA'],
  ['ec', { namedCurve: 'secp384r1' }, 'sec1', 'ECDSA'], ['ec', { namedCurve: 'secp521r1' }, 'sec1', 'ECDSA'],
]) {
  test(`${options.namedCurve || 'RSA'}: traditional and PKCS#8 PEM with and without encryption`, () => {
    const { privateKey } = generateKeyPairSync(algorithm, options)
    const reference = pem(privateKey, legacy)
    for (const type of [legacy, 'pkcs8']) {
      const plain = pem(privateKey, type)
      assert.equal(keyFileKind(plain), 'plain')
      expectPublic(plain, keyType, reference)
      for (const cipher of ['aes-256-cbc', 'aes-128-cbc']) {
        const locked = pem(privateKey, type, cipher).replaceAll('\n', '\r\n')
        assert.equal(keyFileKind(locked), 'encrypted')
        assert.deepEqual(keyFileInfo(locked), type === legacy ? { keyType, publicKey: null } : unknown)
      }
      for (const change of [
        data => data.subarray(0, -1), data => Buffer.concat([data, Buffer.from(comment)]),
        data => { data[1] = 0x80 }, data => { data[1] = 0xff }, data => { data[0] = 0x04 },
      ]) assert.deepEqual(keyFileInfo(modify(plain, change)), unknown)
    }
    const locked = pem(privateKey, legacy, 'aes-256-cbc')
    for (const bad of [locked.replace('AES-256-CBC', 'FAKE'), locked.replace(/CBC,.*/, 'CBC,AB'),
      locked.replace('Proc-Type:', 'Unexpected:'), locked.replace(/\n\n[\s\S]+?\n-----END/, '\n\nAAAA\n-----END')]) {
      assert.deepEqual(keyFileInfo(bad), unknown)
    }
  })
}

test('only exact supported names and canonical comment-free public lines are displayable', () => {
  const { private: text, public: line } = ssh.utils.generateKeyPairSync('ed25519')
  const unexpected = { toString() { throw new Error(passphrase) } }
  for (const value of [null, undefined, '', false, 12, unexpected, 'ssh-dss', 'ssh-rsa ', 'ssh-ED25519',
    'rsa-sha2-256', 'ecdsa-sha2-nistp512', 'ecdsa-sha2-nistp256\n', '__proto__', 'constructor', comment, passphrase]) {
    assert.equal(sshKeyType(value), null)
    assert.deepEqual(keyFileInfo(value), unknown)
    rejectPublic(value)
  }
  for (const value of [line, text + text, text + comment, text + ' '.repeat(65536), text.replace('\n', '\n!'),
    text.replace('END OPENSSH', 'END EC'), text.replaceAll('OPENSSH ', ''),
    pem(generateKeyPairSync('ec', { namedCurve: 'secp256k1' }).privateKey, 'sec1')]) {
    assert.deepEqual(keyFileInfo(value), unknown)
  }
  for (const value of [` ${line}`, `${line} `, line + '\n', line + '\r\n', line + '==', `${line} ${comment}`,
    `${line}\n${line}`, line.replace(' ', '  '), line.replace(' ', '\t'), line.replace('ssh-ed25519', 'ssh-rsa'),
    line + 'A'.repeat(65536), line.slice(0, -1), line + 'AAAA', 'ssh-rsa AAAA', text]) rejectPublic(value)
})

test('bounds, field layout, checkints, duplicated public values and padding must match', () => {
  const { private: clear } = ssh.utils.generateKeyPairSync('ed25519')
  const { private: locked } = ssh.utils.generateKeyPairSync('ed25519', { cipher: 'aes256-ctr', passphrase, rounds: 2 })
  for (const text of [clear, locked]) {
    for (const change of [
      data => { data[0] = 0 }, data => { data.writeUInt32BE(0xffffffff, 15) },
      data => { data.writeUInt32BE(2, data.indexOf('ssh-ed25519') - 12) },
      data => { data.writeUInt32BE(0xffffffff, data.indexOf('ssh-ed25519') - 8) },
      data => { data[data.indexOf('ssh-ed25519')] = 0 },
      data => { data.writeUInt32BE(31, data.indexOf('ssh-ed25519') + 11) },
      data => { data.writeUInt32BE(0xffffffff, data.indexOf('ssh-ed25519') + 47) },
      data => data.subarray(0, -1), data => Buffer.concat([data, Buffer.alloc(8)]),
    ]) assert.deepEqual(keyFileInfo(modify(text, change)), unknown)
  }
  for (const change of [
    data => { data[data.indexOf('ssh-ed25519') + 15] ^= 1 },
    data => { data[data.lastIndexOf('ssh-ed25519') - 12] ^= 1 },
    data => { data[data.lastIndexOf('ssh-ed25519') + 15] ^= 1 },
    data => { data[data.lastIndexOf('ssh-ed25519') + 83] ^= 1 },
    data => { data[data.length - 1] = 0 },
  ]) assert.deepEqual(keyFileInfo(modify(clear, change)), unknown)
  for (const change of [
    data => { data[data.indexOf('aes256-ctr')] = 0 }, data => { data[data.indexOf('bcrypt')] = 0 },
    data => { data.writeUInt32BE(0, data.indexOf('bcrypt') + 30) },
    data => { data.writeUInt32BE(1025, data.indexOf('bcrypt') + 30) },
  ]) assert.deepEqual(keyFileInfo(modify(locked, change)), unknown)
})

test('public blobs cannot smuggle extra fields, mismatched curves, DER, or noncanonical integers', () => {
  const field = value => {
    const size = Buffer.alloc(4)
    size.writeUInt32BE(value.length)
    return Buffer.concat([size, Buffer.from(value)])
  }
  const line = (name, ...fields) => `${name} ${Buffer.concat([name, ...fields].map(field)).toString('base64')}`
  const secret = generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ type: 'sec1', format: 'der' })
  for (const point of [secret, Buffer.alloc(32), Buffer.alloc(31, 1), Buffer.alloc(33, 1)]) {
    rejectPublic(line('ssh-ed25519', point))
  }
  rejectPublic(line('ssh-ed25519', Buffer.alloc(32, 1), secret))
  rejectPublic(line('ecdsa-sha2-nistp256', 'nistp521', Buffer.alloc(65, 4)))
  rejectPublic(line('ecdsa-sha2-nistp256', 'nistp256', Buffer.alloc(65, 2)))
  rejectPublic(line('ecdsa-sha2-nistp521', 'nistp521', Buffer.alloc(133, 4)))
  const n = Buffer.alloc(129, 0xff)
  n[0] = 0
  for (const e of [[], [0], [1], [2], [0, 3], [255], secret]) rejectPublic(line('ssh-rsa', e, n))
  for (const invalid of [n.subarray(1), n.subarray(0, 64), Buffer.alloc(65), Buffer.alloc(2050, 1)]) {
    rejectPublic(line('ssh-rsa', [1, 0, 1], invalid))
  }
})

test('SEC1 only reads an explicit public BIT STRING; malformed or unsupported DER stays private', () => {
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  const text = pem(privateKey, 'sec1')
  // The last 70 bytes are [1] { BIT STRING, 0 unused bits, 65-byte point }.
  const noPoint = modify(text, data => {
    data[1] -= 70
    return data.subarray(0, -70)
  })
  assert.deepEqual(keyFileInfo(noPoint), { keyType: 'ECDSA', publicKey: null })
  for (const change of [
    data => { data[4] = 0 }, data => { data[5] = 0x03 }, data => { data[39] = 0xa1 },
    data => { data[data.length - 70] = 0xa0 }, data => { data[data.length - 68] = 4 },
    data => { data[data.length - 66] = 1 }, data => { data[data.length - 65] = 2 },
    data => Buffer.concat([Buffer.from([0x30, 0x81]), data.subarray(1)]),
    data => { data[1]++; return Buffer.concat([data, Buffer.alloc(1)]) },
  ]) assert.deepEqual(keyFileInfo(modify(text, change)), unknown)
  const pkcs8 = pem(privateKey, 'pkcs8')
  for (const change of [
    data => { data[data.indexOf(Buffer.from('2a8648ce3d0201', 'hex')) + 6] = 2 },
    data => { data[data.indexOf(Buffer.from('2a8648ce3d030107', 'hex')) + 7] = 1 },
    data => { data[data.length - 109]-- },
  ]) assert.deepEqual(keyFileInfo(modify(pkcs8, change)), unknown)
})

test('PKCS#1 requires the complete private structure, not just a version and apparent public fields', () => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const text = pem(privateKey, 'pkcs1')
  for (const change of [
    data => { data[6] = 1 }, data => { data[7] = 4 }, data => { data[11] = 0xff },
    data => { data[4 + 3 + 4 + 257 + 2 + 3] = 4 },
    data => {
      const end = 4 + 3 + 4 + 257 + 2 + 3 // outer header, version, n, e
      data.writeUInt16BE(end - 4, 2)
      return data.subarray(0, end)
    },
    data => { data.writeUInt16BE(data.length - 5, 2); return data.subarray(0, -1) },
  ]) assert.deepEqual(keyFileInfo(modify(text, change)), unknown)
})
