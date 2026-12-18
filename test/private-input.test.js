import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, createHash, createHmac, createCipheriv, argon2Sync } from 'node:crypto'
import { keyFileInfo, privateKeyFileText, privateKeyInput } from '../lib/key-kind.js'
import { verifyKeyFile } from '../lib/key-file.js'
import { parseImportSources } from '../ui/import-model.js'
import ssh from '../vendor/index.cjs'

test('standalone P-384 private key: paste, escaped lines, DER, PKCS#8, OpenSSH and file share the verified login identity', async () => {
  const key = generateKeyPairSync('ec', { namedCurve: 'secp384r1' }).privateKey
  const pem = key.export({ type: 'sec1', format: 'pem' })
  const expected = keyFileInfo(pem)
  const der = key.export({ type: 'pkcs8', format: 'der' })
  for (const text of [pem, pem.trim().replaceAll('\n', '\\n'), der.toString('base64'),
    await privateKeyFileText(new File([der], 'private.der')), await privateKeyFileText(new File([pem], 'private.pem'))]) {
    const parsed = parseImportSources([{ text }])
    assert.equal(parsed.key.keyType, 'ECDSA')
    assert.deepEqual(await verifyKeyFile({ privateKey: parsed.privateKey }), expected)
    assert.ok(!JSON.stringify(parsed.key).includes('PRIVATE KEY'))
  }
  const pair = ssh.utils.generateKeyPairSync('ecdsa', { bits: 384 })
  const fromFile = await privateKeyFileText(new File([pair.private], 'id_ecdsa'))
  for (const text of [pair.private, fromFile]) {
    const result = parseImportSources([{ text }])
    assert.match((await verifyKeyFile({ privateKey: result.privateKey })).publicKey, /^ecdsa-sha2-nistp384 /)
  }
  assert.throws(() => parseImportSources([{ text: expected.publicKey }]), { message: 'publicNotLogin' })
  assert.equal(privateKeyInput(pem + pem), '')
})

const field = bytes => {
  const size = Buffer.alloc(4); size.writeUInt32BE(bytes.length)
  return Buffer.concat([size, bytes])
}
for (const version of [2, 3]) for (const locked of [false, true]) {
  test(`PuTTY ${version} P-384 ${locked ? 'encrypted' : 'plain'} private import and MAC validation`, async () => {
    const pair = generateKeyPairSync('ec', { namedCurve: 'secp384r1' }).privateKey
    const info = keyFileInfo(pair.export({ type: 'sec1', format: 'pem' }))
    const pub = Buffer.from(info.publicKey.split(' ')[1], 'base64')
    const scalar = Buffer.from(pair.export({ format: 'jwk' }).d, 'base64url')
    let plain = field(scalar[0] & 128 ? Buffer.concat([Buffer.alloc(1), scalar]) : scalar)
    const algorithm = 'ecdsa-sha2-nistp384', encryption = locked ? 'aes256-cbc' : 'none'
    const passphrase = locked ? 'test-only' : ''
    const lines = [`PuTTY-User-Key-File-${version}: ${algorithm}`, `Encryption: ${encryption}`, 'Comment: fixture', 'Public-Lines: 1', pub.toString('base64')]
    const hash = data => createHash('sha1').update(data).digest()
    let macKey = version === 2 ? hash('putty-private-key-file-mac-key' + passphrase) : Buffer.alloc(0)
    let payload = plain
    if (locked) {
      plain = Buffer.concat([plain, Buffer.alloc((16 - plain.length % 16) % 16)])
      const nonce = Buffer.alloc(16, 1)
      let key, iv
      if (version === 3) {
        lines.push('Key-Derivation: Argon2id', 'Argon2-Memory: 128', 'Argon2-Passes: 2', 'Argon2-Parallelism: 1', 'Argon2-Salt: ' + nonce.toString('hex'))
        const data = argon2Sync('argon2id', { message: passphrase, nonce, memory: 128, passes: 2, parallelism: 1, tagLength: 80 })
        key = data.subarray(0, 32); iv = data.subarray(32, 48); macKey = data.subarray(48)
      } else {
        key = Buffer.concat([hash('\0\0\0\0' + passphrase), hash('\0\0\0\x01' + passphrase)]).subarray(0, 32)
        iv = Buffer.alloc(16)
      }
      const cipher = createCipheriv('aes-256-cbc', key, iv); cipher.setAutoPadding(false)
      payload = Buffer.concat([cipher.update(plain), cipher.final()])
    }
    const auth = Buffer.concat([algorithm, encryption, 'fixture', pub, plain].map(v => field(Buffer.from(v))))
    const mac = createHmac(version === 2 ? 'sha1' : 'sha256', macKey).update(auth).digest('hex')
    lines.push('Private-Lines: 1', payload.toString('base64'), 'Private-MAC: ' + mac)
    const { privateKey, key } = parseImportSources([{ name: 'example.ppk', text: lines.join('\r\n') }])
    assert.equal(key.keyType, 'ECDSA')
    assert.deepEqual(await verifyKeyFile({ privateKey, passphrase }), info)
    await assert.rejects(verifyKeyFile({ privateKey: privateKey.replace('fixture', 'modified'), passphrase }), { code: 'badKey' })
  })
}
