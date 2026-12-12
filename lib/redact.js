import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

// Retaining a server password in its SSH authentication object is unnecessary.
// For best-effort literal echo masking (also for one-off credentials), seal a
// small in-memory copy and expose only a scrubber. No key file is retained.
// This is not a trust boundary against code running in the Host itself.
export function redactor(secret) {
  const key = randomBytes(32), iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const clear = Buffer.from(secret.password || secret.passphrase || '')
  const sealed = Buffer.concat([cipher.update(clear), cipher.final()])
  clear.fill(0)
  const tag = cipher.getAuthTag()
  return {
    scrub(text) {
      let result = text.replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g, '[redacted]')
      if (!sealed.length) return result
      const dec = createDecipheriv('aes-256-gcm', key, iv)
      dec.setAuthTag(tag)
      const value = dec.update(sealed)
      try {
        dec.final()
        result = result.replaceAll(value.toString('utf8'), '[redacted]')
      } finally { value.fill(0) }
      return result
    },
    dispose() { key.fill(0); sealed.fill(0) },
  }
}
