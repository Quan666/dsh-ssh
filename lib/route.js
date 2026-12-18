import { check, codeOf, SshError } from './validation.js'
import { BACKUP_MAX_BYTES } from './vault.js'
import { RPC_PATH as path } from './protocol.js'

// `required` lets the installed Connection verifier authenticate the request.
// Restrict even an authenticated peer to an answering owner on local loopback.
// Desktop's dsh-app://app bridge removes Origin. A browser must supply an exact
// same-origin request. Neither the custom header nor Host is an authenticator.
function admitted(req, peer, origin) {
  const h = req.headers
  const url = new URL(origin)
  if (req.method !== 'POST' || req.url !== path || peer?.principal?.kind !== 'owner' ||
      peer.interactions !== 'answer' || peer.signal.aborted || !['127.0.0.1', '[::1]'].includes(url.hostname) ||
      !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket?.remoteAddress) ||
      h.host !== url.host || h['content-type'] !== 'application/json' || h['x-local-ssh'] !== '1') return false
  if (h.origin !== undefined) return h.origin === url.origin && h['sec-fetch-site'] === 'same-origin'
  // Only a request carrying exclusively the Desktop credential can take the
  // origin-less path. Verification itself has already happened in DSH.
  return /^dsh-desktop-session=[A-Za-z0-9_-]{43}$/.test(h.cookie ?? '')
}

async function readRequest(req) {
  const importing = req.headers['x-local-ssh-import'] === '1'
  const maximum = importing ? BACKUP_MAX_BYTES + 16384 : 112 * 1024
  check(!(Number(req.headers['content-length']) > maximum), 'tooLarge')
  const chunks = []
  let total = 0
  for await (const part of req.iterator({ destroyOnReturn: false })) {
    total += part.length
    check(total <= maximum, 'tooLarge')
    chunks.push(part)
  }
  let body
  const serialized = Buffer.concat(chunks)
  try { body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(serialized)) }
  catch { throw new SshError('invalid') }
  finally { serialized.fill(0); for (const part of chunks) part.fill(0) }
  check(typeof body?.session === 'string' && /^[\w.:-]{1,160}$/.test(body.session))
  check((body.action === 'import' || body.action === 'importProfiles') === importing)
  check((body.action === 'revealPassword') === (req.headers['x-local-ssh-reveal'] === '1'))
  check((body.action === 'viewPublicKey' || body.action === 'previewPublicKey') === (req.headers['x-local-ssh-public-key'] === '1'))
  return body
}

export function route(service, webServer) {
  return { kind: 'exact', path, auth: 'required',
    async handler(req, res, peer) {
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      const controller = new AbortController()
      const abort = () => controller.abort()
      res.once('close', abort)
      const reply = msg => {
        if (res.destroyed || res.writableEnded) return
        res.end(JSON.stringify(msg))
      }
      try {
        if (!admitted(req, peer, webServer.getOrigin())) {
          res.statusCode = 403
          return reply({ error: 'forbidden' })
        }
        const body = await readRequest(req)
        const scope = { session: body.session, peer: peer.id, life: peer.signal }
        const signal = AbortSignal.any([controller.signal, peer.signal])
        const result = await service.dispatch(scope, body, signal)
        reply({ value: result })
      } catch (error) {
        if (!req.readableEnded && !res.headersSent) res.setHeader('Connection', 'close')
        const index = error instanceof SshError ? error.importIndex : undefined
        reply({ error: codeOf(error), ...(Number.isInteger(index) && index >= 0 && index < 200 && { importIndex: index }) })
      } finally {
        res.off('close', abort)
      }
    },
  }
}
