import { createHash } from 'node:crypto'
import { EventEmitter, once } from 'node:events'
import { connect, createServer } from 'node:net'
import ssh2 from '../vendor/index.cjs'

// In-memory credentials only. Commands are recorded as strings and answered
// by this fixture; the PTY is a byte echo, not a shell or command interpreter.
export async function fixture(t, port = 0, algorithm = 'ed25519', acceptedIdentity, rsaHostSignatures) {
  const { utils, Server } = ssh2
  const hostKey = rsaHostSignatures ? utils.generateKeyPairSync('rsa', { bits: 2048 }) : utils.generateKeyPairSync('ed25519')
  const passphrase = 'test-only: 密钥 123!'
  const bits = algorithm === 'rsa' ? 2048 : algorithm === 'ecdsa' ? 256 : undefined
  const pair = acceptedIdentity ? null : utils.generateKeyPairSync(algorithm, { bits, passphrase, cipher: 'aes256-ctr', rounds: 2 })
  const secret = acceptedIdentity || { privateKey: pair.private, passphrase }
  const key = acceptedIdentity ? utils.parseKey(secret.privateKey, secret.passphrase) : utils.parseKey(pair.public)
  const password = 'test-only: $pa ss 中文'
  const pin = 'SHA256:' + createHash('sha256').update(utils.parseKey(hostKey.public).getPublicSSH()).digest('base64').slice(0, -1)
  const clients = new Set()
  const attempts = [], commands = [], errors = [], signatures = []
  // Test-only TCP destinations must be explicitly registered loopback services.
  const allowed = new Set(), targets = new Set(), echoes = new Set(), forwarded = []
  function allowForward(port, host = '127.0.0.1') {
    if (!['127.0.0.1', '::1'].includes(host) || !Number.isInteger(port) || port < 1 || port > 65535) throw Error('invalid fixture endpoint')
    const address = host + ':' + port
    allowed.add(address)
    return () => allowed.delete(address)
  }
  function track(socket) {
    targets.add(socket)
    socket.on('error', () => socket.destroy())
    socket.once('close', () => targets.delete(socket))
    return socket
  }
  async function echo(host = '127.0.0.1') {
    if (!['127.0.0.1', '::1'].includes(host)) throw Error('invalid fixture echo')
    const svc = createServer(socket => track(socket).pipe(socket))
    svc.listen(0, host)
    await once(svc, 'listening')
    echoes.add(svc)
    const port = svc.address().port
    allowForward(port, host)
    return port
  }
  function drop() {
    for (const client of clients) client._sock.destroy()
    for (const socket of targets) socket.destroy()
  }
  const pty = new EventEmitter()
  pty.requests = []
  pty.sessions = []
  pty.received = []
  pty.mode = 'accept'
  const hostSignatures = []
  const algorithms = rsaHostSignatures ? { serverHostKey: rsaHostSignatures } : undefined
  const server = new Server({ hostKeys: [hostKey.private], algorithms }, client => {
    clients.add(client)
    client.on('handshake', negotiated => hostSignatures.push(negotiated.serverHostKey))
    client.on('close', () => clients.delete(client))
    client.on('error', e => errors.push(e.message))
    client.on('tcpip', (accept, reject, data) => {
      forwarded.push(data)
      if (pty.emit('forwardRequest', data, accept, reject)) return
      // Preserve the SSH request. Only the fixture maps 0.0.0.0 to a registered
      // IPv4 loopback service, independent of the platform's connect semantics.
      const host = data.destIP === '0.0.0.0' ? '127.0.0.1' : data.destIP
      if (!allowed.has(host + ':' + data.destPort)) return reject()
      let channel
      const socket = track(connect({ host, port: data.destPort }))
      socket.once('connect', () => {
        if (client._sock.destroyed) return socket.destroy()
        channel = accept()
        if (!channel) return socket.destroy()
        channel.on('error', () => socket.destroy())
        channel.once('close', () => socket.destroy())
        channel.pipe(socket).pipe(channel)
      })
      socket.once('close', () => {
        if (client._sock.destroyed) return
        if (channel) channel.end()
        else reject()
      })
    })
    client.on('authentication', ctx => {
      attempts.push(ctx.method)
      if (ctx.method === 'publickey' && ctx.signature) signatures.push(ctx.hashAlgo)
      if (ctx.username === 'tester') {
        if (ctx.method === 'password' && ctx.password === password) return ctx.accept()
        if (ctx.method === 'publickey' && ctx.key.data.equals(key.getPublicSSH()) &&
          (!ctx.signature || key.verify(ctx.blob, ctx.signature, ctx.hashAlgo) === true)) return ctx.accept()
      }
      ctx.reject(['publickey', 'password'])
    })
    client.on('ready', () => client.on('session', accept => {
      const session = accept()
      let allocated = false
      session.on('env', (ok, reject) => { pty.requests.push('env'); reject?.() })
      session.on('pty', (ok, reject, size) => {
        pty.requests.push('pty')
        pty.emit('request', size)
        if (pty.mode === 'stall') return
        if (pty.mode === 'reject-pty') return reject()
        allocated = true
        ok()
      })
      session.on('window-change', (ok, reject, size) => pty.emit('resize', size))
      session.on('shell', (open, reject) => {
        pty.requests.push('shell')
        if (!allocated || pty.mode === 'reject-shell') return reject()
        const channel = open()
        pty.sessions.push(channel)
        channel.on('error', () => {})
        channel.on('data', chunk => {
          pty.received.push(chunk)
          channel.write(chunk)
        })
        channel.on('close', () => pty.emit('closed'))
        channel.write('\x1b[32m测试\x1b[0m $ ')
      })
      session.on('exec', (open, reject, { command }) => {
        commands.push(command)
        pty.emit('exec', command)
        if (command === 'deny') return reject()
        const stream = open()
        stream.on('error', () => {})
        if (pty.emit('execStream', command, stream)) return
        if (command === 'wait') return
        if (command === 'long') stream.write(Buffer.alloc(150000, 65))
        else {
          stream.write('\x1b[31m回显：\x1b[0m' + command)
          stream.stderr.write('stderr 示例')
        }
        if (command !== 'unknown') stream.exit(command === 'fail' ? 7 : 0)
        stream.end()
      })
    }))
  })
  server.listen(port, '127.0.0.1')
  await once(server, 'listening')
  let closed = false
  async function close() {
    if (closed) return
    closed = true
    drop()
    await Promise.all([server, ...echoes].map(srv => new Promise(resolve => srv.close(resolve))))
  }
  t.after(close)
  const profile = { name: '本机测试', host: '127.0.0.1', port: server.address().port, username: 'tester', auth: 'password' }
  return { profile, password, secret, pin, attempts, commands, errors, signatures, hostSignatures,
    pty, close, drop, echo, allowForward, forwarded }
}
