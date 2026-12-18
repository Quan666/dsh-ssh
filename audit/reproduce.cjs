'use strict';

// Manual ONLY. Uses the SHA-512-pinned tarballs verified in sources.cjs.
// All ranges refer to original npm source, inclusive and one-based. A release
// change requires a new review, not just a change of version or digest.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { sources, advisories } = require('./sources.cjs');

const allow = {
  ssh2: [
    'LICENSE', 'lib/Channel.js', 'lib/client.js', 'lib/server.js', 'lib/keygen.js', 'lib/utils.js',
    ...['Protocol', 'constants', 'crypto', 'handlers', 'handlers.misc', 'kex', 'keyParser', 'utils', 'zlib']
      .map(s => `lib/protocol/${s}.js`),
  ],
  asn1: [
    'LICENSE', 'lib/index.js',
    ...['errors', 'index', 'reader', 'types', 'writer'].map(s => `lib/ber/${s}.js`),
  ],
  'bcrypt-pbkdf': ['LICENSE', 'index.js'],
};

const rejectGlobal = [
  '        GLOBAL_REQUEST: (p, name, wantReply) => {',
  '          if (wantReply)',
  '            proto.requestFailure();',
  '        },',
].join('\n');
const windowCheck = [
  '          if (data.length > channel.incoming.window)',
  '            return this.destroy();',
].join('\n');
// Narrow the upstream shell overloads to PTY-only and make opening abortable.
const localShell = [
  '  // Local policy: only an explicit PTY followed by a shell. Never forward',
  '  // an agent, X11 or environment. Cancellation closes just this channel.',
  '  shell({ cols, rows, signal }, cb) {',
  '    if (!this._sock || !isWritable(this._sock))',
  "      throw new Error('Not connected');",
  '',
  "    openChannel(this, 'session', (err, chan) => {",
  '      if (err) return cb(err);',
  '      const cancel = () => chan.close();',
  '      const finish = (error) => {',
  "        signal.removeEventListener('abort', cancel);",
  '        if (error || signal.aborted) {',
  '          chan.close();',
  "          return cb(error || new Error('Shell cancelled'));",
  '        }',
  '        cb(undefined, chan);',
  '      };',
  '      if (signal.aborted) return finish();',
  "      signal.addEventListener('abort', cancel, { once: true });",
  "      reqPty(chan, { term: 'xterm-256color', cols, rows, width: 0, height: 0 }, (error) => {",
  '        if (error || signal.aborted) return finish(error);',
  '        reqShell(chan, finish);',
  '      });',
].join('\n');
const patches = {
  // Only the SHA-512 primitive (first n bytes, write 64 bytes into out) was used.
  'bcrypt-pbkdf/index.js': [[3, 3, [
    "const { createHash } = require('crypto');",
    'function crypto_hash_sha512(out, m, n) {',
    "  out.set(createHash('sha512').update(m.subarray(0, n)).digest());",
    '  return 0;',
    '}',
  ].join('\n')]],

  // No ssh-agent, Pageant, SFTP, environment, reverse forwarding or extra host keys.
  'ssh2/lib/client.js': [
    [10], [37, 47, "const { makeError } = require('./protocol/utils.js');"], [63, 67],
    [88, 89], [94], [98], [102, 105],
    [219, 226, "    if (cfg.agent || cfg.agentForward) throw new Error('SSH agents disabled');"],
    [234, 237], [242, 247], [250, 254], [383, 389], [418, 423],
    [448, 463, "          if (curAuth.type === 'publickey') {"],
    [509, 533, rejectGlobal], // Missing CHANNEL_OPEN handler rejects inbound channels.
    [539, 540, '          if (info.packetSize === 0)\n            return this.destroy();\n          const type = channel.type;'],
    [556, 560, '          const instance = new Channel(this, chanInfo);'],
    [577, 581, windowCheck], [601, 605, windowCheck],
    [841, 842], [896, 902], [960, 971], [1048, 1057], [1083, 1110],
    [1209, 1243, '      reqExec(chan, cmd, opts, cb);'], [1249, 1304, localShell],
    [1310, 1397], [1399, 1400, [
      '    // Local policy: authenticated, loopback source and exact TCP destinations.',
      '    if (!this._sock || !isWritable(this._sock) || !this._protocol._authenticated)',
      "      throw new Error('Not authenticated');",
      "    if (srcIP !== '127.0.0.1' || !['127.0.0.1', '0.0.0.0', '::1'].includes(dstIP)",
      '        || !Number.isInteger(srcPort) || srcPort < 1 || srcPort > 65535',
      '        || !Number.isInteger(dstPort) || dstPort < 1 || dstPort > 65535',
      "        || typeof cb !== 'function')",
      "      throw new Error('Invalid local forward');",
      '    // Bounds even open/close requests a peer never acknowledges.',
      '    if (this._chanMgr._count >= 64)',
      "      throw new Error('Channel limit');",
    ].join('\n')], [1411, 1413], [1419, 1634], [1644, 1645], [1668], [1674, 1678], [1684, 1738],
    [1794, 1825], [1863, 2046], [2059, 2154],
  ],
  'ssh2/lib/server.js': [
    [31, 32], [408], [609, 609, [
      "              if (['127.0.0.1', '0.0.0.0', '::1'].includes(data.destIP)",
      "                  && data.srcIP === '127.0.0.1' && info.packetSize > 0",
      '                  && data.destPort > 0 && data.destPort <= 65535',
      "                  && listenerCount(this, 'tcpip') && reserveChannel()) {",
    ].join('\n')], [646, 684], [892, 897], [907, 915], [966, 1008],
    [1146, 1204, rejectGlobal], [1268, 1278], [1289, 1306], [1334, 1374],
  ],
  'ssh2/lib/utils.js': [[3, 4], [58, 59, "  if ((channel.outgoing.state === 'open'"]],
  'ssh2/lib/protocol/handlers.misc.js': [
    [18, 21], [648, 661], // Do not parse unused host key announcements.
  ],
  'ssh2/lib/keygen.js': [[5], [291, 297, [
    '      // Only the first byte is the DER unused-bit count. Keep all 32 key bytes.',
    '      if (pubBin.length !== 33 || pubBin[0] !== 0)',
    "        throw new Error('Invalid Ed25519 BIT STRING');",
    '      pubBin = pubBin.subarray(1);',
  ].join('\n')], [554, 555], [557, 576]],

  // No optional addon or embedded Emscripten/WASM. Preserve the upstream
  // Node crypto implementations and their original asynchronous init boundary.
  'ssh2/lib/protocol/crypto.js': [
    [22, 34], [52, 54], [158, 280], [342, 387], [483, 543], [620, 858],
    [995, 1093], [1277, 1425], [1490, 1491],
    [1495, 1501, '      return new AESGCMCipherNative(config);'],
    [1509, 1511, '      return new GenericCipherNative(config);'],
    [1550, 1551], [1555, 1561, '      return new AESGCMDecipherNative(config);'],
    [1569, 1571, '      return new GenericDecipherNative(config);'],
    [1579, 1596, '  init: Promise.resolve(),'],
  ],
  'ssh2/lib/protocol/constants.js': [
    [5, 10, "const { CIPHER_INFO, MAC_INFO } = require('./crypto.js');"],
    // Do not ship upstream's fixed test private key, even as a feature probe.
    [15, 23, [
      "    const data = Buffer.from('a');",
      '    let sig;',
      '    let verified;',
      '    try {',
      "      const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');",
      '      sig = crypto.sign(null, data, privateKey);',
      '      verified = crypto.verify(null, data, publicKey, sig);',
    ].join('\n')],
    [93, 105], [146, 152, "const DEFAULT_COMPRESSION = ['none'];"],
  ],
  'ssh2/lib/protocol/Protocol.js': [
    [43, 43, "const { NullCipher, NullDecipher } = require('./crypto.js');"],
    [74, 75], [78, 78, "const MODULE_VER = '1.17.0';"], [276, 282],
    [935, 1035], [1073, 1126], [1333, 1507], [1550, 1674], [1813, 1817], [2048, 2051],
  ],
  // Keep just the no-compression packet reader and writer, not zlib internals.
  'ssh2/lib/protocol/zlib.js': [[3, 206], [227, 241], [253, 254]],
  'ssh2/lib/protocol/kex.js': [[46, 47], [916, 977, [
    '        const rw = {',
    '          read: new PacketReader(),',
    '          write: new PacketWriter(this._protocol),',
    '        };',
  ].join('\n')]],
};

function rewrite(file, data) {
  if (file.endsWith('/LICENSE')) return data;
  const lines = data.toString('utf8').split('\n');
  let next = lines.length + 1;
  for (const [from, to = from, text] of (patches[file] || []).toReversed()) {
    assert(0 < from && from <= to && to < next, `Invalid patch: ${file}:${from}`);
    lines.splice(from - 1, to - from + 1, ...(text ? [text] : []));
    next = from;
  }
  const js = lines.join('\n').replace(/require\('([^']+)'\)/g, (_, spec) => {
    if (spec === 'safer-buffer') spec = 'buffer';
    if (spec === 'asn1' || spec === 'bcrypt-pbkdf') {
      const target = spec === 'asn1' ? 'asn1/lib/index.js' : 'bcrypt-pbkdf/index.js';
      spec = path.posix.relative(path.posix.dirname(file), target);
    }
    if (spec.startsWith('.')) {
      spec = spec.replace(/\.js$/, '') + '.cjs';
    } else {
      assert(['crypto', 'net', 'dns', 'stream', 'events', 'util', 'buffer', 'assert'].includes(spec), spec);
      spec = `node:${spec}`;
    }
    return `require('${spec}')`;
  });
  if (file !== 'ssh2/lib/client.js') return Buffer.from(js);
  // Two local policy changes, applied after the line-based removals above.
  const success = '        USERAUTH_SUCCESS: (p) => {';
  const fallback = [
    "        if (serverSigAlgs.indexOf('ssh-rsa') === -1)",
    '          return [];',
    '      }',
    "      return [['ssh-rsa', 'sha1']];",
  ].join('\n');
  assert(js.split(success).length === 2 && js.split(fallback).length === 2);
  return Buffer.from(js.replace(success, [success,
    "          // Local policy: no unsolicited/duplicate success; release curAuth's",
    '          // password or parsed private key before exposing the live channel.',
    '          if (!curAuth || !curAuth.type)',
    '            return this.destroy();',
    '          curAuth = {};',
  ].join('\n')).replace(fallback, '      }\n      return []; // Local policy: no RSA/SHA-1 user signatures.'));
}

function build(packages) {
  const out = new Map();
  for (const [name, files] of Object.entries(allow)) {
    for (const key of files) {
      const file = `${name}/${key}`;
      const data = packages.get(name).get(key);
      assert(data, file);
      out.set(file.replace(/\.js$/, '.cjs'), rewrite(file, data));
    }
  }
  out.set('index.cjs', Buffer.from([
    "'use strict';",
    '',
    'module.exports = {',
    "  Client: require('./ssh2/lib/client.cjs'),",
    "  get Server() { return require('./ssh2/lib/server.cjs'); }, // loopback tests only",
    '  utils: {',
    "    parseKey: require('./ssh2/lib/protocol/keyParser.cjs').parseKey,",
    "    generateKeyPairSync: require('./ssh2/lib/keygen.cjs').generateKeyPairSync,",
    '  },',
    '};',
    '',
  ].join('\n')));
  return out;
}

async function main() {
  const [mode, target] = process.argv.slice(2);
  if (mode === '--advisories') return advisories();
  assert((mode === '--to' && target) || (mode === '--compare' && !target),
    'Usage: node reproduce.cjs --compare | --to <new directory> | --advisories');
  const files = build(await sources());
  const out = target ? path.resolve(target) : path.resolve(__dirname, '..', 'vendor');
  if (target) fs.mkdirSync(out); // Never overwrite an existing tree.
  const sums = {};
  for (const key of [...files.keys()].sort()) {
    const file = path.join(out, key);
    const data = files.get(key);
    sums[key] = createHash('sha512').update(data).digest('hex');
    if (target) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, data, { flag: 'wx' });
    } else {
      assert(data.equals(fs.readFileSync(file)), `Mismatch: ${key}`);
    }
  }
  if (target) {
    fs.writeFileSync(`${out}.sha512.json`, JSON.stringify(sums, null, 2) + '\n', { flag: 'wx' });
  } else {
    assert.deepEqual(sums, require('./vendor.sha512.json'));
  }
  console.log(`${files.size} files ${target ? 'written' : 'reproduced and matched'}: ${out}`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
