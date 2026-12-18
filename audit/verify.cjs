'use strict';

// Manual, offline check. No connection, listener, lookup, key file or npm client.
const assert = require('node:assert/strict');
const { createHash, randomBytes, verify } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const sums = require('./vendor.sha512.json');
const { verifyPins } = require('./sources.cjs');
const root = path.resolve(__dirname, '..', 'vendor');

function inventory(dir, files) {
  const stat = fs.lstatSync(dir);
  assert(!stat.isSymbolicLink(), `Unexpected link: ${dir}`);
  if (stat.isDirectory()) {
    for (const name of fs.readdirSync(dir)) inventory(path.join(dir, name), files);
  } else {
    assert(stat.isFile(), `Not a file: ${dir}`);
    files.push(path.relative(root, dir).split(path.sep).join('/'));
  }
  return files;
}

verifyPins();
const files = inventory(root, []).sort();
assert.deepEqual(files, Object.keys(sums).sort());
const builtins = new Set(['assert', 'buffer', 'crypto', 'dns', 'events', 'net', 'stream', 'util'].map(s => `node:${s}`));
let size = 0;
for (const key of files) {
  const data = fs.readFileSync(path.join(root, key));
  size += data.length;
  assert.equal(createHash('sha512').update(data).digest('hex'), sums[key], key);
  if (key.endsWith('/LICENSE')) continue;
  assert(key.endsWith('.cjs'), key);
  const text = data.toString('utf8');
  // PEM delimiters are needed by the codec. A literal key body is not.
  assert(!/-----BEGIN (?:[A-Z0-9 -]+ )?PRIVATE KEY-----(?:\s|\\[rn])+[A-Za-z0-9+/]{20,}/.test(text),
         `Embedded private key in ${key}`);
  // Tripwires for obvious changes, not a general JS security scanner.
  assert(!/\b(?:eval|Function|WebAssembly|fetch|XMLHttpRequest|child_process|import|process\.env|process\.binding)\b|\.node\b|[\u202A-\u202E\u2066-\u2069]/.test(text), key);
  const calls = [...text.matchAll(/\brequire\('([^']+)'\)/g)];
  assert.equal(calls.length, [...text.matchAll(/\brequire\s*\(/g)].length, key);
  for (const [, spec] of calls) {
    if (builtins.has(spec)) continue;
    assert(/^\.\.?\/.+\.cjs$/.test(spec), `${key}: ${spec}`);
    assert(Object.hasOwn(sums, path.posix.join(path.posix.dirname(key), spec)), `${key}: ${spec}`);
  }
}
console.log(`Node ${process.versions.node}: registry signatures, ${files.length} files (${size} B) and import paths OK`);

// Load only after all hashes match. Exercise all JS modules through the public entry.
const api = require('../vendor/index.cjs');
assert(!require.cache[require.resolve('../vendor/ssh2/lib/server.cjs')]);
const { Client, Server, utils } = api;
assert.equal(typeof Client.prototype.exec, 'function');
assert.equal(typeof Client.prototype.shell, 'function');
assert.equal(typeof Client.prototype.forwardOut, 'function');
assert.equal(typeof Server.prototype.listen, 'function');
for (const name of ['subsys', 'sftp', 'forwardIn', 'unforwardIn', 'openssh_forwardInStreamLocal', 'openssh_forwardOutStreamLocal'])
  assert.equal(Client.prototype[name], undefined);
const protocol = require('../vendor/ssh2/lib/protocol/Protocol.cjs').prototype;
for (const name of ['pty', 'shell', 'windowChange', 'exec', 'directTcpip']) assert.equal(typeof protocol[name], 'function');
for (const name of ['env', 'subsystem', 'x11Forward', 'tcpipForward', 'cancelTcpipForward', 'openssh_directStreamLocal', 'openssh_agentForward'])
  assert.equal(protocol[name], undefined);
assert.throws(() => new Client().forwardOut('127.0.0.1', 2000, '127.0.0.1', 3000, () => {}), /Not authenticated/);
for (const key of files.filter(k => k.endsWith('.cjs'))) assert(require.cache[path.join(root, key)], key);
const constants = require('../vendor/ssh2/lib/protocol/constants.cjs');
assert.deepEqual(constants.SUPPORTED_COMPRESSION, ['none']);
assert(!constants.SUPPORTED_CIPHER.some(c => /chacha/i.test(c)));

// BER fixture: length-prefixed UTF-8, explicit byte sequence and zero-length read.
const { Ber } = require('../vendor/asn1/lib/index.cjs');
const writer = new Ber.Writer({ size: 4 });
writer.startSequence();
writer.writeString('中');
writer.writeBuffer(Buffer.from([0, 255]), Ber.OctetString);
writer.writeString('');
writer.endSequence();
assert.equal(writer.buffer.toString('hex'), '300b0403e4b8ad040200ff0400');
const reader = new Ber.Reader(writer.buffer);
reader.readSequence();
assert.equal(reader.readString(), '中');
assert.deepEqual(reader.readString(Ber.OctetString, true), Buffer.from([0, 255]));
assert.deepEqual(reader.readString(Ber.OctetString, true), Buffer.alloc(0));
assert.equal(reader.remain, 0);

// OpenBSD reference values: golang.org/x/crypto v0.41.0, ssh/internal/bcrypt_pbkdf/bcrypt_pbkdf_test.go.
const { pbkdf } = require('../vendor/bcrypt-pbkdf/index.cjs');
function vector(password, salt, rounds, hex) {
  const p = Buffer.from(password);
  const s = Buffer.from(salt);
  const out = Buffer.alloc(hex.length / 2);
  assert.equal(pbkdf(p, p.length, s, s.length, out, out.length, rounds), 0);
  assert.equal(out.toString('hex'), hex);
}
vector('password', 'salt', 12, '1ae42c05d487bc02f64921a4ebe4ea93bcacfe135fda99974c06b7b01fae149a');
vector('passwordy\0PASSWORD\0', 'salty\0SALT\0', 3, '7f310bd3e78c3280c59ce4595211a2928e8d4ec744c1ed2efc9f764e3388e0ad');
vector('секретное слово', 'посолить немножко', 8,
  '8df43fc6fe131fc47f0c9e39224bd94c70b6fcc8ee8135faddf61156e6cb2733ea765f315a3e1e4afc35bf8687d189254c1e05a6fe80c0617f9183d67260d6a115c6c94e3603e2303fbb43a76a64523ffda686b1d4518543');
console.log('BER bytes and three bcrypt_pbkdf reference vectors OK');

const challenge = randomBytes(32);
const passphrase = randomBytes(20).toString('hex');
for (const [type, opts, hash] of [
  ['ed25519', {}, null],
  ['ed25519', { cipher: 'aes256-ctr', passphrase, rounds: 4 }, null],
  ['rsa', { bits: 2048 }, 'sha256'],
]) {
  const pair = utils.generateKeyPairSync(type, opts);
  if (opts.passphrase) {
    assert(utils.parseKey(pair.private) instanceof Error);
    assert(utils.parseKey(pair.private, 'wrong') instanceof Error);
  }
  const pub = utils.parseKey(pair.public);
  const priv = utils.parseKey(pair.private, opts.passphrase);
  assert(priv.isPrivateKey() && !pub.isPrivateKey());
  assert(pub.getPublicSSH().equals(priv.getPublicSSH()));
  const signature = priv.sign(challenge, hash || undefined);
  assert.equal(pub.verify(challenge, signature, hash || undefined), true);
  assert(verify(hash, challenge, pub.getPublicPEM(), signature));
  assert(!verify(hash, Buffer.from('other'), pub.getPublicPEM(), signature));
}
console.log('Ephemeral Ed25519, encrypted OpenSSH keys, wrong passphrase and RSA-SHA2 OK');

// Exercise the original Node crypto packet paths, without sockets or credentials.
const { CIPHER_INFO, MAC_INFO, createCipher, createDecipher } = require('../vendor/ssh2/lib/protocol/crypto.cjs');
for (const [cipherName, macName] of [
  ['aes128-gcm@openssh.com'], ['aes256-gcm@openssh.com'],
  ['aes256-ctr', 'hmac-sha2-256-etm@openssh.com'], ['aes128-ctr', 'hmac-sha2-512'],
]) {
  const cipherInfo = CIPHER_INFO[cipherName];
  const cipherKey = randomBytes(cipherInfo.keyLen);
  const iv = randomBytes(cipherInfo.ivLen);
  const macInfo = MAC_INFO[macName];
  const macKey = macInfo && randomBytes(macInfo.len);
  const parts = [];
  const outbound = { cipherInfo, cipherKey, cipherIV: Buffer.from(iv), seqno: 0, macInfo, macKey,
    onWrite: part => parts.push(Buffer.from(part)) };
  const enc = createCipher({ outbound });
  const packet = enc.allocPacket(challenge.length);
  packet.set(challenge, 5);
  enc.encrypt(packet);
  const bytes = Buffer.concat(parts);
  const payloads = [];
  function decode() {
    const inbound = { decipherInfo: cipherInfo, decipherKey: cipherKey, decipherIV: Buffer.from(iv),
      seqno: 0, macInfo, macKey, onPayload: b => { payloads.push(Buffer.from(b)); } };
    const dec = createDecipher({ inbound });
    for (let at = 0; at < bytes.length; at += 11) {
      const chunk = bytes.subarray(at, at + 11);
      dec.decrypt(chunk, 0, chunk.length);
    }
    dec.free();
  }
  decode();
  assert.deepEqual(payloads, [challenge]);
  bytes[bytes.length - 1] ^= 1;
  assert.throws(decode);
  assert.equal(payloads.length, 1);
  enc.free();
}
console.log('AES-GCM/CTR packet round-trips and authentication failures OK');
