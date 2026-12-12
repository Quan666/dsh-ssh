'use strict';

// Manual review only. No npm client, tar subprocess, lifecycle hooks or third-party code.
const assert = require('node:assert/strict');
const { createHash, verify } = require('node:crypto');
const { gunzipSync } = require('node:zlib');

const registry = 'https://registry.npmjs.org';
const old = 'SHA256:jl3bwswu80PjjokCgh0o2w5c2U4LhQAE57gj9cz1kzA';
const current = 'SHA256:DhQ8wR5APBvFHLF/+Tc+AYvPOdTpcIDqOhxsBHRwC7U';
// https://registry.npmjs.org/-/npm/v1/keys ; old key expired 2025-01-29.
const keys = {
  [old]: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE1Olb3zMAFFxXKHiIkQO5cJ3Yhl5i6UPp+IhuteBJbuHcA5UogKo0EWtlWwW6KSaKoTNEYL7JlCQiVnkhBktUgg==',
  [current]: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEY6Ya7W++7aUPzvMTrezH6Ycx3c+HOKYCcNGybJZSCJq/fd7Qa8uuAKtdIkUQtQiEKERhAmE5lMMJhP8OkDOa2g==',
};
const pins = [
  {
    name: 'ssh2', version: '1.17.0', repo: 'mscdex/ssh2',
    commit: '844f1edfc41589737671f96a4f4e76afdf46abd4',
    integrity: 'sha512-wPldCk3asibAjQ/kziWQQt1Wh3PgDFpC0XpwclzKcdT1vql6KeYxf5LIt4nlFkUeR8WuphYMKqUA56X4rjbfgQ==',
    keyid: current, sig: 'MEYCIQCI+LnkZhsR1Ff77C8j/JmflMSK5RYKHpDMN3B9bg8argIhALinC6Mzrj5r0p25KBRMfAIf1I4xO4CeqBosEYsVAL1N',
  },
  {
    name: 'asn1', version: '0.2.6', repo: 'joyent/node-asn1',
    commit: 'c80ab61a3ba35d77deb0a44b9c2bb7abc246dc09',
    integrity: 'sha512-ix/FxPn0MDjeyJ7i/yoHGFt/EX6LyNbxSEhPPXODPL+KB0VPk86UYfL0lMdy+KCnv+fmvIzySwaK5COwqVbWTQ==',
    keyid: old, sig: 'MEUCIQDh8rHXgZYfiyydIhYCAvX5qKC8LudijMiGGIeoviWu6gIgHcEVesBYAyn1gYDWhR8vKfZd4gil1GtyOlz0Bsp4bm4=',
  },
  {
    name: 'bcrypt-pbkdf', version: '1.0.2', repo: 'joyent/node-bcrypt-pbkdf',
    commit: '15fa7399a1090ba70d855764f7ace23003bf45f3',
    integrity: 'sha512-qeFIXtP4MSoi6NLqO12WfqARWWuCKi2Rn/9hJLEmtB5yTNr9DqFWkJRCf2qShWzPeAMRnOgCrq0sg/KLv5ES9w==',
    keyid: old, sig: 'MEYCIQChYywQjt5fZLC9Rra6lu+zL8cvuTL5dMd2eOEhxappzwIhALDhzEgD/8ch3dt4FJFJIkUGloGoubSOB8uag2TfDxIC',
  },
];

function verifyPins() {
  for (const { name, version, integrity, keyid, sig } of pins) {
    assert(verify('sha256', Buffer.from(`${name}@${version}:${integrity}`),
      { key: Buffer.from(keys[keyid], 'base64'), format: 'der', type: 'spki' },
      Buffer.from(sig, 'base64')), `Bad registry signature for ${name}`);
  }
}

// Read only regular files into memory. No tar entry is used as an output path.
function entries(data) {
  const tar = gunzipSync(data, { maxOutputLength: 4 * 1024 * 1024 });
  const files = new Map();
  for (let at = 0; tar[at];) {
    const file = tar.toString('utf8', at, at + 100).split('\0')[0];
    const type = tar[at + 156];
    const size = parseInt(tar.toString('ascii', at + 124, at + 136), 8);
    assert(size >= 0 && at + 512 + size <= tar.length);
    at += 512;
    if (type === 48 || type === 0) {
      const key = file.slice(file.indexOf('/') + 1);
      assert(!files.has(key), `Duplicate archive entry: ${key}`);
      files.set(key, tar.subarray(at, at + size));
    }
    at += Math.ceil(size / 512) * 512;
  }
  return files;
}

async function request(url, json) {
  const r = await fetch(url, {
    redirect: 'error', signal: AbortSignal.timeout(30000),
    ...(json && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(json) }),
  });
  assert(r.ok, `HTTP ${r.status}: ${url}`);
  return r;
}

async function sources() {
  verifyPins();
  const packages = new Map();
  for (const { name, version, commit, repo, integrity, keyid, sig } of pins) {
    const url = `${registry}/${name}/-/${name}-${version}.tgz`;
    const meta = await (await request(`${registry}/${name}/${version}`)).json();
    assert.equal(meta.name, name);
    assert.equal(meta.version, version);
    assert.equal(meta.dist.tarball, url);
    assert.equal(meta.dist.integrity, integrity);
    assert(meta.dist.signatures.some(s => s.keyid === keyid && s.sig === sig));
    if (meta.gitHead) assert.equal(meta.gitHead, commit);
    const tgz = Buffer.from(await (await request(url)).arrayBuffer());
    assert.equal('sha512-' + createHash('sha512').update(tgz).digest('base64'), integrity);
    const npm = entries(tgz);
    const github = entries(Buffer.from(await (await request(`https://codeload.github.com/${repo}/tar.gz/${commit}`)).arrayBuffer()));
    let compared = 0;
    for (const [key, content] of npm) {
      if (key === 'LICENSE' || key === 'package.json' || key === 'index.js' || key === 'install.js' || key.startsWith('lib/')) {
        assert(content.equals(github.get(key)), `npm and GitHub differ: ${name}/${key}`);
        ++compared;
      }
    }
    console.log(`${name}@${version}: pinned SHA-512, registry signature and ${compared} GitHub files OK`);
    packages.set(name, npm);
  }
  return packages;
}

async function advisories() {
  const packages = Object.fromEntries(pins.map(({ name, version }) => [name, [version]]));
  const npm = await (await request(`${registry}/-/npm/v1/security/advisories/bulk`, packages)).json();
  const queries = pins.map(({ name, version }) => ({ package: { name, ecosystem: 'npm' }, version }));
  const osv = await (await request('https://api.osv.dev/v1/querybatch', { queries })).json();
  console.log(JSON.stringify({ packages, npm, osv }, null, 2));
  assert.deepEqual(npm, {});
  assert.deepEqual(osv.results, pins.map(() => ({})));
}

module.exports = { verifyPins, sources, advisories };
