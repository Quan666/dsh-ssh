Object.assign(words, {
  proxyDirect: ['直连', 'Direct'], proxySystem: ['系统', 'System'], proxyManual: ['手动', 'Manual'], socks4: ['SOCKS4', 'SOCKS4'],
  proxyLoginToggle: ['使用账号密码', 'Use login'],
  proxyHostOnly: ['请输入 http、https、socks4 或 socks5 地址，如 socks5://127.0.0.1:7890。账号密码请单独填写。', 'Use http, https, socks4 or socks5, e.g. socks5://127.0.0.1:7890. Enter credentials separately.'],
  proxySaved: ['已存代理凭据', 'Saved proxy login'], proxyKeep: ['保留', 'Keep'],
  proxyReplace: ['更换', 'Replace'], proxyClear: ['清除', 'Remove'],
  pfForward: ['转发端口', 'Forward a port'], pfAddress: ['本地地址', 'Local address'],
  pfRemote: ['远端', 'Remote'], pfLocal: ['本地', 'Local'], pfAssigned: ['自动分配', 'Auto-assign'],
  pfStatus: ['状态', 'Status'], pfMode: ['类型', 'Type'], pfActions: ['操作', 'Actions'],
  pfCopy: ['复制本地地址 {address}', 'Copy local address {address}'],
  pfLocalRange: ['请填 0 自动分配，或使用 1024–65535。', 'Enter 0 for automatic assignment, or use 1024–65535.'],
  pfDuplicate: ['此本地端口已被另一条规则使用。', 'Another rule uses this local port.'],
  pfAutoNext: ['保存后，此规则将在下次连接时自动开启。', 'After saving, this rule will start on the next connection.'],
  pfManualHint: ['此规则尚未自动开启。修改并保存后将在连接时开启。', 'Edit and save this manual rule to start it on connect.'], pfRemove: ['移除', 'Remove'],
  pfRule: ['转发规则 {n}', 'Forwarding rule {n}'], pfRemoveRule: ['移除第 {n} 条规则', 'Remove rule {n}'],
})
Object.assign(glyphs, {
  pfStart: 'M6 4 20 12 6 20Z', pfStop: 'M5 5h14v14H5Z', pfDone: 'M4 12.5 9 18 20 6',
  pfWarn: 'M12 3 22 20H2L12 3ZM12 9v4m0 3v.4',
})
