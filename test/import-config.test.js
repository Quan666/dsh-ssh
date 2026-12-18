import test from 'node:test'
import assert from 'node:assert/strict'
import { parseClientConfig } from '../ui/import-config.js'

const parse = (lines, name) => parseClientConfig(lines.join('\r\n'), name)
const reg = name => `[HKEY_CURRENT_USER\\Software\\SimonTatham\\PuTTY\\Sessions\\${name}]`
const ini = name => `[Sessions\\${name}]`

test('leaves other formats, comments, and unrelated INI and registry keys to the caller', () => {
  for (const text of ['', '# Host ignored', 'ssh user@example.test -p 22', 'ssh://demo@example.test',
    '{"Host":"example.test"}', '[{"Host":"example.test"}]', 'Host,Port,User\nhost.test,22,dev',
    'Host\tUserName\tPort\nhost.test\tdev\t22', 'host\t22\tdev\tsecret', '[CONNECTION]\nHost=host.test\nPort=22',
    '[other]\nHostName=host.test', 'User dev\nPort 22', 'S:"Theme"=light',
    'REGEDIT4\n[HKEY_CURRENT_USER\\Software\\Other\\Sessions\\item]\n"HostName"="test"']) {
    assert.equal(parseClientConfig(text), null)
  }
  assert.equal(parseClientConfig('host\tbroken\tuser\tsecret'), null)
  assert.equal(parseClientConfig('host\tbroken\tuser', 'data.tsv'), null)
})

test('OpenSSH: global and trailing defaults, multiple aliases, quotes and first-value semantics', () => {
  const result = parse(['\uFEFF# test', 'Include ~/.ssh/nonexistent*', 'User = "shared"', '',
    'HoSt=web web2 # ignored', '  HostName=web.example', '  Port 2222', '  Port 3333', '  User ignored',
    '  IdentityFile "C:\\keys\\deploy #2.pem" # not a path', '  IdentityFile ~/.ssh/other',
    'Host db', '  HostName 2001:db8::1', 'Host WEB db', '  Port 2200',
    'Host app.example', 'Host *', '  Port 222', '  IdentityFile ~/.ssh/default\\ key'])
  const web = { line: 5, host: 'web.example', username: 'shared', port: 2222, auth: 'key', keyHint: 'deploy #2.pem' }
  assert.deepEqual(result, { source: 'OpenSSH', rows: [
    { ...web, name: 'web' }, { ...web, name: 'web2' },
    { line: 12, name: 'db', host: '2001:db8::1', username: 'shared', port: 2200, auth: 'key', keyHint: 'default key' },
    { line: 16, name: 'app.example', host: 'app.example', username: 'shared', port: 222, auth: 'key', keyHint: 'default key' },
  ] })
  assert.deepEqual(parseClientConfig('Host *\rPort 2345\rHost sample\rPort 22').rows,
    [{ line: 3, host: 'sample', name: 'sample', port: 2345, auth: 'password' }])
})

test('OpenSSH: no Match, wildcard, dynamic endpoint, command, reference or network side effects', () => {
  assert.deepEqual(parse(['Host * !except', ' User not-a-default', 'Host *.test skip?', ' Port 1234',
    'Host node', '  IdentityFile none', '  LocalForward 1000 other:80', '  ProxyJump not-imported',
    '  ProxyCommand not-imported', '  RemoteCommand not-imported', 'Match exec "not-imported"',
    '  User skip-me', '  HostName other', 'Host ${NAME}', '  User other', 'Host backup',
    '  User ${USER}', '  IdentityFile ~/.ssh/%h', 'Host bad', ' HostName %h.invalid']).rows, [
    { line: 5, name: 'node', host: 'node', port: 22, auth: 'password' },
    { line: 16, name: 'backup', host: 'backup', port: 22, auth: 'password' },
    { line: 19, error: 'importFormat' },
  ])
  assert.deepEqual(parse(['Host *', 'Port 2022', 'Host *.example']).rows, [])
  assert.deepEqual(parse(['Host literal *.example blocked !Blocked', 'HostName web.test']).rows,
    [{ line: 1, host: 'web.test', name: 'literal', port: 22, auth: 'password' }])
})

test('OpenSSH: malformed fields never become raw error messages or a default destination', () => {
  assert.deepEqual(parse(['Host', 'Host a', 'Port -2', 'Host b', 'Port 1e2', 'Host c', 'Port 65536',
    'Host d', 'HostName "unclosed', 'Host e', 'HostName ssh://name:secret@other', 'Host f', 'Port']).rows,
  [1, 2, 4, 6, 8, 10, 12].map(line => ({ line, error: [1, 8, 10].includes(line) ? 'importFormat' : 'badPort' })))
})

test('PuTTY: registry DWORD, escaped Windows path, percent-escaped names and no other settings', () => {
  const result = parse(['\uFEFFWindows Registry Editor Version 5.00', '', reg('Default%20Settings'),
    '"HostName"="not-used"', reg('%E6%B5%8B%E8%AF%95%20+%20dev'), '"HostName"="test.example"',
    '"UserName"="operator"', '"Protocol"="ssh"', '"PortNumber"=dword:000008AE',
    '"PublicKeyFile"="C:\\\\secret\\\\deploy.ppk"', '"ProxyPassword"="never-return"',
    '"RemoteCommand"="never-return"', '"PortForwardings"="never-return"',
    '[HKEY_CURRENT_USER\\Software\\SimonTatham\\PuTTY\\SshHostKeys]', '"HostName"="ignore.me"',
    reg('second'), '"HostName"="[2001:db8::2]"', '"UserName"=""'])
  assert.deepEqual(result, { source: 'PuTTY', rows: [
    { line: 5, name: '测试 + dev', host: 'test.example', username: 'operator', port: 2222, auth: 'key', keyHint: 'deploy.ppk' },
    { line: 16, name: 'second', host: '[2001:db8::2]', port: 22, auth: 'password' },
  ] })
})

test('PuTTY: reject other protocols, malformed ports and absent host without cross-section leakage', () => {
  assert.deepEqual(parse([reg('t'), '"Protocol"="telnet"', '"HostName"="example.test"',
    reg('b'), '"PortNumber"=dword:0000ABxx', '"HostName"="node"', reg('empty'), '"UserName"="operator"',
    reg('s'), '"Protocol"="serial"', reg('z'), '"HostName"="host"', '"PortNumber"=dword:00000000']).rows, [
    { line: 1, error: 'importProtocol' }, { line: 4, error: 'badPort' }, { line: 7, error: 'importFormat' },
    { line: 9, error: 'importProtocol' }, { line: 11, error: 'badPort' },
  ])
})

test('only accept unambiguous PuTTY user@host targets and reject conflicting INI endpoints', () => {
  assert.deepEqual(parse([reg('legal'), '"HostName"="operator@host.example"', '"UserName"=""',
    reg('bad'), '"HostName"="operator:secret@lost.example"',
    reg('ambiguous'), '"HostName"="extra@lost.example"', '"UserName"="user"']).rows, [
    { line: 1, name: 'legal', host: 'host.example', username: 'operator', port: 22, auth: 'password' },
    { line: 4, error: 'importFormat' }, { line: 6, error: 'importFormat' },
  ])
  assert.deepEqual(parse([ini('bad'), 'HostName=x', 'HostName=y']).rows, [{ line: 1, error: 'importFormat' }])
  assert.deepEqual(parse(['S:"Hostname"=x', 'S:"Hostname"=y']).rows, [{ line: 2, error: 'importFormat' }])
})

test('WinSCP: select only sites, decode folders/metadata and marker, not secrets or tunnels', () => {
  const result = parse(['[Configuration\\Interface]', 'HostName=elsewhere', ini('Default%20Settings'),
    'UserName=ignore', ini('%EF%BB%BFTeam%20A/Sub%2FServer%201'), 'HostName=server.example',
    'PortNumber=2222', 'UserName=%EF%BB%BF%E7%94%A8%E6%88%B7', 'FSProtocol=2',
    'PublicKeyFile=C:%5Cprivate%5Cdeploy%20key.ppk', 'Password=REDACTED', 'Passphrase=REDACTED',
    'TunnelPublicKeyFile=hidden', 'TunnelHostName=hidden', 'ProxyPassword=hidden', 'PostLoginCommands=hidden',
    '[Configuration\\Other]', 'UserName=hidden', ini('space'), 'IsWorkspace=1', 'Link=ignore',
    ini('two'), 'hostname=host.test', 'Password=', 'FSProtocol=0', ini('three'), 'HostName=solo'])
  assert.deepEqual(result, { source: 'WinSCP', rows: [
    { line: 5, name: 'Server 1', folder: 'Team A/Sub', host: 'server.example', port: 2222, username: '用户',
      auth: 'key', keyHint: 'deploy key.ppk', protectedLogin: true },
    { line: 22, name: 'two', host: 'host.test', port: 22, auth: 'password' },
    { line: 26, name: 'three', host: 'solo', port: 22, auth: 'password' },
  ] })
})

test('WinSCP: reject FTP, WebDAV, S3, unknown protocols and invalid ports; do not echo errors', () => {
  for (const fs of ['5', '6', '7', 'ftp', 'unexpected']) {
    assert.deepEqual(parse([ini('bad'), 'HostName=hidden', `FSProtocol=${fs}`]).rows, [{ line: 1, error: 'importProtocol' }])
  }
  for (const port of ['65536', '0', '0x16', '2.1', '', '22:secret']) {
    assert.deepEqual(parse([ini('bad'), 'HostName=example', `PortNumber=${port}`]).rows, [{ line: 1, error: 'badPort' }])
  }
  assert.deepEqual(parse([ini('bad'), 'HostName=foo%00bar']).rows, [{ line: 1, error: 'importFormat' }])
})

test('SecureCRT: one SSH2 session per file, hex SSH port, relative folder and filename hint', () => {
  const result = parse(['S:"Username"=user', 'S:"Password V2"=not-for-import', 'S:"Protocol Name"=SSH2',
    'D:"Port"=00000017', 'S:"Hostname"=server.test', 'D:"[SSH2] Port"=000008ae',
    'S:"Identity Filename V2"=${VDS_USER_DATA_PATH}\\private\\id_ed25519', 'S:"Firewall Name"=hidden',
    'S:"Login Script V3"=hidden', 'Z:"Description"=00000002', ' S:"Username"=hidden', ' S:"Hostname"=hidden',
    'S:"Monitor Username"=hidden'], 'Config\\Sessions\\研发\\Asia\\Test node.INI')
  assert.deepEqual(result, { source: 'SecureCRT', rows: [{ line: 5, name: 'Test node', folder: '研发/Asia',
    host: 'server.test', port: 2222, username: 'user', auth: 'key', keyHint: 'id_ed25519', protectedLogin: true }] })
  assert.deepEqual(parse(['S:"Hostname"=server.test', 'S:"Password"=']).rows,
    [{ line: 1, host: 'server.test', port: 22, auth: 'password' }])
})

test('SecureCRT: do not import defaults, non-SSH protocols, or invalid port numbers', () => {
  for (const path of ['Sessions/Default.ini', 'Sessions/folder/__FolderData__.ini']) {
    assert.deepEqual(parse(['S:"Hostname"=default'], path).rows, [])
  }
  assert.deepEqual(parse(['S:"Protocol Name"=Telnet', 'S:"Hostname"=other']).rows, [{ line: 2, error: 'importProtocol' }])
  assert.deepEqual(parse(['S:"Protocol Name"=SSH2']).rows, [{ line: 1, error: 'importFormat' }])
  assert.deepEqual(parse(['S:"Hostname"=test', 'D:"[SSH2] Port"=00010000']).rows, [{ line: 1, error: 'badPort' }])
})

test('bound output, fields and input before amplification; skip large opaque values and blank lines', () => {
  const limit = { message: 'importLimit' }
  const aliases = Array.from({ length: 201 }, (_, i) => `node${i}`)
  assert.equal(parse([`Host ${aliases.slice(0, 200).join(' ')}`]).rows.length, 200)
  assert.throws(() => parse([`Host ${aliases.join(' ')}`]), limit)
  assert.throws(() => parse(aliases.map(a => `Host ${a}`)), limit)
  assert.throws(() => parse(aliases.map(ini)), limit)
  assert.throws(() => parse(['Host a b', 'User ' + 'x'.repeat(4097)]), limit)
  assert.throws(() => parseClientConfig('x'.repeat(8 * 1024 * 1024 + 1)), limit)
  assert.deepEqual(parseClientConfig('\n'.repeat(100000) + ini('safe') + '\nHostName=test\nPassword=' + 'x'.repeat(1000000)).rows,
    [{ line: 100001, host: 'test', name: 'safe', auth: 'password', port: 22, protectedLogin: true }])
})
