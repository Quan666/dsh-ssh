import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { parseImportSources, importRows, selectedImportRows, importMode, needsXshellMaster, importPayload } from '../ui/import-model.js'
import { readImportFiles } from '../ui/import-files.js'

const parse = (text, name) => parseImportSources([{ text, name }]).entries
const meta = rows => rows.map(e => e.meta)
const projected = (text, name) => meta(parse(text, name))
const secretFree = value => assert.doesNotMatch(JSON.stringify(value), /test-only|private key-----|not-for-preview|ciphertext|UserKey=/i)

test('paste: SSH commands, login@host, URI, IPv6 and key hints are data only', () => {
  const rows = parse(['# example', 'ssh -p 2222 u@dev.example', 'ssh -l user -i "C:\\not-for-preview\\key a" WEB.EXAMPLE',
    'ops@db.example:2200', 'ssh://guest:test-only%23%3A%40@[2001:0db8::1]:222/', 'ssh.exe -p23 admin@example.org',
    'ssh ops@dev.example -p 123', '127.0.0.1', 'ssh://u@[::1]', 'host'].join('\n'))
  const view = meta(rows)
  assert.deepEqual(view.map(r => [r.host, r.username, r.port]), [
    ['dev.example', 'u', 2222], ['web.example', 'user', 22], ['db.example', 'ops', 2200], ['2001:db8::1', 'guest', 222],
    ['example.org', 'admin', 23], ['dev.example', 'ops', 123], ['127.0.0.1', '', 22], ['::1', 'u', 22], ['host', '', 22],
  ])
  assert.equal(view[1].auth, 'key'); assert.equal(view[1].keyHint, 'key a')
  assert.equal(rows[3].password, 'test-only#:@')
  assert.equal(view[3].login, 'plain')
  secretFree(view)
  assert.equal(projected('[::1]')[0].host, '::1')
  assert.equal(projected('host')[0].host, 'host')
})

test('paste: ambiguous commands and unsafe names are rejected, never echoed', () => {
  const bad = ['ssh u@host whoami', 'ssh -p 22 -p 33 host', 'ssh -oProxyCommand=something user@host', 'ssh -i "bad user@host',
    'ssh -l user other@host', 'ssh -L 123:dev:1 host', 'ssh user@host; cat x', 'http://example.test', 'user:test-only@host',
    'ssh://user%3Atest-only@host', 'ssh://a:test-only@b@host', 'ssh://x@y:0', 'ssh://x@y:65536', 'ssh://u%0a@x',
    'ssh://u%xx@dev', '127.1', '1.2.3.999', '[fe80::1%en]', 'ssh://a@host/path', 'user@invalid_host', '-bad', 'user@h:']
  const view = projected(bad.join('\n'))
  assert.equal(view.length, bad.length)
  assert.ok(view.every(r => r.error && !r.host && !r.username))
  secretFree(view)
  for (const text of ['-----BEGIN OPENSSH PRIVATE KEY-----\nFAKE\n-----END OPENSSH PRIVATE KEY-----',
    'PuTTY-User-Key-File-3: ssh-rsa\nPrivate-Lines: 1\nFAKESCALAR']) {
    assert.throws(() => parse(text), { message: 'importKeyOnly' })
  }
})

test('Xshell: isolate authentication from other sections and preserve group names and hints only', async () => {
  const text = ['[SessionInfo]', 'Version=7.1', '[CONNECTION:PROXY]', 'Host=other', 'UserName=proxy', 'Password=not-for-preview',
    '[CONNECTION]', 'Host = EXAMPLE.test', 'Port=2022', 'Protocol=SSH', '[CONNECTION:AUTHENTICATION]', 'Method=1', 'UserName=dev',
    'UserKey=C:\\not-for-preview\\deployment', 'Passphrase=test-only==', 'Password=', '[CONNECTION:TELNET]', 'Host=not-for-preview'].join('\r\n')
  const files = await readImportFiles([new File([Buffer.from('\ufeff' + text, 'utf16le')], 'Xshell/Sessions/研发/发布.XSH')])
  const { entries } = parseImportSources(files)
  const [r] = importRows(meta(entries), [], '', '客户')
  assert.deepEqual(r.profile, { name: '发布', folder: '客户/研发', host: 'example.test', port: 2022, auth: 'key', username: 'dev' })
  assert.equal(r.keyHint, 'deployment'); assert.equal(r.phrase, 'xshell'); assert.equal(r.login, '')
  assert.equal(importMode(r, null, true), 'importAskKey')
  assert.equal(entries[0].xshellPhrase, 'test-only=='); assert.equal(entries[0].xshellPassword, undefined)
  assert.ok(needsXshellMaster(r, 'importAttachKey', { usePhrase: true }))
  assert.ok(!needsXshellMaster(r, 'importAskKey'))
  const supplied = { secret: { privateKey: 'test-only' }, keyName: 'new', rememberPassphrase: false }
  assert.deepEqual(importPayload(r, entries[0], 'importAttachKey', { usePhrase: true }, supplied),
    { profile: r.profile, ...supplied, xshell: 'test-only==' })
  secretFree(r)
  assert.equal(projected(text)[0].auth, 'key')
  assert.equal(projected(text.replace('Protocol=SSH', 'Protocol=TELNET'))[0].error, 'importProtocol')
  assert.equal(projected(text + '\n[connection]\nHost=second.test')[0].error, 'importFormat')
  assert.equal(projected(text.replace('Port=2022', 'UserName=other\nPassword=test-only'))[0].error, 'importFormat')
  assert.equal(projected(text.replace('Port=2022', 'Port=bad'))[0].error, 'badPort')
})

test('Xshell: password fields are opaque until explicit opt-in, never treated as plaintext', () => {
  const [entry] = parse('[CONNECTION]\nHost=web\nProtocol=SSH\n[CONNECTION:AUTHENTICATION]\nUserName=a\nMethod=0\nPassword=test-only==')
  const [r] = importRows([entry.meta], [], '', '')
  assert.equal(r.login, 'xshell'); assert.equal(r.auth, 'password')
  assert.equal(importMode(r, undefined, false), 'importAskPassword')
  assert.ok(!needsXshellMaster(r, 'importAskPassword'))
  assert.deepEqual(importPayload(r, entry, 'importAskPassword'), { profile: r.profile })
  const mode = importMode(r, null, true)
  assert.ok(needsXshellMaster(r, mode)); assert.equal(mode, 'importFromPassword')
  assert.deepEqual(importPayload(r, entry, mode), { profile: r.profile, xshell: 'test-only==' })
  assert.deepEqual(importPayload(r, entry, 'importEnterPassword', {}, { password: 'test-only:manual' }),
    { profile: r.profile, secret: { password: 'test-only:manual' } })
  secretFree(r)
})

test('CSV/TSV: handle quotes, translated columns, delimiter and password whitespace without leaking values', () => {
  const rows = parse('名称,主机地址,端口,用户名,分组,密码,协议,忽略\r\n"A, ""1""",a.test,2200,dev,组," test-only, x ",SSH,not-for-preview\nB,b.test,,ops,,,FTP,')
  assert.equal(rows[0].meta.name, 'A, "1"'); assert.equal(rows[0].meta.folder, '组')
  assert.equal(rows[0].password, ' test-only, x '); assert.equal(rows[1].meta.error, 'importProtocol')
  const tsv = parse('Host\tPort\tUsername\tPassword\nweb\t22\tuser\ttest-only')
  assert.equal(tsv[0].meta.host, 'web'); assert.equal(tsv[0].password, 'test-only')
  for (const d of [',', '\t']) {
    const plain = parse(`host${d}22${d}user${d}name\nweb${d}22${d}dev${d}test-only`)
    assert.equal(plain[1].password, 'test-only'); assert.equal(plain[1].meta.name, 'web')
    secretFree(meta(plain))
  }
  assert.throws(() => parse('Host,User,Username\na,b,c'), { message: 'importFormat' })
  assert.throws(() => parse('example.test,22,dev,"line 1\nuser@fake.test\nline 3"'), { message: 'importFormat' })
  assert.equal(projected('host,username,password\nh,test-only')[0].error, 'importFormat')
  secretFree(meta([...rows, ...tsv]))
})

test('JSON: whitelist fields; never accept supplied refs, pins, network options or stale imported ids', () => {
  const raw = { hostname: 'test.example', username: 'dev', label: 'lab', group: 'Team', password: 'test-only',
    keyId: 'not-for-preview', keyRef: { id: 'not-for-preview' }, network: { proxy: 'test-only' }, id: 'not-for-preview',
    pin: 'not-for-preview', __ignored: true, xshellPassword: 'not-for-preview' }
  const rows = parse(JSON.stringify({ profiles: [raw, { ...raw, username: 'bad user' }, { ...raw, group: '../test' },
    { ...raw, label: 'ssh://dev:test-only@server' }, { ...raw, port: [22] }, { ...raw, privateKey: 'bad' }] }))
  assert.deepEqual(meta(rows).map(r => r.error), [undefined, 'badUser', 'badFolder', 'importName', 'badPort', 'badKeyFile'])
  const [r] = importRows(meta(rows), [], '', '')
  assert.deepEqual(importPayload(r, rows[0], 'importFromPassword'), { profile: {
    name: 'lab', host: 'test.example', username: 'dev', port: 22, folder: 'Team', auth: 'password',
  }, secret: { password: 'test-only' } })
  const keyRef = { id: 'a', revision: 'b' }
  assert.deepEqual(importPayload(r, rows[0], 'a:b', { keyRef }), { profile: { ...r.profile, auth: 'key' }, keyRef })
  secretFree(meta(rows))
})

test('embedded keys: public-only preview, explicit point verification, no source-controlled algorithm or public key', () => {
  const privateKey = generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export({ type: 'sec1', format: 'pem' })
  const [item] = projected(JSON.stringify({ name: 'id_rsa', username: 'tester', host: 'demo', privateKey,
    publicKey: 'not-for-preview', keyType: 'RSA', verifyPoint: false, publicPreview: 'test-only' }))
  assert.equal(item.keyType, 'ECDSA')
  assert.equal(item.verifyPoint, true)
  assert.match(item.publicKey, /^ecdsa-sha2-nistp256 [A-Za-z0-9+/]+=*$/)
  assert.equal(item.publicPreview, undefined)
  secretFree(item)
  const [hint] = projected('ssh -i ~/.ssh/id_ed25519 ops@web.example')
  assert.equal(hint.keyType, undefined)
  assert.equal(hint.publicKey, undefined)
})

test('FinalShell: only SSH connection metadata, never re-interpret its opaque password or key id as a portable login', () => {
  const base = { name: 'Lab', host: 'host.test', port: 2222, user_name: 'ops', conection_type: 100,
    secret_key_id: 'test-only:key-id', password: 'test-only:ciphertext', privateKey: 'not-for-preview' }
  const entries = parse(JSON.stringify([base, { ...base, conection_type: 200 }]))
  const [item, other] = meta(entries)
  assert.equal(item.source, 'FinalShell'); assert.equal(item.username, 'ops'); assert.equal(item.auth, 'key')
  assert.ok(item.protectedLogin); assert.equal(importMode(item, null, true), 'importAskKey')
  assert.equal(other.error, 'importProtocol')
  secretFree(entries)
  secretFree(parse('{"host":"web","password":"test-only"}', 'demo_connect_config.json'))
})

test('MobaXterm: SSH bookmarks and standalone exports, no commands, passwords, proxy or non-SSH fields', () => {
  const params = ['0', 'dev.example', '2222', 'dev', '', '-1', '-1', 'not-for-preview', 'jump', '22', 'someone', '0', '0', '0',
    'C:\\not-for-preview\\demo.key'].join('%')
  const bookmark = `web= #109#${params}#MobaFont%10%236,236,236#0# #-1`
  const text = ['[Misc]', 'foo=bar', '[Bookmarks]', 'SubRep=Group\\Sub', 'ImgNum=42', bookmark, '[Bookmarks_1]',
    'second=#100#0%db.example%22%<default>%%%', 'VNC=#128#5%host%5900%test-only', '[Passwords]', 'web=test-only'].join('\r\n')
  const entries = parse(text, 'MobaXterm.ini')
  const [a, b, c] = meta(entries)
  assert.equal(a.source, 'MobaXterm'); assert.equal(a.folder, 'Group/Sub'); assert.equal(a.keyHint, 'demo.key')
  assert.equal(a.auth, 'key'); assert.equal(a.username, 'dev'); assert.equal(a.port, 2222)
  assert.equal(b.username, ''); assert.equal(b.folder, ''); assert.equal(c.error, 'importProtocol')
  assert.equal(projected(bookmark.replace('web=', 'host=; logout'), 'demo.moba')[0].host, 'dev.example')
  secretFree(entries)
})

test('DSH encrypted JSON stays on the backup path and cannot be mixed with profiles', () => {
  const backup = { format: 'local-ssh-console/vault', ciphertext: 'not-for-preview' }
  const input = { text: JSON.stringify(backup) }
  assert.deepEqual(parseImportSources([input]), { backup })
  assert.throws(() => parseImportSources([input, { text: 'user@a' }]), { message: 'importBackupAlone' })
  assert.throws(() => parse('   '), { message: 'importEmpty' })
  assert.throws(() => parse('{"privateKey":"test-only"'), { message: 'importFormat' })
  assert.throws(() => parse('user@host\n'.repeat(201)), { message: 'importLimit' })
})

test('mixed selection identifies each application without looking inside SecureCRT descriptions', () => {
  const sources = ['Host node\n User operator', '[Sessions\\Site]\nHostName=scp\nUserName=u\nPassword=test-only',
    'S:"SSH2 Authentications V2"=publickey,password\nS:"Hostname"=crt\nZ:"Description"=00000003\n[connection]\nHost=bad\nUserName=bad',
    '[HKEY_CURRENT_USER\\Software\\SimonTatham\\PuTTY\\Sessions\\Demo]\n"HostName"="putty"',
    '[CONNECTION]\nHost=xs', 'user@web.test', 'name,host,username\nVM,vm,test', '[{"host":"t"}]']
  const { entries } = parseImportSources(sources.map(text => ({ text })))
  assert.deepEqual(meta(entries).map(m => m.source), ['OpenSSH', 'WinSCP', 'SecureCRT', 'PuTTY', 'Xshell', 'SSH', 'CSV', 'JSON'])
  assert.deepEqual(meta(entries).map(m => m.host), ['node', 'scp', 'crt', 'putty', 'xs', 'web.test', 'vm', 't'])
  secretFree(entries)
})

test('selection handles missing accounts, changing folders, duplicates, explicit alternate and existing profile', () => {
  const list = projected('host,username,password\nweb,dev,test-only\nWEB,dev,other\napi,,test-only')
  assert.equal(importRows(list, [], '', '')[2].error, 'importMissingUser')
  const rows = importRows(list, [], 'tester', 'group/sub')
  assert.equal(rows[2].profile.username, 'tester'); assert.equal(rows[0].profile.username, 'dev')
  assert.equal(importMode(rows[2], null, true), 'importAskPassword')
  assert.equal(importMode(rows[0], { mode: 'importAskPassword' }, true), 'importAskPassword')
  assert.equal(importRows(list, [rows[0].profile], 'tester', 'group/sub')[0].error, 'importDuplicate')
  assert.equal(importRows(list, [], 'tester', '../bad')[0].error, 'badFolder')
  assert.equal(rows[1].repeated, true)
  const selected = (excluded, preferred) => selectedImportRows(rows, new Set(excluded), new Map(preferred)).map(r => r.index)
  assert.deepEqual(selected(), [0, 2]); assert.deepEqual(selected([0]), [2])
  assert.deepEqual(selected([], [[rows[1].id, 1]]), [1, 2]); assert.deepEqual(selected([1], [[rows[1].id, 1]]), [2])
  const changed = importRows(list, [], 'tester', 'different')
  assert.deepEqual(selectedImportRows(changed, new Set(), new Map([[rows[1].id, 1]])).map(r => r.index), [1, 2])
})
