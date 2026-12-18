import test from 'node:test'
import assert from 'node:assert/strict'
import ssh2 from '../vendor/index.cjs'
import { Link } from '../lib/link.js'
import { fixture } from './fixture.js'

for (const bits of [384, 521]) {
  for (const encrypted of [false, true]) {
    test(`${encrypted ? 'encrypted' : 'plain'} OpenSSH ECDSA P-${bits} signs a loopback login`, { timeout: 15000 }, async t => {
      const passphrase = 'test-only: ECDSA 私钥'
      const pair = ssh2.utils.generateKeyPairSync('ecdsa', {
        bits, ...(encrypted && { cipher: 'aes256-ctr', rounds: 2, passphrase }),
      })
      assert.equal(ssh2.utils.parseKey(pair.public).type, `ecdsa-sha2-nistp${bits}`)
      const secret = { privateKey: pair.private, ...(encrypted && { passphrase }) }
      const f = await fixture(t, 0, 'ecdsa', secret)
      const link = new Link(() => {})
      try {
        assert.equal(await link.open(f.profile, f.pin, secret, t.signal), true)
        assert.equal(link.keyType, 'ECDSA')
        // The fixture checks the signed SSH challenge before accepting login.
        assert.equal(f.signatures.length, 1)
        assert.ok(f.attempts.every(method => method === 'publickey'))
        const result = await link.run({ command: 'check-key', timeoutSec: 3 }, t.signal)
        assert.equal(result.exitCode, 0)
        assert.equal(result.stdout, '回显：check-key')
      } finally { await link.close() }
    })
  }
}
