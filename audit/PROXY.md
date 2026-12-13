# SSH 会话代理：路由、验证与安全审查

审查日期：2026-12-12。针对 DSH 0.3.0-alpha.1 的本机代理解析与代理握手。查看了安装版 `@deepseek-ai/dsh-http-proxy` 说明：该包负责 HTTP fetch，不能替代 SSH 原始 TCP 套接字，也不提供完整的系统代理或 SOCKS5 解析。本次不修改 DSH 全局网络设置，不新增 npm 包，不安装远端服务。

## 模式与优先级

每条资料可选择直连（默认）、系统或手动。手动模式输入含协议和端口的完整代理地址，协议为 `http`、`https`、`socks4` 或 `socks5`，端口为 1–65535。SOCKS4 使用空用户 ID，目标为 IPv4 或经 SOCKS4a 交给代理解析的域名。其余手动协议的用户名和密码可都不填；若认证则两者必须成对、各 1–255 个 UTF-8 字节，不接受控制字符，HTTP(S) Basic 用户名还不能含冒号。手动代理模式不应用系统绕过规则，代理连接或认证失败不会改走直连。

`system` 在 DSH Host 解析，隔离的 SSH Worker 只接收已解析路由。顺序如下：

1. 优先判断 Host 环境的 `NO_PROXY`，命中才直接连接。支持 `*`、主机及域名后缀（含 `.example.com` 和 `*.example.com`）、可选端口、IPv4/IPv6 字面量和 CIDR。按字面目标匹配，不为判断绕过而解析域名。IPv6 限定端口用 `[::1]:22` 格式。
2. 首个非空值 `ALL_PROXY` → `HTTPS_PROXY` → `HTTP_PROXY`。各变量包括 `NO_PROXY` 都先取小写、再大写；Windows 环境变量通常不区分大小写。支持 `http://`、`https://`、`socks5://`、`socks5h://`、无协议的 `host:port`（视为 HTTP）及 URL 编码的代理账号。默认端口分别为 80、443、1080。**代理变量名不是加密方式**：例如 `HTTPS_PROXY=http://proxy:8080` 对代理仍是明文 HTTP CONNECT。使用的是 DSH Host 启动环境，修改系统环境变量后通常需要重启 DSH。插件不主动读取项目或用户 `.env` 文件。
3. 上述代理变量都未设置时，按运行平台读取静态设置。若配置缺失、命令不可用、指定协议不支持或无法可靠读取，返回错误，**不会因为读取失败而自动直连**。单次系统命令最长 1.8 秒，系统读取总预算约 4.2 秒，单次输出上限 64 KiB。

| 平台 | 读取范围及解释 |
|---|---|
| Windows | 使用系统目录中的 `reg.exe query` 单独读取 HKCU Internet Settings 的 ProxyEnable、ProxyServer、ProxyOverride、AutoConfigURL、AutoDetect。识别共用代理或按目的协议指定的条目；优先 `socks5`、`socks`、共用、`https`、`http`。命中 `ProxyOverride` 中明确的 `;` 分隔通配符或 `<local>` 时直连。不读取 WinHTTP 服务账号、组策略及二进制拨号连接配置。`socks` 字段按 SOCKS5 解释，不尝试 SOCKS4。 |
| macOS | 固定调用 `/usr/sbin/scutil --proxy`，只读取最外层全局静态配置和对应 ExceptionsList，优先 SOCKS、HTTPS、HTTP。识别 ExcludeSimpleHostnames；不让嵌套的按接口配置覆盖全局目标或加入全局绕过。无系统钥匙串读取。 |
| Linux | 在标准变量之外支持 `/usr/bin/gsettings` 的 GNOME `org.gnome.system.proxy` 手动配置与 `ignore-hosts`。共用代理优先 HTTP，否则 SOCKS → HTTPS → HTTP。只读取必要的模式、绕过列表、主机、端口和 HTTP 是否需要认证，不读取已保存的凭据。仅 KDE、无 GNOME 命令或无桌面的环境请使用环境变量或按会话配置。 |

静态设置中的 `https` 通常表示“用于 HTTPS 目标的代理”，裸主机端口按 HTTP CONNECT 处理；若到代理本身要求 TLS，应明确选 `https` 或将相应环境变量设为 `https://`。系统自动配置脚本和自动发现不在支持范围：不下载或运行 PAC，不做 WPAD 探测；能识别的自动模式拒绝。仅支持 Basic 和 SOCKS5 用户名/密码，不支持 NTLM、Kerberos 或系统单点登录。

## 安全边界

- [Host 解析器](../lib/proxy.js) 的系统命令仅在用户选系统模式且未从环境解析代理时调用。固定程序路径和参数，不搜索 PATH，不启动 shell，不接受任意命令、代理脚本、证书覆盖或注入式头部，限制子进程环境。系统目录与配置来源仍须可信。Windows 依赖可信的 `SystemRoot`。系统命令执行失败只返回约定错误码，不回显 stdout、stderr 或原始异常。
- [Worker 握手](../lib/proxy-socket.cjs) 只使用 Node 内置 `net`、`tls`。套接字只拨代理地址，SSH 目标域名放在 CONNECT 请求或 SOCKS5 地址字段中交给代理解析。代理主机本身若为域名，则由本机解析。只在代理确认成功后交出暂停的套接字；握手后附带的 SSH 识别字节会保留。HTTP 响应头限制 16 KiB；握手总时限 10 秒，错误时关闭套接字。CONNECT 不跟随重定向；SOCKS5 只接受主动请求的认证方式。
- HTTPS 使用至少 TLS 1.2，明确开启证书及身份验证，域名使用 SNI。绝不在证书验证失败时切换到 HTTP。HTTP Basic 与 SOCKS5 用户名/密码**不对代理这一跳加密**；仅适用受信任的本机代理或受保护链路。跨网段建议使用 HTTPS 代理。代理能观察目的地址、时间、流量模式和部分 SSH 握手元数据，验证 SSH 主机指纹不可省略。
- 代理凭据与 SSH 凭据必须分离；握手模块只从已解析的代理对象取认证信息，目标只取 `host` 与 `port`。系统模式解析结果可能包含环境提供的秘密，不能进入 UI、AI、日志或备份。手动保存凭据的加密、自动重连代次及会话授权由外层插件负责。内存字符串不承诺即时清零。
- 固定错误码：`badProxy`（格式）、`systemProxyMissing`（缺少可用系统设置或读取失败）、`systemProxyUnsupported`（不支持的自动配置、协议或认证）、`proxyConnect`（连接或握手被拒）、`proxyAuth`（认证）、`proxyTls`（TLS 验证或握手）、`timedOut`、`cancelled`。

## 复核与验收

在插件源码目录用 Node 24 执行：

```powershell
node --test --test-isolation=none --test-reporter=spec test/proxy.test.js
```

[15 组测试](../test/proxy.test.js) 在 Windows Node 24.19.0 与 DSH Desktop Electron 44.11.5 / Node 24.22.3 两套运行时各 15/15 通过。包括三平台**模拟**系统设置、macOS 嵌套作用域、变量优先级、绕过匹配、取消、配置拒绝、HTTP CONNECT 限长与分片、SOCKS5 认证与 IPv4/IPv6/域名、协议拒绝、TLS 不可信证书阻断及可信证书接受、无响应超时，并通过本机 HTTP 隧道完成 SSH 密钥交换、主机校验、密码登录和测试命令回显。TLS 测试仅在测试线程临时信任生成的内存证书，结束恢复，不改操作系统信任库。环回服务器仅监听 `127.0.0.1` 的临时端口，SSH 目标为内存测试服务，没有调用系统命令解释器。

测试未读取用户实际代理设置、私钥和口令，未访问外部代理或生产服务器，未在真实 macOS/Linux 设备执行系统命令。静态审查没有发现隐藏上报、密钥收集或投毒迹象，但不代表外部代理、系统配置、宿主及加密库均经过独立安全认证。
