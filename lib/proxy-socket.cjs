'use strict'

// This worker module sees a *resolved* route, never the Host environment or
// operating-system settings. No authentication data is taken from the SSH target.
const net = require('node:net')
const tls = require('node:tls')

function error(code) { return Object.assign(new Error(code), { code }) }
function valid(ok) { if (!ok) throw error('badProxy') }
function endpoint({ host, port }) {
  valid(typeof host === 'string' && host.length <= 253 && !host.includes('%'))
  if (host.startsWith('[') && host.endsWith(']')) {
    host = host.slice(1, -1)
    valid(net.isIPv6(host))
  }
  if (net.isIPv6(host)) host = new URL(`http://[${host}]`).hostname.slice(1, -1)
  else if (!net.isIPv4(host)) {
    valid(!/^[0-9.]+$/.test(host) && host.replace(/\.$/, '').split('.').every(label =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)))
  }
  valid(Number.isInteger(port) && port >= 1 && port <= 65535)
  return { host: host.toLowerCase(), port }
}

// Shared with the host-side validator. Permit only the destination, not URL,
// DNS, certificate, local binding, arbitrary header or socket options.
function manualProxy(input) {
  try {
    const { type, username, password } = input
    valid(['http', 'https', 'socks4', 'socks5'].includes(type))
    valid(Object.keys(input).every(k => ['type', 'host', 'port', 'username', 'password'].includes(k)))
    const proxy = { type, ...endpoint(input) }
    if (username !== undefined || password !== undefined) {
      valid(type !== 'socks4')
      for (const value of [username, password]) {
        valid(typeof value === 'string' && value.length && value.isWellFormed() &&
          !/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(value) && Buffer.byteLength(value) <= 255)
      }
      valid(type === 'socks5' || !username.includes(':'))
      Object.assign(proxy, { username, password })
    }
    return proxy
  } catch { throw error('badProxy') }
}

function connectRequest(proxy, { host, port }) {
  const address = `${net.isIPv6(host) ? `[${host}]` : host}:${port}`
  let header = `CONNECT ${address} HTTP/1.1\r\nHost: ${address}\r\n`
  if (proxy.username !== undefined) {
    const basic = Buffer.from(`${proxy.username}:${proxy.password}`)
    header += `Proxy-Authorization: Basic ${basic.toString('base64')}\r\n`
    basic.fill(0)
  }
  return header + '\r\n'
}

function socksRequest({ host, port }) {
  const bytes = [5, 1, 0]
  if (net.isIPv4(host)) bytes.push(1, ...host.split('.').map(Number))
  else if (net.isIPv6(host)) {
    // endpoint() has already canonicalized any embedded IPv4 tail.
    const [head, tail] = host.split('::')
    const left = head ? head.split(':') : [], right = tail ? tail.split(':') : []
    bytes.push(4)
    for (const word of [...left, ...Array(8 - left.length - right.length).fill('0'), ...right]) {
      const value = parseInt(word, 16)
      bytes.push(value >> 8, value & 255)
    }
  } else {
    // Pass the hostname to the proxy as-is. No local DNS query for the target.
    bytes.push(3, host.length, ...Buffer.from(host, 'ascii'))
  }
  bytes.push(port >> 8, port & 255)
  return Buffer.from(bytes)
}

function socksLogin({ username, password }) {
  const login = Buffer.from(username), secret = Buffer.from(password)
  const packet = Buffer.concat([Buffer.from([1, login.length]), login, Buffer.from([secret.length]), secret])
  login.fill(0); secret.fill(0)
  return packet
}

// This promise completes only after the proxy explicitly accepts CONNECT.
// The returned socket is paused and contains every first SSH byte, even if the
// proxy coalesces its reply and SSH's identification string in one TCP packet.
async function proxySocket(config, destination) {
  const proxy = manualProxy(config)
  let target
  try { target = endpoint(destination) } catch { throw error('badProxy') }
  const socks4 = proxy.type === 'socks4'
  if (socks4) valid(!net.isIPv6(target.host) && !/^0\.0\.0\./.test(target.host))
  return new Promise((resolve, reject) => {
    let socket, done = false, connected = false, buffer = Buffer.alloc(0)
    const socks = proxy.type === 'socks5', secure = proxy.type === 'https'
    const method = proxy.username === undefined ? 0 : 2
    let stage = socks4 ? 'socks4' : socks ? 'method' : 'http'
    const timer = setTimeout(() => finish('timedOut'), 10000)
    function finish(code, offset = 0) {
      if (done) return
      done = true
      clearTimeout(timer)
      if (socket) {
        socket.pause()
        socket.off('data', data).off('end', ended).off('close', ended)
        socket.off('connect', start).off('secureConnect', start)
        socket.off('error', failed)
        // A socket can emit an error during destroy or before the caller has
        // attached ssh2's listeners. Do not forward raw TLS/proxy diagnostics.
        const guard = () => {}
        socket.once('error', guard)
        if (!code) setImmediate(() => socket.removeListener('error', guard))
      }
      if (code) {
        socket?.destroy()
        reject(error(code))
      } else {
        if (buffer.length > offset) socket.unshift(buffer.subarray(offset))
        resolve(socket)
      }
      buffer = null
    }
    function failed(err) {
      if (err.code === 'ETIMEDOUT') finish('timedOut')
      else if (secure && !connected && !['ECONNREFUSED', 'ENOTFOUND', 'ENETUNREACH', 'EHOSTUNREACH', 'EAI_AGAIN'].includes(err.code)) finish('proxyTls')
      else finish('proxyConnect')
    }
    function ended() { finish('proxyConnect') }
    function start() {
      if (secure && !socket.authorized) return finish('proxyTls')
      connected = true
      if (socks4) {
        // SOCKS4a delegates DNS to the proxy; never forward SSH credentials.
        const dest = net.isIPv4(target.host) ? [...target.host.split('.').map(Number), 0] : [0, 0, 0, 1, 0, ...Buffer.from(target.host, 'ascii'), 0]
        return socket.write(Buffer.from([4, 1, target.port >> 8, target.port & 255, ...dest]))
      }
      socket.write(socks ? Buffer.from([5, 1, method]) : connectRequest(proxy, target))
    }
    function data(chunk) {
      if (done) return
      if (!connected) return finish('proxyConnect')
      // Never buffer unbounded proxy text, and do not decode SSH data as HTTP.
      buffer = buffer.length ? Buffer.concat([buffer, chunk]) : chunk
      if (stage === 'socks4') {
        if (buffer.length < 8) return
        if (buffer[0] !== 0 || buffer[1] !== 90) return finish('proxyConnect')
        return finish(null, 8)
      }
      if (stage === 'http') {
        const end = buffer.indexOf('\r\n\r\n')
        if (end < 0) return buffer.length >= 16384 ? finish('proxyConnect') : undefined
        if (end + 4 > 16384) return finish('proxyConnect')
        const [line, ...headers] = buffer.toString('latin1', 0, end).split('\r\n')
        const status = /^HTTP\/1\.[01] ([0-9]{3})(?: [^\x00-\x1f\x7f]*)?$/.exec(line)?.[1]
        if (status === '407') return finish('proxyAuth')
        if (status?.[0] !== '2' || !headers.every(h => /^[!#$%&'*+.^_`|~A-Za-z0-9-]+:[^\x00-\x08\x0a-\x1f\x7f]*$/.test(h))) return finish('proxyConnect')
        return finish(null, end + 4)
      }
      if (buffer.length < 2) return
      if (stage === 'method') {
        if (buffer[0] !== 5 || buffer.length !== 2) return finish('proxyConnect')
        if (buffer[1] !== method) return finish('proxyAuth')
        buffer = Buffer.alloc(0)
        stage = method ? 'auth' : 'connect'
        if (!method) return socket.write(socksRequest(target))
        const packet = socksLogin(proxy)
        return socket.write(packet, () => packet.fill(0))
      }
      if (stage === 'auth') {
        if (buffer[0] !== 1 || buffer.length !== 2) return finish('proxyConnect')
        if (buffer[1] !== 0) return finish('proxyAuth')
        buffer = Buffer.alloc(0)
        stage = 'connect'
        return socket.write(socksRequest(target))
      }
      if (buffer.length < 4) return
      if (buffer[0] !== 5 || buffer[1] !== 0 || buffer[2] !== 0) return finish('proxyConnect')
      const type = buffer[3]
      if (type === 3 && buffer.length < 5) return
      const size = type === 1 ? 10 : type === 4 ? 22 : type === 3 && buffer[4] ? 7 + buffer[4] : 0
      if (!size) return finish('proxyConnect')
      if (buffer.length >= size) finish(null, size)
    }
    try {
      const options = { host: proxy.host, port: proxy.port }
      socket = secure ? tls.connect({ ...options, rejectUnauthorized: true,
        ...(net.isIP(proxy.host) ? {} : { servername: proxy.host }),
        ALPNProtocols: ['http/1.1'], minVersion: 'TLSv1.2' }) : net.connect(options)
      socket.once(secure ? 'secureConnect' : 'connect', start)
      socket.on('data', data).on('error', failed).once('end', ended).once('close', ended)
    } catch { finish('proxyConnect') }
  })
}

module.exports = { manualProxy, proxySocket }
