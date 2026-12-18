import { Worker } from 'node:worker_threads'
import { SshError, credentials } from './validation.js'
import { keyFileInfo, keyFileKind, publicKeyInfo } from './key-kind.js'

// A hint for the vault/UI, not proof that the file or passphrase is valid.
// Decode only the public cipher and KDF fields, never the private payload.
export function isEncryptedKey(secret) {
  try { return keyFileKind(secret?.privateKey) === 'encrypted' } catch { return false }
}

let running = 0

// No queue of secrets. Even a cancelled job occupies its slot until the thread
// exits: terminating a worker need not interrupt a native KDF immediately.
export async function verifyKeyFile(secret, signal) {
  if (signal?.aborted) throw new SshError('cancelled')
  if (running >= 2) throw new SshError('busy')
  let input, worker
  try { input = credentials('key', secret) } catch { throw new SshError('badKey') }
  try {
    worker = new Worker(new URL('./key-worker.cjs', import.meta.url), {
      env: {}, execArgv: [], resourceLimits: { maxOldGenerationSizeMb: 64 },
      workerData: { secret: input, encrypted: isEncryptedKey(input) },
    })
  } catch { throw new SshError('busy') }
  ++running
  return new Promise((resolve, reject) => {
    let outcome = 'badKey', finished = false, info
    const abort = () => finish('cancelled', true)
    const timer = setTimeout(() => finish('busy', true), 15000)
    function finish(code, stop) {
      if (finished) return
      finished = true
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
      if (stop) worker.terminate().catch(() => {})
      if (code) reject(new SshError(code))
      else resolve(info)
    }
    worker.once('message', result => {
      if (result === 'keyEnterPhrase') outcome = 'keyEnterPhrase'
      else if (typeof result === 'string') {
        info = publicKeyInfo(result)
        // Some EC implementations derive the point from the scalar, ignoring
        // an inconsistent optional point in the PEM. Never display two keys.
        const hint = keyFileInfo(input.privateKey)
        if (info && (!hint.publicKey || hint.publicKey === info.publicKey)) outcome = undefined
      }
    })
    worker.once('error', () => finish('busy'))
    worker.once('exit', status => {
      --running
      if (status !== 0) finish('busy')
      else finish(outcome)
    })
    signal?.addEventListener('abort', abort, { once: true })
    if (signal?.aborted) abort()
  })
}
