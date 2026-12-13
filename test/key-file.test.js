import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import ssh from '../vendor/index.cjs'
import { isEncryptedKey, verifyKeyFile } from '../lib/key-file.js'
import { keyFileKind } from '../lib/key-kind.js'
import { SshError } from '../lib/validation.js'

// No fixtures on disk, SSH connections, or external key tools.
const passphrase = ' test-only: 中文 🗝️ '
const locked = { cipher: 'aes256-ctr', passphrase, rounds: 2 }
const openSSH = (options = {}) => ssh.utils.generateKeyPairSync('ed25519', options).private
const expectCode = code => error => error instanceof SshError && error.code === code &&
  error.message === code && !error.cause && JSON.stringify(error) === JSON.stringify({ code })
const badKey = secret => assert.rejects(verifyKeyFile(secret), expectCode('badKey'))

function modify(pem, change) {
  const lines = pem.trim().split('\n'), begin = lines.shift(), end = lines.pop()
  const bytes = Buffer.from(lines.join(''), 'base64')
  const result = change(bytes) ?? bytes
  return [begin, result.toString('base64'), end].join('\n')
}

async function verifyLocked(privateKey) {
  const input = Object.freeze({ privateKey })
  assert.equal(keyFileKind(privateKey), 'encrypted')
  assert.equal(isEncryptedKey(input), true)
  assert.equal(isEncryptedKey({ ...input, passphrase }), true)
  await assert.rejects(verifyKeyFile(input), expectCode('keyEnterPhrase'))
  await assert.rejects(verifyKeyFile({ ...input, passphrase: '' }), expectCode('keyEnterPhrase'))
  assert.equal(await verifyKeyFile({ ...input, passphrase }), undefined)
  await badKey({ ...input, passphrase: passphrase.trim() })
}

test('encryption hints tolerate malformed input, public keys and oversize files without side effects', async () => {
  const { public: pub } = ssh.utils.generateKeyPairSync('ed25519')
  for (const input of [null, undefined, 'path', {}, { privateKey: 3 }, { privateKey: pub },
    { privateKey: '-----BEGIN OPENSSH PRIVATE KEY-----\nbm90YWtleQ==\n-----END OPENSSH PRIVATE KEY-----' },
    { privateKey: openSSH(locked) + ' '.repeat(65536) }]) {
    assert.equal(isEncryptedKey(input), false)
    await badKey(input)
  }
  assert.equal(isEncryptedKey({ get privateKey() { throw new Error('test-only') } }), false)
  await badKey({ privateKey: openSSH(), passphrase: 'a\0b' })
})

test('unencrypted OpenSSH never derives encryption status from a supplied passphrase', async () => {
  const input = Object.freeze({ privateKey: openSSH({ comment: 'bcrypt' }), passphrase })
  assert.equal(keyFileKind(input.privateKey), 'plain')
  assert.equal(keyFileKind('ssh-ed25519 AAAA...'), 'invalid')
  assert.equal(isEncryptedKey(input), false)
  assert.equal(await verifyKeyFile(input), undefined)
  assert.equal(input.passphrase, passphrase)
})

for (const [algorithm, bits, cipher] of [
  ['ed25519', undefined, 'aes256-ctr'], ['rsa', 2048, 'aes128-ctr'], ['ecdsa', 256, 'aes256-gcm@openssh.com'],
]) {
  test(`OpenSSH ${algorithm} requires and verifies the original private key password`, async () => {
    const pair = ssh.utils.generateKeyPairSync(algorithm, { ...locked, bits, cipher })
    await verifyLocked(pair.private.replaceAll('\n', '\r\n'))
  })
}

test('malformed OpenSSH envelopes fail even without the decryption passphrase', async () => {
  const pem = openSSH(locked)
  for (const change of [
    data => { data[0] = 0 },
    data => { data[data.indexOf('aes256-ctr')] = 0 },
    data => { data[data.indexOf('bcrypt')] = 0 },
    data => { data.writeUInt32BE(0, data.indexOf('bcrypt') + 6 + 4 + 4 + 16) },
    data => { data.writeUInt32BE(0xffffffff, data.indexOf('bcrypt') + 6 + 4 + 4 + 16) },
    data => { data[data.indexOf('ssh-ed25519')] = 0 },
    data => data.subarray(0, -1),
    data => Buffer.concat([data, Buffer.alloc(1)]),
  ]) await badKey({ privateKey: modify(pem, change) })
  await badKey({ privateKey: pem.replace('END OPENSSH', 'END RSA') })
  await badKey({ privateKey: pem.replace('\n', '\n!') })
  await badKey({ privateKey: pem + pem })
})

test('reject inconsistent OpenSSH key pairs even if the vendor parser can read the structure', async () => {
  const pem = openSSH()
  const differentPublic = modify(pem, data => { data[data.indexOf('ssh-ed25519') + 11 + 4] ^= 1 })
  const differentSecret = modify(pem, data => { data[data.lastIndexOf('ssh-ed25519') + 11 + 4 + 32 + 4] ^= 1 })
  for (const privateKey of [differentPublic, differentSecret]) await badKey({ privateKey })
})

test('an encrypted envelope alone never passes validation, even if its public fields look valid', async () => {
  const privateKey = modify(openSSH(locked), data => {
    const firstEncryptedByte = data.indexOf('ssh-ed25519') + 11 + 4 + 32 + 4
    data[firstEncryptedByte] ^= 1
  })
  await assert.rejects(verifyKeyFile({ privateKey }), expectCode('keyEnterPhrase'))
  await badKey({ privateKey, passphrase })
})

for (const [algorithm, legacy, options] of [
  ['rsa', 'pkcs1', { modulusLength: 2048 }], ['ec', 'sec1', { namedCurve: 'prime256v1' }],
]) {
  test(`${algorithm} traditional and PKCS#8 PEM, clear and encrypted`, async () => {
    const pair = generateKeyPairSync(algorithm, options)
    await badKey({ privateKey: pair.publicKey.export({ type: 'spki', format: 'pem' }) })
    for (const type of [legacy, 'pkcs8']) {
      const plain = pair.privateKey.export({ type, format: 'pem' })
      assert.equal(keyFileKind(plain), 'plain')
      assert.equal(isEncryptedKey({ privateKey: plain, passphrase }), false)
      await verifyKeyFile({ privateKey: plain })
      await badKey({ privateKey: modify(plain, data => data.subarray(0, -24)) })
      const pem = pair.privateKey.export({ type, format: 'pem', cipher: 'aes-256-cbc', passphrase })
      await verifyLocked(pem.replaceAll('\n', '\r\n'))
      if (type === 'pkcs8') {
        await badKey({ privateKey: modify(pem, data => data.subarray(0, -16)) })
        const unsupported = modify(pem, data => {
          const pbkdf = data.indexOf(Buffer.from('2a864886f70d01050c', 'hex'))
          data[pbkdf + 8] = 0
        })
        await badKey({ privateKey: unsupported })
      } else {
        await badKey({ privateKey: pem.replace('AES-256-CBC', 'UNKNOWN') })
        await badKey({ privateKey: pem.replace(/DEK-Info: .*/, 'DEK-Info: AES-256-CBC,FF') })
        await badKey({ privateKey: pem.replace(/\n\n[\s\S]+?\n-----END/, '\n\nAAAA\n-----END') })
        const [header, body] = pem.split('\n\n')
        const ciphertext = Buffer.from(body.split('\n-----END')[0], 'base64')
        const extraBlock = Buffer.concat([ciphertext, Buffer.alloc(16)]).toString('base64')
        await badKey({ privateKey: `${header}\n\n${extraBlock}\n${pem.trim().split('\n').at(-1)}`, passphrase })
      }
    }
  })
}

test('non-RSA/EC PKCS#8 keys unsupported by the SSH parser are not imported', async () => {
  const { privateKey } = generateKeyPairSync('ed25519')
  await badKey({ privateKey: privateKey.export({ type: 'pkcs8', format: 'pem' }) })
})

test('verification limits concurrent threads and never echoes cancellation reasons', async () => {
  const secret = { privateKey: openSSH(locked), passphrase }
  const controller = new AbortController()
  const ok = verifyKeyFile(secret)
  const cancelled = assert.rejects(verifyKeyFile(secret, controller.signal), expectCode('cancelled'))
  const busy = assert.rejects(verifyKeyFile(secret), expectCode('busy'))
  controller.abort(new Error(passphrase))
  await assert.rejects(verifyKeyFile(secret, controller.signal), expectCode('cancelled'))
  await Promise.all([ok, cancelled, busy])
  await verifyKeyFile(secret)
})

test('a stalled check is time bounded', async t => {
  const privateKey = openSSH(locked)
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const result = assert.rejects(verifyKeyFile({ privateKey, passphrase }), expectCode('busy'))
  t.mock.timers.tick(15000)
  await result
})
