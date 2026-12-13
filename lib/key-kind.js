// Shared by the browser and Host. The file itself determines whether a
// password is needed. This is a UI hint, never a substitute for decryption.
export function keyFileKind(text) {
  if (typeof text !== 'string' || text.length > 65536) return 'invalid'
  const pem = text.trim()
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
