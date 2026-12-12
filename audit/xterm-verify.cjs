'use strict';

// Review utility for exactly @xterm/xterm 6.0.0. Never import or run the tarball,
// its tools or the browser bundle. Defaults to local integrity checks only.
const assert = require('node:assert/strict');
const { createHash, verify } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');

const name = '@xterm/xterm';
const version = '6.0.0';
const commit = 'f447274f430fd22513f6adbf9862d19524471c04';
const registry = 'https://registry.npmjs.org';
const tarball = `${registry}/${name}/-/xterm-${version}.tgz`;
const integrity = 'sha512-TQwDdQGtwwDt+2cgKDLn0IRaSxYu1tSUjgKarSDkUM0ZNiSRXFpjxEsvc/Zgc5kq5omJ+V0a8/kIM2WD3sMOYg==';
const keyid = 'SHA256:DhQ8wR5APBvFHLF/+Tc+AYvPOdTpcIDqOhxsBHRwC7U';
const key = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEY6Ya7W++7aUPzvMTrezH6Ycx3c+HOKYCcNGybJZSCJq/fd7Qa8uuAKtdIkUQtQiEKERhAmE5lMMJhP8OkDOa2g==';
const sig = 'MEQCIE1Age1GsE5nVZ79G0fSE/NrJFT6fpZJ20Ex0Qfk6pDtAiBSh1Lchtv/+Ls+A0QRH7I1xjJDRtkWNoFMWUVf6HVC5g==';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const original = {
  'lib/xterm.mjs': 'b336ec65a086c056d4804b3d4c2347da5663d3f23c3f25be866467bd8857ad59',
  'lib/xterm.mjs.map': 'b6576e045fef7c38a519b6714de9872fdfbc8d691f6b1261815696839dcab0a7',
  'css/xterm.css': '854a7c0fb70e8b1a083c16797ab827299fb18744f5ad34f227b48337e33293c6',
  LICENSE: 'b569f629d00f2626a8100df2a1798210535621e42164dfd426a6fe5aac7b0ccd',
};
const expected = {
  'xterm.js': '16d3e535e2a32569260eaf90e42ae796e0e4bc42c1bdd29332b5223a40ff94dc',
  'xterm.css': 'b6b12fa1b7ba3aca1ccdeba32e300e7572121bc1f984bc038956f9872379b38d',
  LICENSE: original.LICENSE,
};
const root = path.resolve(__dirname, '..', 'terminal');

function signature() {
  assert(verify('sha256', Buffer.from(`${name}@${version}:${integrity}`),
    { key: Buffer.from(key, 'base64'), format: 'der', type: 'spki' }, Buffer.from(sig, 'base64')),
  'Registry signature failed');
}

// Only these two known USTAR archives. Files stay in memory. Tar paths never
// become write targets. Reject links, PAX per-file overrides and duplicate names.
function readTar(data, prefix, maxOutputLength) {
  const tar = gunzipSync(data, { maxOutputLength });
  const files = new Map();
  const field = (at, n) => tar.toString('utf8', at, at + n).split('\0')[0];
  for (let at = 0; tar[at];) {
    assert(at + 512 <= tar.length);
    const dir = field(at + 345, 155);
    const entry = (dir ? `${dir}/` : '') + field(at, 100);
    const size = parseInt(field(at + 124, 12), 8);
    const type = tar[at + 156];
    assert([48, 53, 103].includes(type), `Unexpected tar entry type ${type}`);
    at += 512;
    assert(Number.isSafeInteger(size) && size >= 0 && at + size <= tar.length);
    if (type === 48) {
      assert(entry.startsWith(prefix) && !entry.includes('..') && !entry.includes('\\'));
      const file = entry.slice(prefix.length);
      assert(!files.has(file));
      files.set(file, tar.subarray(at, at + size));
    }
    at += Math.ceil(size / 512) * 512;
  }
  return files;
}

async function request(url, maxBytes, body) {
  const response = await fetch(url, {
    redirect: 'error', signal: AbortSignal.timeout(maxBytes > 4 * 1024 * 1024 ? 90000 : 30000),
    ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  assert(response.ok, `HTTP ${response.status}: ${url}`);
  const pieces = [];
  let length = 0;
  for await (const part of response.body) {
    length += part.length;
    assert(length <= maxBytes, 'Review response exceeds cap');
    pieces.push(part);
  }
  return Buffer.concat(pieces, length);
}
async function json(url, body) { return JSON.parse(await request(url, 1024 * 1024, body)); }

async function sources() {
  const [meta, keys, tag] = await Promise.all([
    json(`${registry}/@xterm%2fxterm/${version}`), json(`${registry}/-/npm/v1/keys`),
    json(`https://api.github.com/repos/xtermjs/xterm.js/git/ref/tags/${version}`),
  ]);
  assert.equal(meta.name, name);
  assert.equal(meta.version, version);
  assert.equal(meta.license, 'MIT');
  assert.equal(meta.gitHead, commit);
  assert.equal(tag.object.sha, commit);
  assert.equal(tag.object.type, 'commit');
  assert.equal(meta.dist.integrity, integrity);
  assert.equal(meta.dist.tarball, tarball);
  assert(meta.dist.signatures.some(s => s.keyid === keyid && s.sig === sig));
  assert(keys.keys.some(k => k.keyid === keyid && k.key === key && k.expires === null));
  const packed = await request(tarball, 2 * 1024 * 1024);
  assert.equal('sha512-' + createHash('sha512').update(packed).digest('base64'), integrity);
  const npm = readTar(packed, 'package/', 7 * 1024 * 1024);
  assert.equal(npm.size, 161);
  for (const [file, hash] of Object.entries(original)) assert.equal(sha(npm.get(file)), hash, file);
  const gh = readTar(await request(`https://codeload.github.com/xtermjs/xterm.js/tar.gz/${commit}`, 16 * 1024 * 1024),
    `xterm.js-${commit}/`, 24 * 1024 * 1024);
  const manifest = JSON.parse(npm.get('package.json'));
  assert.equal(manifest.commit, commit);
  delete manifest.commit;
  assert.deepEqual(manifest, JSON.parse(gh.get('package.json')));
  assert(!manifest.dependencies && !manifest.optionalDependencies);
  for (const hook of ['preinstall', 'install', 'postinstall']) assert(!manifest.scripts?.[hook]);
  let count = 0;
  for (const [file, data] of npm) {
    if (file === 'package.json' || /^lib\/xterm\.m?js(?:\.map)?$/.test(file)) continue;
    assert(data.equals(gh.get(file)), `GitHub differs from npm: ${file}`);
    ++count;
  }
  assert.equal(count, 156);
  const map = JSON.parse(npm.get('lib/xterm.mjs.map'));
  assert.equal(map.version, 3);
  assert.equal(map.sources.length, 120);
  assert.equal(map.sourcesContent.length, 120);
  for (let i = 0; i < map.sources.length; i++) {
    const src = map.sources[i];
    assert(src.startsWith('../src/'));
    const body = Buffer.from(map.sourcesContent[i]);
    assert(body.equals(npm.get(src.slice(3))) && body.equals(gh.get(src.slice(3))), src);
  }
  console.log('Pinned npm tarball / signature / release tag / manifest / 156 files / 120 ESM embedded sources OK');
  return npm;
}

// Replace only known source sections. The complete upstream JS is independently
// hash-pinned above; these anchors intentionally fail on other builds/releases.
function cut(js, first, after, replacement = '') {
  const start = js.indexOf(first);
  const end = js.indexOf(after, start + first.length);
  assert(start !== -1 && start === js.lastIndexOf(first) && end > start, first);
  return js.slice(0, start) + replacement + js.slice(end);
}
function replace(js, from, to, count = 1) {
  const parts = js.split(from);
  assert.equal(parts.length, count + 1, from);
  return parts.join(to);
}

function browser(js, license) {
  // No UMD global probe. Preserve the original lexical environment in a strict
  // closure with one outward binding. Do not let diagnostics log terminal text.
  const tail = 'export{Dl as Terminal};\n//# sourceMappingURL=xterm.mjs.map\n';
  assert(js.endsWith(tail));
  js = js.slice(0, -tail.length);
  js = replace(js, 'logLevel:"info"', 'logLevel:"off"');
  // No default navigation, even when an embedding app omits a linkHandler.
  js = cut(js, 'function Ol(s,t){if(confirm(', 'var nt=ie("CharSizeService")', 'function Ol(){}');
  // The regular SGR color sequences remain. Remove automatic OSC registration
  // for titles, links, configured color reads and writes. No OSC 52 addon.
  js = cut(js, 'this._parser.registerOscHandler(0,new pe(', 'this._parser.registerEscHandler({final:"7"}');
  js = replace(js, 'this._data.length>1e7', 'this._data.length>65536', 2);
  // Drop module-global display-mode listener and non-browser capabilities; the
  // global scheduling listener becomes upstream's setTimeout fallback.
  js = cut(js, 'if(typeof fe.matchMedia=="function")', 'var Nt="en"');
  js = cut(js, ',Ve=globalThis,xe;typeof Ve.vscode', '($e=navigator.userAgent,', ';typeof navigator=="object"?');
  js = replace(js, 'Ir=globalThis._VSCODE_NLS_LANGUAGE||Nt', 'Ir=Nt');
  js = cut(js, 'var Dr=vo;var na=go&&', 'var Fe=$e,st=Ir,sa;');
  js = cut(js, 'var oa=typeof Ve.postMessage', 'var la=!!(Fe&&', 'var Eo=s=>setTimeout(s);');
  js = cut(js, 'var ot=typeof navigator=="object"?navigator:{},aa=', 'var yi=class{');
  js = replace(js, 'var Mi=typeof process<"u"&&"title"in process,', 'var Mi=!1,');
  // Avoid touch singleton listeners on the entire application document.
  js = replace(js, 'static isTouchDevice(){return"ontouchstart"in fe||navigator.maxTouchPoints>0}', 'static isTouchDevice(){return!1}');
  // Viewport.ts and DomRenderer.ts inject CSS at runtime. Keep it private too,
  // avoiding collisions with a separate xterm instance in the DSH sidebar.
  js = replace(js, '.xterm .xterm-scrollable-element > .scrollbar > .slider',
    '.lssh-pty .xterm .xterm-scrollable-element > .scrollbar > .slider', 3);
  js = replace(js, 'xterm-dom-renderer-owner-', 'lssh-xterm-dom-renderer-owner-');
  js = replace(js, 'get _terminalSelector(){return`.', 'get _terminalSelector(){return`.lssh-pty .');
  for (const part of ['underline', 'block', 'bar']) {
    js = replace(js, '`blink_' + part + '_', '`lssh_blink_' + part + '_');
  }
  assert(!license.includes('*/'));
  return [
    '/* @xterm/xterm 6.0.0 (local, scoped ESM adaptation; see audit/XTERM.md)',
    license.trimEnd(), '*/',
    'const Terminal = (() => {',
    '"use strict";',
    'const console = Object.freeze({ log() {}, warn() {}, info() {}, error() {}, debug() {}, trace() {} });',
    js,
    'return Dl;',
    '})();', '',
  ].join('\n');
}

function stylesheet(css) {
  assert.equal(css.match(/^\.xterm/gm)?.length, 48);
  css = css.replace(/^\.xterm/gm, '.lssh-pty .xterm');
  css = replace(css, 'var(--vscode-scrollbar-shadow, #000)', 'var(--dsw-alias-border-l2)', 3);
  css = replace(css, '#000', 'var(--dsw-alias-bg-base)', 2);
  css = replace(css, '#FFF', 'var(--dsw-alias-label-primary)');
  css = replace(css, 'rgba(0,0,0,0)', 'transparent');
  return css.trimEnd() + [
    '', '', '/* Local: contain the viewport and override generic form/editor sizing. */',
    '.lssh-pty {',
    '    position: relative;',
    '    isolation: isolate;',
    '    min-width: 0;',
    '    min-height: 0;',
    '    overflow: hidden;',
    '    overscroll-behavior: contain;',
    '    background: var(--dsw-alias-bg-base);',
    '    color: var(--dsw-alias-label-primary);',
    '}',
    '.lssh-pty .xterm { height: 100%; direction: ltr; text-align: left; letter-spacing: normal; }',
    '.lssh-pty .xterm .xterm-helpers textarea.xterm-helper-textarea {',
    '    min-width: 0; min-height: 0; max-height: none;',
    '    padding: 0; margin: 0; border: 0; border-radius: 0;',
    '    outline: none; resize: none; opacity: 0;',
    '    background: transparent; color: transparent;',
    '    white-space: nowrap; overflow: hidden; overflow-wrap: normal;',
    '}',
    '.lssh-pty .xterm .xterm-rows { white-space: pre; overflow-wrap: normal; word-break: normal; }',
    '.lssh-pty .xterm .xterm-char-measure-element { white-space: pre; }', '',
  ].join('\n');
}

function build(files) {
  const license = files.get('LICENSE');
  return {
    'xterm.js': Buffer.from(browser(files.get('lib/xterm.mjs').toString(), license.toString())),
    'xterm.css': Buffer.from(stylesheet(files.get('css/xterm.css').toString())),
    LICENSE: license,
  };
}

function checks(files) {
  const js = files['xterm.js'].toString();
  const css = files['xterm.css'].toString();
  // Tripwires for the pinned artifact, not a general proof of program safety.
  assert(js.includes('const Terminal = (() => {') && js.endsWith('return Dl;\n})();\n'));
  assert(!/\b(?:require|import|eval|Function|fetch|WebSocket|XMLHttpRequest|Worker|SharedWorker|EventSource|sendBeacon|postMessage|confirm|alert)\s*\(/.test(js));
  assert(!/\b(?:window\.open|document\.cookie|localStorage|sessionStorage|WebAssembly|indexedDB|sourceMappingURL|process|importScripts|globalThis\._VSCODE_NLS_LANGUAGE|vscodeScheduleAsyncWork|innerHTML|outerHTML|srcdoc|registerOscHandler\(\d+|location\.href|clipboard\.|createElement\(["'](?:iframe|script|img|audio)["'])/.test(js));
  assert(!/[\u202A-\u202E\u2066-\u2069]/.test(js + css));
  assert(!/\b(?:url|expression)\s*\(|@import|@keyframes|--vscode-|^\.xterm/mi.test(css));
  const selectors = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|\})\s*([^{}]+)\{/g)];
  assert(selectors.length >= 40);
  for (const [, rule] of selectors) {
    for (const s of rule.split(',')) assert(/^\.lssh-pty(?:\s|$)/.test(s.trim()), s);
  }
  for (const [file, data] of Object.entries(files)) {
    const digest = sha(data);
    console.log(`${file} ${data.length} bytes sha256:${digest}`);
    assert.equal(digest, expected[file], file);
  }
}

function installed() {
  assert(fs.lstatSync(root).isDirectory());
  assert.deepEqual(fs.readdirSync(root).sort(), Object.keys(expected).sort());
  const files = {};
  for (const file of Object.keys(expected)) {
    const filename = path.join(root, file);
    assert(fs.lstatSync(filename).isFile(), file);
    files[file] = fs.readFileSync(filename);
  }
  return files;
}

async function advisories() {
  const npm = await json(`${registry}/-/npm/v1/security/advisories/bulk`, { [name]: [version] });
  const osv = await json('https://api.osv.dev/v1/querybatch', { queries: [{ package: { name, ecosystem: 'npm' }, version }] });
  const gh = await json(`https://api.github.com/advisories?ecosystem=npm&affects=${encodeURIComponent(name)}`);
  const repo = await json('https://api.github.com/repos/xtermjs/xterm.js/security-advisories');
  console.log(JSON.stringify({ name, version, npm, osv, github: gh.map(a => a.ghsa_id), repo: repo.map(a => a.ghsa_id) }));
  assert.deepEqual(npm, {});
  assert.deepEqual(osv, { results: [{}] });
  assert.deepEqual(gh, []);
  assert.deepEqual(repo, []);
}

async function main() {
  signature();
  const [mode, target] = process.argv.slice(2);
  if (!mode) return checks(installed());
  if (mode === '--advisories') return advisories();
  assert((mode === '--to' && target) || (['--compare', '--inspect'].includes(mode) && !target),
    'Usage: node audit/xterm-verify.cjs [--compare | --advisories | --inspect | --to <new directory>]');
  const files = build(await sources());
  checks(files);
  if (mode === '--inspect') return;
  if (mode === '--to') {
    const dest = path.resolve(target);
    fs.mkdirSync(dest); // Never modify or populate an existing directory.
    for (const [file, data] of Object.entries(files)) fs.writeFileSync(path.join(dest, file), data, { flag: 'wx' });
    return;
  }
  const local = installed();
  for (const [file, data] of Object.entries(files)) assert(local[file].equals(data), file);
  console.log('Reproduced: all three files are byte-identical.');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
