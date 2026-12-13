import assert from 'node:assert/strict'
import { createHash, generateKeyPairSync, sign } from 'node:crypto'
import { once } from 'node:events'
import net from 'node:net'
import test from 'node:test'
import tls from 'node:tls'
import { normalizeProxy, resolveProxy } from '../lib/proxy.js'
import { parseProxyAddress } from '../ui/tree.js'
import transport from '../lib/proxy-socket.cjs'
import ssh2 from '../vendor/index.cjs'
import { fixture } from './fixture.js'

// All operating-system reads are replaced by synthetic data. All sockets bind
// or connect only to ephemeral local listeners. No system proxy is queried.
const { proxySocket } = transport
const system = { type: 'system' }, direct = { type: 'direct' }
const target = { host: 'project.synthetic.invalid', port: 2201 }
const banner = 'SSH-2.0-fixture\r\n'
const limits = { timeout: 8000 }
const auth = { username: 'fixture-user', password: 'test-only,口令' }
function code(name) {
  return e => {
    assert.equal(e.code, name)
    assert.equal(e.message, name)
    assert.equal(e.cause, undefined)
    assert.doesNotMatch(JSON.stringify(e), /test-only|fixture-user|synthetic|口令/)
    return true
  }
}
function route(platform, env, fake = {}, dest = target, signal) {
  const read = async key => {
    if (typeof fake === 'function') return fake(key)
    if (!Object.hasOwn(fake, key)) throw Error('could not read test-only')
    return fake[key]
  }
  return resolveProxy(system, dest, signal, { platform, env, read })
}
function windows(values = {}) {
  const base = { ProxyEnable: '0x1', ProxyServer: 'proxy.example:8888', ProxyOverride: '<local>;*.intranet;10.*',
    AutoConfigURL: '', AutoDetect: '', ...values }
  return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v &&
    `HKEY_CURRENT_USER\\placeholder\r\n    ${k}    REG_${['AutoDetect', 'ProxyEnable'].includes(k) ? 'DWORD' : 'SZ'}    ${v}\r\n`]))
}
const mac = { scutil: [
  '<dictionary> {', ' ExceptionsList : <array> {', '  0 : *.lan', '  1 : 10.4.0.0/16', ' }',
  ' ExcludeSimpleHostnames : 1', ' HTTPEnable : 1', ' HTTPPort : 7890', ' HTTPProxy : 127.0.0.1',
  ' SOCKSEnable : 1', ' SOCKSPort : 1080', ' SOCKSProxy : ::1', '}',
].join('\n') }
const linux = { ':mode': "'manual'", ':use-same-proxy': 'false', ':ignore-hosts': "['*.internal', '::1', '192.168.0.0/16']",
  'socks:host': "'sock.server'", 'socks:port': '1080', 'https:host': "''", 'http:host': "'gateway.invalid'",
  'http:port': '3128', 'http:use-authentication': 'false' }

test('manual settings: strict addresses, no injected socket/header options, no invalid or partial credentials', async () => {
  const config = { type: 'http', host: 'GaTeWay.invalid', port: 8080 }
  assert.deepEqual(normalizeProxy(), direct)
  assert.deepEqual(normalizeProxy(system), system)
  assert.deepEqual(normalizeProxy(config), { ...config, host: 'gateway.invalid' })
  assert.deepEqual(normalizeProxy({ ...config, type: 'socks5', host: '[2001:0db8::1]' }), { type: 'socks5', host: '2001:db8::1', port: 8080 })
  assert.deepEqual(await resolveProxy(direct, target), direct)
  assert.equal((await resolveProxy({ ...config, ...auth }, target)).password, auth.password)
  for (const input of [null, {}, [], { type: 'direct', host: 'x' }, { type: 'system', ...auth },
    { ...config, type: 'socks4', ...auth }, { ...config, host: 'proxy.example\r\nFoo: deny' }, { ...config, host: 'x\n' },
    { ...config, host: 'user:pass@proxy' }, { ...config, host: '-option' }, { ...config, port: 0 },
    { ...config, host: 'http://foo' }, { ...config, port: '8090' }, { ...config, port: 65536 },
    { ...config, rejectUnauthorized: false }, { ...config, ...auth, username: 'a:b' },
    { ...config, ...auth, username: '' }, { ...config, ...auth, password: 'x\x00y' },
    { ...config, ...auth, password: '汉'.repeat(86) }, { ...config, password: 'test-only' }]) {
    assert.throws(() => normalizeProxy(input), code('badProxy'))
  }
  await assert.rejects(proxySocket(config, { host: 'example.org\r\nInjected: x', port: 22 }), code('badProxy'))
  await assert.rejects(proxySocket(direct, target), code('badProxy'))
})

test('environment proxy precedence, proxy auth decoding, no direct fallback for invalid or unsupported schemes', async () => {
  const env = { ALL_PROXY: 'socks5h://fixture-user:p%40ss@proxy.example:8090', HTTP_PROXY: 'h1:80', HTTPS_PROXY: 'h2:8080' }
  assert.deepEqual(await route('linux', env), { type: 'socks5', host: 'proxy.example', port: 8090, username: 'fixture-user', password: 'p@ss' })
  assert.deepEqual(await route('win32', { ...env, all_proxy: 'https://[::1]' }), { type: 'https', host: '::1', port: 443 })
  assert.deepEqual(await route('darwin', { ...env, ALL_PROXY: ' ' }), { type: 'http', host: 'h2', port: 8080 })
  assert.deepEqual(await route('linux', { http_proxy: 'http://gateway:1081/' }), { type: 'http', host: 'gateway', port: 1081 })
  for (const value of ['file:///bad', 'ftp://test-only', 'socks4://bad', 'https://proxy:444/x',
    'http://user:bad%00pass@proxy', 'http://user:bad%fg@proxy', 'https://x:0', 'http://x:80?header=test-only']) {
    await assert.rejects(route('win32', { ALL_PROXY: value }, windows()), code('systemProxyUnsupported'))
  }
})

test('NO_PROXY host, suffix, port, wildcards, CIDR and IPv6 bypass only matching destinations in system mode', async () => {
  const env = { ALL_PROXY: 'socks5://proxy.invalid:9999' }
  const check = async (host, rule) => (await route('linux', { ...env, NO_PROXY: rule }, {}, { ...target, host })).type
  for (const [host, rule] of [['foo.example', '*.example:2201'], ['example', '.example'], ['foo.example.', 'a, EXAMPLE'],
    ['any', '*'], ['127.1.2.3', '127.0.0.0/8'], ['::1', '[::1]:2201'], ['[::1]', '::1'], ['2001:db8::1', '2001:db8::/32']]) {
    assert.equal(await check(host, rule), 'direct')
  }
  for (const [host, rule] of [['fooexample', 'example'], ['10.2.3.4', '10.3.0.0/16'], ['2001:db7::1', '2001:db8::/32'],
    ['foo.example', 'example:22'], ['foo.example', 'foo.internal'], ['::1', '[::1]:22'], ['10.2.3.4', '2.3.4']]) {
    assert.equal(await check(host, rule), 'socks5')
  }
})

test('Windows WinINET synthetic registry: common and per-protocol settings, wildcards and refusal of automatic settings', async () => {
  assert.deepEqual(await route('win32', {}, windows()), { type: 'http', host: 'proxy.example', port: 8888 })
  assert.deepEqual(await route('win32', {}, windows({ ProxyServer: 'http=web:1080;https=web:443;socks=[::1]:1081' })),
    { type: 'socks5', host: '::1', port: 1081 })
  assert.deepEqual(await route('win32', {}, windows({ ProxyServer: 'http=proxy.invalid:3128;https=secure.invalid:1080' })),
    { type: 'http', host: 'secure.invalid', port: 1080 })
  for (const host of ['local', '10.1.2.3', 'home.intranet']) {
    assert.deepEqual(await route('win32', {}, windows(), { host, port: 22 }), direct)
  }
  await assert.rejects(route('win32', {}, windows({ AutoDetect: '0x1' })), code('systemProxyUnsupported'))
  await assert.rejects(route('win32', {}, windows({ AutoConfigURL: 'https://test-only/pac' })), code('systemProxyUnsupported'))
  await assert.rejects(route('win32', {}, windows({ ProxyEnable: '0x0' })), code('systemProxyMissing'))
})

test('macOS scutil synthetic output: SOCKS preference, HTTP, bypass, PAC/WPAD and unsupported authentication', async () => {
  assert.deepEqual(await route('darwin', {}, mac), { type: 'socks5', host: '::1', port: 1080 })
  assert.deepEqual(await route('darwin', {}, { scutil: mac.scutil.replace('SOCKSEnable : 1', 'SOCKSEnable : 0') }),
    { type: 'http', host: '127.0.0.1', port: 7890 })
  for (const host of ['local', '10.4.0.2', 'home.lan']) assert.deepEqual(await route('darwin', {}, mac, { host, port: 22 }), direct)
  for (const extra of ['ProxyAutoConfigEnable : 1', 'ProxyAutoDiscoveryEnable : 1', 'SOCKSUser : test-only']) {
    await assert.rejects(route('darwin', {}, { scutil: mac.scutil + '\n' + extra }), code('systemProxyUnsupported'))
  }
})

test('macOS per-interface settings cannot override the global proxy or grant a bypass', async () => {
  const scoped = ['__SCOPED__ : <dictionary> {', 'en0 : <dictionary> {', 'ExceptionsList : <array> {',
    '0 : *', '}', 'SOCKSProxy : other.invalid', 'SOCKSPort : 3128', 'SOCKSEnable : 1', '}', '}'].join('\n')
  const original = mac.scutil.slice(0, -1) + scoped + '\n}'
  assert.deepEqual(await route('darwin', {}, { scutil: original }), { type: 'socks5', host: '::1', port: 1080 })
  await assert.rejects(route('darwin', {}, { scutil: '<dictionary> {\n' + scoped + '\n}' }), code('systemProxyMissing'))
  await assert.rejects(route('darwin', {}, { scutil: original.slice(0, -1) }), code('systemProxyUnsupported'))
})

test('Linux synthetic GNOME manual settings, same-proxy, exceptions, missing settings and operation cancellation', async () => {
  assert.deepEqual(await route('linux', {}, linux), { type: 'socks5', host: 'sock.server', port: 1080 })
  assert.deepEqual(await route('linux', {}, { ...linux, ':use-same-proxy': 'true' }), { type: 'http', host: 'gateway.invalid', port: 3128 })
  assert.deepEqual(await route('linux', {}, { ...linux, 'socks:host': "''", ':ignore-hosts': '@as []' }),
    { type: 'http', host: 'gateway.invalid', port: 3128 })
  assert.deepEqual(await route('linux', {}, linux, { host: 'host.internal', port: 22 }), direct)
  await assert.rejects(route('linux', {}, { ...linux, ':mode': "'auto'" }), code('systemProxyUnsupported'))
  await assert.rejects(route('linux', {}, { ...linux, ':use-same-proxy': 'true', 'http:use-authentication': 'true' }), code('systemProxyUnsupported'))
  await assert.rejects(route('linux', {}, { ...linux, ':mode': "'none'" }), code('systemProxyMissing'))
  for (const platform of ['linux', 'win32', 'darwin', 'unknown']) await assert.rejects(route(platform, {}), code('systemProxyMissing'))
  const c = new AbortController()
  await assert.rejects(route('linux', {}, () => { c.abort(); throw Error('test-only') }, target, c.signal), code('cancelled'))
  await assert.rejects(resolveProxy(direct, target, c.signal), code('cancelled'))
})

const localhost = '127.0.0.1'
async function listener(t, handler, keys) {
  const sockets = new Set()
  const server = keys ? tls.createServer(keys, handler) : net.createServer(handler)
  server.on('connection', socket => {
    socket.on('error', () => {})
    sockets.add(socket)
    socket.on('close', () => sockets.delete(socket))
  })
  server.listen(0, localhost)
  await once(server, 'listening')
  t.after(async () => {
    for (const s of sockets) s.destroy()
    await new Promise(resolve => server.close(resolve))
  })
  return { host: localhost, port: server.address().port }
}

async function readBanner(socket) {
  try {
    const read = once(socket, 'data', { signal: AbortSignal.timeout(2000) })
    socket.resume()
    const [data] = await read
    assert.equal(data.toString(), banner)
  } finally { socket.destroy() }
}

test('single proxy address round trips all four schemes without credentials or implicit downgrades', () => {
  for (const type of ['http', 'https', 'socks4', 'socks5']) {
    const result = parseProxyAddress(`${type}://127.0.0.1:7890`)
    assert.deepEqual(normalizeProxy(result), { type, host: localhost, port: 7890 })
  }
  assert.deepEqual(parseProxyAddress('HTTPS://[::1]:443/'), { type: 'https', host: '::1', port: 443 })
  for (const text of ['http://a:0', 'https://b:65536', 'socks5://a:b@host:99', 'ftp://host:10', 'http://host:80/path']) {
    assert.equal(parseProxyAddress(text), null)
  }
})

test('SOCKS4 and SOCKS4a preserve the SSH banner and delegate hostname resolution', limits, async t => {
  for (const host of [localhost, target.host]) {
    let request
    const proxy = await listener(t, stream => stream.once('data', bytes => {
      request = bytes
      stream.write(Buffer.from([0, 90]))
      setImmediate(() => stream.write(Buffer.concat([Buffer.alloc(6), Buffer.from(banner)])))
    }))
    await readBanner(await proxySocket({ type: 'socks4', ...proxy }, { host, port: 22 }))
    const dest = host === localhost ? [127, 0, 0, 1, 0] : [0, 0, 0, 1, 0, ...Buffer.from(host), 0]
    assert.deepEqual([...request], [4, 1, 0, 22, ...dest])
  }
})

test('HTTP CONNECT: preserve fragmented headers and coalesced SSH banner; send only proxy credentials and target', limits, async t => {
  let seen
  const endpoint = await listener(t, stream => stream.once('data', request => {
    seen = request.toString('ascii')
    stream.write('HTTP/1.1 200 OK\r\nVia: test\r\n\r')
    setImmediate(() => stream.write('\n' + banner))
  }))
  await readBanner(await proxySocket({ type: 'http', ...endpoint, ...auth }, { ...target, username: 'ssh-user', password: 'ssh-test-only' }))
  const host = `${target.host}:${target.port}`
  assert.equal(seen, `CONNECT ${host} HTTP/1.1\r\nHost: ${host}\r\nProxy-Authorization: Basic ${Buffer.from(`${auth.username}:${auth.password}`).toString('base64')}\r\n\r\n`)
  assert.doesNotMatch(seen, /ssh-test-only|ssh-user/)
})

test('HTTP CONNECT: refuse malformed, oversized, redirected and unauthorized replies; never retry direct', limits, async t => {
  let unexpected = 0
  const ssh = await listener(t, s => { ++unexpected; s.destroy() })
  for (const [response, failure] of [
    ['HTTP/1.1 407 test-only\r\n\r\n', 'proxyAuth'], ['HTTP/1.1 302 OK\r\nLocation: http://test-only/\r\n\r\n', 'proxyConnect'],
    ['HTTP/1.1 200 OK\r\nBad header\r\n\r\n', 'proxyConnect'], ['HTTP/1.1 200x\r\n\r\n', 'proxyConnect'],
    ['HTTP/1.1 200 OK\r\nX: ' + 'a'.repeat(17000) + '\r\n\r\n', 'proxyConnect'], ['partial', 'proxyConnect'],
  ]) {
    const endpoint = await listener(t, s => s.once('data', () => s.end(response)))
    await assert.rejects(proxySocket({ ...endpoint, type: 'http', ...auth }, ssh), code(failure))
  }
  assert.equal(unexpected, 0)
})

test('SOCKS5: authenticated CONNECT with remote DNS, UTF-8 user/password frames and fragmented response', limits, async t => {
  const seen = []
  const endpoint = await listener(t, stream => stream.on('data', bytes => {
    seen.push(bytes)
    if (seen.length === 1) { stream.write(Buffer.from([5])); setImmediate(() => stream.write(Buffer.from([2]))) }
    if (seen.length === 2) stream.write(Buffer.from([1, 0]))
    if (seen.length === 3) {
      stream.write(Buffer.from([5, 0, 0, 3, 3, 97]))
      setImmediate(() => stream.write(Buffer.concat([Buffer.from([98, 99, 0, 22]), Buffer.from(banner)])))
    }
  }))
  await readBanner(await proxySocket({ type: 'socks5', ...endpoint, ...auth }, target))
  assert.deepEqual(seen.map(b => [...b]), [[5, 1, 2], [1, auth.username.length, ...Buffer.from(auth.username),
    Buffer.byteLength(auth.password), ...Buffer.from(auth.password)], [5, 1, 0, 3, target.host.length,
    ...Buffer.from(target.host), target.port >> 8, target.port & 255]])
})

test('SOCKS5: numeric addresses use correct byte order for IPv4 and IPv6, with no authentication', limits, async t => {
  for (const [host, address] of [['192.0.2.33', [1, 192, 0, 2, 33]], ['2001:db8::1', [4, 32, 1, 13, 184, ...Array(11).fill(0), 1]],
    ['::ffff:192.0.2.4', [4, ...Array(10).fill(0), 255, 255, 192, 0, 2, 4]]]) {
    const seen = []
    const endpoint = await listener(t, s => s.on('data', bytes => {
      seen.push([...bytes])
      if (seen.length === 1) s.write(Buffer.from([5, 0]))
      else s.write(Buffer.concat([Buffer.from([5, 0, 0, 4, ...Array(16).fill(0), 0, 22]), Buffer.from(banner)]))
    }))
    await readBanner(await proxySocket({ ...endpoint, type: 'socks5' }, { host, port: 22 }))
    assert.deepEqual(seen, [[5, 1, 0], [5, 1, 0, ...address, 0, 22]])
  }
})

test('SOCKS5: refuse unsupported method, credentials downgrade, invalid auth and malformed address frames', limits, async t => {
  for (const [login, replies, failure] of [
    [{}, [[5, 2]], 'proxyAuth'], [auth, [[5, 0]], 'proxyAuth'], [auth, [[5, 2], [1, 1]], 'proxyAuth'],
    [{}, [[4, 0]], 'proxyConnect'], [{}, [[5, 0], [5, 0, 0, 9]], 'proxyConnect'],
    [{}, [[5, 0], [5, 0, 0, 3, 0]], 'proxyConnect'], [{}, [[5, 0], [5, 5, 0, 1]], 'proxyConnect'],
  ]) {
    let count = 0
    const endpoint = await listener(t, s => s.on('data', () => {
      const reply = replies[count++]
      if (reply) s.write(Buffer.from(reply))
      else s.destroy()
    }))
    await assert.rejects(proxySocket({ type: 'socks5', ...endpoint, ...login }, target), code(failure))
    assert.equal(count, replies.length)
  }
})

test('real SSH key exchange, host verification, password authentication and exec through a loopback HTTP tunnel', limits, async t => {
  const f = await fixture(t)
  let request = ''
  const endpoint = await listener(t, stream => stream.once('data', bytes => {
    request = bytes.toString()
    const upstream = net.connect({ host: localhost, port: f.profile.port })
    upstream.on('error', () => stream.destroy())
    stream.on('close', () => upstream.destroy())
    upstream.once('data', banner => {
      stream.write(Buffer.concat([Buffer.from('HTTP/1.0 200 established\r\n\r\n'), banner]))
      upstream.pipe(stream).pipe(upstream)
    })
  }))
  const config = { ...f.profile, host: '2001:db8::2' }
  const sock = await proxySocket({ type: 'http', ...endpoint }, config)
  const client = new ssh2.Client()
  t.after(() => sock.destroy())
  const ready = once(client, 'ready')
  client.connect({ ...config, sock, password: f.password, readyTimeout: 2000,
    hostVerifier: bytes => 'SHA256:' + createHash('sha256').update(bytes).digest('base64').slice(0, -1) === f.pin })
  await ready
  const channel = await new Promise((resolve, reject) => client.exec('proxy-check', (error, stream) => error ? reject(error) : resolve(stream)))
  channel.resume(); channel.stderr.resume(); channel.end()
  assert.equal((await once(channel, 'close'))[0], 0)
  assert.equal(request, `CONNECT [2001:db8::2]:${f.profile.port} HTTP/1.1\r\nHost: [2001:db8::2]:${f.profile.port}\r\n\r\n`)
  assert.deepEqual(f.commands, ['proxy-check'])
  client.destroy()
})

// A minimal test-only self-signed 127.0.0.1 certificate constructed from a new
// in-memory key. No preloaded test keys, OS trust changes or openssl subprocess.
function identity() {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const der = (tag, ...parts) => {
    const bytes = Buffer.concat(parts), n = bytes.length
    const len = n < 128 ? [n] : n < 256 ? [129, n] : [130, n >> 8, n & 255]
    return Buffer.concat([Buffer.from([tag, ...len]), bytes])
  }
  const seq = (...parts) => der(48, ...parts)
  const sigAlg = Buffer.from('300D06092A864886F70D01010B0500', 'hex')
  const name = seq(der(49, seq(Buffer.from('0603550403', 'hex'), der(12, Buffer.from('fixture')))))
  const validity = seq(der(23, Buffer.from('240101000000Z')), der(23, Buffer.from('490101000000Z')))
  const san = seq(Buffer.from('0603551D11', 'hex'), der(4, seq(der(135, Buffer.from([127, 0, 0, 1])))))
  const tbs = seq(Buffer.from('A003020102020101', 'hex'), sigAlg, name, validity, name,
    publicKey.export({ type: 'spki', format: 'der' }), der(163, seq(san)))
  const cert = seq(tbs, sigAlg, der(3, Buffer.from([0]), sign('sha256', tbs, privateKey)))
  return { key: privateKey.export({ type: 'pkcs1', format: 'pem' }),
    cert: `-----BEGIN CERTIFICATE-----\n${cert.toString('base64').match(/.{1,64}/g).join('\n')}\n-----END CERTIFICATE-----\n` }
}

test('HTTPS CONNECT authenticates TLS first and never sends credentials to an untrusted certificate', limits, async t => {
  const keys = identity()
  let seen = ''
  const endpoint = await listener(t, stream => stream.once('data', request => {
    seen = request.toString()
    stream.write('HTTP/1.1 200 OK\r\n\r\n' + banner)
  }), keys)
  const config = { ...endpoint, type: 'https', ...auth }
  await assert.rejects(proxySocket(config, target), code('proxyTls'))
  assert.equal(seen, '')
  // Trust this ephemeral identity only inside this single Node test thread;
  // restore the previous TLS trust configuration even on a test failure.
  const before = tls.getCACertificates('default')
  try {
    tls.setDefaultCACertificates([keys.cert])
    await readBanner(await proxySocket(config, target))
    assert.match(seen, /^CONNECT project\.synthetic\.invalid:2201 HTTP\/1\.1\r\n/)
    assert.match(seen, /Proxy-Authorization: Basic /)
  } finally { tls.setDefaultCACertificates(before) }
})

test('a nonresponsive CONNECT is bounded and closes the transport', { timeout: 14500 }, async t => {
  const closed = Promise.withResolvers()
  const endpoint = await listener(t, s => { s.resume(); s.once('close', closed.resolve) })
  const start = performance.now()
  await assert.rejects(proxySocket({ ...endpoint, type: 'http' }, target), code('timedOut'))
  assert.ok(performance.now() - start >= 9900)
  await closed.promise
})
