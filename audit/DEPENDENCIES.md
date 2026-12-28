# SSH 依赖审查与复查方法

审查日期：2026-12-12（本机时间）。范围：本目录的手动复查工具、`../vendor/`、PTY 与受限本机端口转发，不包括宿主整体、配置和安装流程。**这是针对非交互 `exec`、用户专用 PTY `shell` 和回环 `direct-tcpip` 的裁剪版，不是完整的 npm `ssh2`。** 本次检查没有发现投毒、隐藏联网、窃取凭据或后门的证据，不能据此保证没有漏洞。

## 交付物和边界

- [入口](../vendor/index.cjs) 提供 `Client`、`utils.parseKey`、`utils.generateKeyPairSync` 和延迟加载的 `Server`。生产代码只需 `const { Client, utils } = require('./vendor/index.cjs')`。`Server` 仅供测试代码显式绑定 `127.0.0.1` 的环回测试；**不是**库级监听限制，插件运行时不得启动它。
- SSH 依赖共 25 个文件：22 个可读 `.cjs` 和 3 份保留原文的许可证，摘要及字节数以当前清单和离线自检为准。没有 `node_modules`、内嵌包清单、安装钩子、原生插件、WASM、预编译二进制、示例或测试密钥文件。安装时依赖部分没有要执行的脚本，不需要 npm、编译器或联网。发起 SSH 连接本身仍需要目标可达。
- 所有库内模块引用都指向明确的相对 `.cjs` 路径；其余只用 `node:assert`、`node:buffer`、`node:crypto`、`node:dns`、`node:events`、`node:net`、`node:stream`、`node:util`。这里的“纯 JS”指分发源码，不表示脱离 Node 内置密码库。审查脚本不在运行时引用链上。

## 官方来源与身份校验

直接 HTTPS 读取 `registry.npmjs.org/<name>/<version>` 和下表固定 tarball，不使用本机 npm 配置、镜像、认证或生命周期。下载后先校验压缩包 **SHA-512**，再在内存中取文件。GitHub 只用于按固定提交比对，不从 GitHub 生成最终代码。

| 固定 npm 包（链接为原包） | 对照 GitHub 提交 | 逐字节一致的文件数 | 保留的许可 |
| --- | --- | ---: | --- |
| [ssh2@1.17.0](https://registry.npmjs.org/ssh2/-/ssh2-1.17.0.tgz) | [mscdex/ssh2 · 844f1edfc41589737671f96a4f4e76afdf46abd4](https://github.com/mscdex/ssh2/tree/844f1edfc41589737671f96a4f4e76afdf46abd4) | 25 | [MIT](../vendor/ssh2/LICENSE) |
| [asn1@0.2.6](https://registry.npmjs.org/asn1/-/asn1-0.2.6.tgz) | [joyent/node-asn1 · c80ab61a3ba35d77deb0a44b9c2bb7abc246dc09](https://github.com/joyent/node-asn1/tree/c80ab61a3ba35d77deb0a44b9c2bb7abc246dc09) | 8 | [MIT](../vendor/asn1/LICENSE) |
| [bcrypt-pbkdf@1.0.2](https://registry.npmjs.org/bcrypt-pbkdf/-/bcrypt-pbkdf-1.0.2.tgz) | [joyent/node-bcrypt-pbkdf · 15fa7399a1090ba70d855764f7ace23003bf45f3](https://github.com/joyent/node-bcrypt-pbkdf/tree/15fa7399a1090ba70d855764f7ace23003bf45f3) | 3 | [Blowfish BSD-3-Clause、bcrypt_pbkdf 及 JS 优化的许可全文](../vendor/bcrypt-pbkdf/LICENSE) |

比较的是原包中所有 `lib/` 普通文件，以及存在的根目录 `index.js`、`install.js`、`package.json`、`LICENSE`。不等于比较两个完整归档。`ssh2` 元数据未给出 `gitHead`，改由 [v1.17.0 标签对象](https://api.github.com/repos/mscdex/ssh2/git/tags/5c506eb0989fd00147ae97833bcb2cd13ac4f515) 定位提交。GitHub API 返回该标签、对应提交及 `asn1` 提交的 `verification.verified=true`；`bcrypt-pbkdf` 提交未签名。后两个包的 `gitHead` 与表中一致。GitHub 的状态不是本地独立验证发布者身份。

压缩包 SRI（不是改写后文件的摘要）：

```text
ssh2@1.17.0       sha512-wPldCk3asibAjQ/kziWQQt1Wh3PgDFpC0XpwclzKcdT1vql6KeYxf5LIt4nlFkUeR8WuphYMKqUA56X4rjbfgQ==
asn1@0.2.6        sha512-ix/FxPn0MDjeyJ7i/yoHGFt/EX6LyNbxSEhPPXODPL+KB0VPk86UYfL0lMdy+KCnv+fmvIzySwaK5COwqVbWTQ==
bcrypt-pbkdf@1.0.2 sha512-qeFIXtP4MSoi6NLqO12WfqARWWuCKi2Rn/9hJLEmtB5yTNr9DqFWkJRCf2qShWzPeAMRnOgCrq0sg/KLv5ES9w==
```

[固定公钥、签名和校验代码](./sources.cjs) 使用 Node `crypto.verify('sha256', …)` 验证三份 `dist.signatures` 对 `name@version:sha512-…` 的 ECDSA P-256 签名，均通过。[npm 公钥](https://registry.npmjs.org/-/npm/v1/keys) 的 keyid、公钥和过期时间另与 [Corepack v0.31.0 固定提交](https://github.com/nodejs/corepack/blob/c11891152c3b662d52f0135a1a7763f8deaf287f/config.json) 交叉核对，一致。`ssh2` 使用 `SHA256:DhQ8wR5APBvFHLF/+Tc+AYvPOdTpcIDqOhxsBHRwC7U`；另两个包使用旧密钥 `SHA256:jl3bwswu80PjjokCgh0o2w5c2U4LhQAE57gj9cz1kzA`，分别在 2021、2018 年发布，该密钥已于 2025-01-29 过期。后两项只是历史签名的数学验证，无法证明签署时间或当前有效性。注册表签名不是作者签名，也不证明源代码安全。

## 缩减与审查结果

[复现脚本](./reproduce.cjs) 逐文件列出允许项、原始行号（从 1 开始，含两端）、替换文本和统一的引用改写。每次升级应先重新审查，不要套用旧行号。

1. 原版 `ssh2` 的 `install.js` 会经 `child_process.spawnSync` 及 shell 启动 `node-gyp`；未执行、未分发。没有安装 `cpu-features`、`nan` 或其他可选原生包。移除 CPU 探测、`sshcrypto.node` 加载、所有 binding 分支及其源码；即使系统中有同名包或二进制也没有回退加载路径。删除携带内嵌 WASM、文件及浏览器加载逻辑的 Emscripten Poly1305 和相应 ChaCha20 算法；`init` 为已完成的 Promise，保留异步调用顺序。原名带 `Native` 的剩余类是调用 Node 内置密码 API 的 JS 实现。默认传输密码为 AES-GCM/CTR，不再协商 ChaCha20；压缩只支持 `none`，`zlib.cjs` 只剩普通包读写器。仅支持已删算法的对端或私钥可能不再兼容。
2. 从上游 SSH 库移除 SSH Agent、Pageant/Cygwin、HTTP 代理组件、SFTP、`node-fs-compat`、子系统、环境变量转发、反向 TCP 转发、X11 及额外主机密钥公告处理。插件接入代理时使用独立的本机网络层，不依赖原包代理组件。由此删去读代理路径、调用本机程序、SFTP 文件操作及 `new Function` 兼容探测。客户端不接受反向通道，双方对需要回应的全局请求返回失败；仍保留协议解析器对部分消息的识别。只导出同步密钥生成；传输标识使用固定上游版本。主机签名和 `hostVerifier` 未改写。认证成功时拒绝无当前认证或重复成功并释放 `curAuth` 引用；RSA 用户认证只允许 SHA-2，不回退到 `ssh-rsa`/SHA-1。只提供旧签名或不通告受支持签名的服务端可能不能使用 RSA 登录。
3. `asn1` 仅用 `safer-buffer` 的 `Buffer.alloc`、`byteLength`、`isBuffer`；[兼容层](https://github.com/ChALkeR/safer-buffer/blob/e8ac214944eda30e1e6c6b7d7e7f6a21cf7dce7c/safer.js) 对这些 Node 24 已有 API 直接转发，因此改为 `node:buffer`。`bcrypt-pbkdf` 只使用 `tweetnacl.lowlevel.crypto_hash`；按[原接口](https://github.com/dchest/tweetnacl-js/blob/cce829e473b1ae299a9373b5140c713ee88f577f/nacl-fast.js#L1811-L1849) 用 `node:crypto` 计算输入前 `n` 字节的 SHA-512，写入 64 字节输出并返回 0；未改动 Blowfish 或 bcrypt 轮次逻辑。两个兼容包只作静态对照，未安装、未运行、未分发；对照用 `safer-buffer@2.1.2` 与 `tweetnacl@0.14.5` 原包的 npm 签名、SHA-512 也已核验。等价性仅针对调用到的 API，由下述 BER 字节及独立 bcrypt 向量检查，不宣称替换整个库。
4. 检查了模块依赖图、高风险 API、动态加载、混淆/双向控制字符、敏感信息路径、网络与本地 IO、协议处理和密钥操作。未在分发代码发现读取用户目录、凭据或环境变量、写文件、创建子进程、执行下载代码、动态求值、遥测、固定外联地址或额外进程持久化操作。自 v0.2.10 起，`constants.cjs` 不再内嵌上游公开的示例私钥；Ed25519 能力自检改用内存中临时生成的密钥对签验字节 `a`，不导出、不持久化，也不作连接身份或信任锚。网址出现在注释中，`exec` 向 SSH 对端发送请求而非在本机执行。
5. **仍有敏感能力**：`Client.connect` 使用调用方指定的套接字，或经 DNS/TCP 连接目标；可发送用户名、密码、签名、命令、终端参数与标准输入。连接期间有超时/保活定时器。`Server.listen` 能在调用者指定的地址监听。`debug` 可能记录完整命令与服务端输出，应关闭。上游缺少 `hostVerifier` 时默认信任主机，校验时仅显式 `false` 代表拒绝；调用方应比对可信指纹并严格返回布尔值，不能直接返回 Promise。默认列表或兼容分支仍有 SHA-1 等旧算法，调用方应限定协商算法。私钥和口令会存在 JS/Node 内存中；不保证清零。密钥解析、bcrypt 轮次和部分密码运算是同步的，应限制文件来源、大小、并发和运行时间，并隔离长耗时操作。对端内容和异常均不应被视为可信指令或原样记录为日志。

### 测试用 Ed25519 密钥生成修正

复测中发现上游测试密钥转换会删除 DER BIT STRING 的所有前导零，导致以 0 开头的 Ed25519 公钥偶发少于 32 字节。现只移除第一个“未使用位数”字节，严格检查长度和该字节，完整保留 32 字节公钥；修正同步纳入 `reproduce.cjs` 和发行散列。修正前 1,500 个随机样本有 5 个解析失败，修正后 Desktop 对 4,096 个内存样本验证公私钥匹配，含 16 个零开头样本，失败 0。该生成接口用于测试，不用于创建、替换或上传用户密钥。

### 用户专用终端增量审查

- 仍锁定原来的三个包、原始压缩包摘要和提交，未增加依赖。恢复上游 [Protocol.shell](https://github.com/mscdex/ssh2/blob/844f1edfc41589737671f96a4f4e76afdf46abd4/lib/protocol/Protocol.js#L1242-L1263)、[reqShell](https://github.com/mscdex/ssh2/blob/844f1edfc41589737671f96a4f4e76afdf46abd4/lib/client.js#L1826-L1843) 和[仅供测试端的 shell 分支](https://github.com/mscdex/ssh2/blob/844f1edfc41589737671f96a4f4e76afdf46abd4/lib/server.js#L916-L939)。已保留的 `reqPty`、`windowChange` 和 `Channel.setWindow` 无需改写。
- 与[上游多重载入口](https://github.com/mscdex/ssh2/blob/844f1edfc41589737671f96a4f4e76afdf46abd4/lib/client.js#L1249-L1309) 不同，本地 `Client.shell` 只请求 `xterm-256color`、行列和 SSH `shell`；支持中止 PTY 协商，不提供环境、代理、转发或预置命令选项。`Client.exec` 固定使用另外的非 PTY 会话，不传环境。移除了 `reqEnv` 与 `Protocol.env`。对端声明单包上限为零或传输量超过剩余 SSH 通道窗口时，客户端中断连接，以免零步长写循环或窗口计数下溢。上述改动都已纳入复现脚本。
- [Link](../lib/link.js) 只有显式调用 `openShell` 才会请求终端；同一连接至多一个用户 PTY 和一个独立 `exec`。终端使用独立一次性 `MessageChannel` 传递输入与原始 UTF-8/ANSI 输出，和 `exec` 的消息处理分开，不向工具返回终端字节。程序不启动本机解释器，不向远端发送初始化命令。服务器的登录脚本、提示符和 shell 历史由服务器自身决定。
- [工作线程](../lib/ssh-worker.cjs) 按需读取输出，每 25 毫秒最多从标准输出和标准错误各取 16 KiB，消费当前批次后才能发送下一批；SSH 窗口和流背压限制积压。每帧输入上限 16 KiB，客户端等待工作线程确认写入后再发送下一帧，不限制粘贴总长度。未完成写入合计上限 64 KiB 或 128 笔，窗口尺寸合并更新。终端创建超时 10 秒；单独关闭、拒绝或取消创建不会强制关闭 SSH，原有 `exec` 超时/取消或断开 SSH 则一并关闭终端。错误不回传对端原始异常。终端内容不可信，显示端仍须限制缓冲、禁用剪贴板控制和未授权操作。双通道只分离传输，不是同一远端帐号下的进程或文件权限隔离。

### 受限本机 TCP 转发增量审查

- 未增加任何 npm 包。复原自已验签比对的 `ssh2@1.17.0` 固定提交的 [Client.forwardOut](https://github.com/mscdex/ssh2/blob/844f1edfc41589737671f96a4f4e76afdf46abd4/lib/client.js#L1398-L1417)、[direct-tcpip 分支](https://github.com/mscdex/ssh2/blob/844f1edfc41589737671f96a4f4e76afdf46abd4/lib/client.js#L1671-L1673)、[Protocol.directTcpip](https://github.com/mscdex/ssh2/blob/844f1edfc41589737671f96a4f4e76afdf46abd4/lib/protocol/Protocol.js#L1036-L1072) 和[测试端接收分支](https://github.com/mscdex/ssh2/blob/844f1edfc41589737671f96a4f4e76afdf46abd4/lib/server.js#L608-L645)。在原始分支的基础上对客户端 API 增加登录成功、回环来源、目标地址白名单、TCP 端口、回调与未结通道上限检查；测试端也校验来源与目标。恢复范围和变换记录在复现脚本中，摘要列入离线清单。这一增量不涉及测试密钥生成；相关 `keygen` 修复应单独复核。
- [转发工作模块](../lib/forwarding.cjs) 只使用内置 `node:net` 和 `node:stream`。监听地址固定为本机 `127.0.0.1`，端口为 1024–65535 或 0（由系统分配，返回实际值）；目标限定为 `127.0.0.1`、`::1` 或 `0.0.0.0`，以及固定 1–65535 TCP 端口。`0.0.0.0` 仅作为目标字面值传输，连接语义由远端系统决定，不用于本机绑定。拒绝主机名、其他 IP 和额外绑定选项。启动仅说明本机监听成功，**不预先连接目标**。仅本机进程接入时发起 SSH 直连请求，是否允许由服务器决定。未恢复远端监听、反向转发、动态代理、域套接字、X11、Agent 或环境变量转发；不启动命令或上传程序。
- 监听规则不再设置固定条数上限，按每批 12 条分批启动，避免淹没控制队列。每个已认证 SSH 工作线程仍最多共用 16 个在途/已开 TCP 流；未获对端确认的 SSH 通道也有上限。通道协商超时 10 秒，迟到的成功应答立即关闭，不转发已取消连接的数据。通过 SSH 通道窗口、本地写入高水位和底层传输 `drain` 控制背压。半关闭后无数据 30 秒回收。停止时主动中止在途套接字和已有通道，等待释放端口；SSH 结束会统一回收。事件只包含规则 UUID、活动/错误/关闭类型和固定错误码，不上报 TCP 内容或远端诊断文本。
- 注意：**仅回环监听不等于按用户认证**。同机其他应用及账号也可能使用该端口，目标服务仍应有自身鉴权。避免为无鉴权管理接口常开转发；使用后停止。每次绑定端口 0 时分配的端口可能不同。SSH 断线、重连或停止会中断现有 TCP 连接；不能还原原有业务流或保证应用事务结果，需由连接应用核查。

## 已知公告和局限

- 审查时使用 [npm 批量公告接口](https://registry.npmjs.org/-/npm/v1/security/advisories/bulk) 与 [OSV 批量查询](https://api.osv.dev/v1/querybatch) 按 npm 生态、精确版本查询。三个分发包返回 `{}` 和 `{"results":[{},{},{}]}`，未命中；两个仅对照的包也未命中。[GitHub npm 公告](https://api.github.com/advisories?ecosystem=npm&affects=ssh2) 返回的 [CVE-2020-26301](https://github.com/advisories/GHSA-652h-xwhf-q4h6) 影响 `ssh2 < 1.4.0`，不覆盖本版。其余包按 npm 名称查询未命中。三个分发包按 `type=malware`、`type=unreviewed` 分别查询 GitHub 均返回空数组；三个上游仓库的公开安全公告接口也未返回记录。
- 协议级问题不能只看 npm 名称。例如 [Terrapin / CVE-2023-48795](https://osv.dev/vulnerability/CVE-2023-48795)：上游 `kex.cjs` 支持与对端协商 strict KEX，包含首包检查和序号复位；不能假定旧对端也支持。此版本移除了 ChaCha20，默认不提供 CBC；不要主动开启弱算法或将数据库未命中等同于免疫所有协议问题。
- 这是静态定向审查、来源对照与有限测试，不是密码学证明、逐行第三方独立鉴证、模糊测试或渗透测试。未审计 Node、Electron、操作系统、远端服务或其他插件。数据库可能遗漏新问题，源仓库与注册表也可能同时受损。自检使用同包清单，不能防止攻击者同时替换脚本、清单和源码；请保留可信副本，更新时复查并比对。复现脚本只支持上述固定 tar 结构，拒绝 HTTP 重定向，不运行远端脚本。

## 手动复查

在插件根目录用 Node 24 执行；**这些命令均不是安装步骤**。离线时只需第一条。

```powershell
node --no-addons --disallow-code-generation-from-strings --permission --allow-fs-read=.\audit --allow-fs-read=.\vendor .\audit\verify.cjs

# 以下显式联网：前两种重建方式仅访问 npm registry 和 codeload.github.com。
node .\audit\reproduce.cjs --compare
node .\audit\reproduce.cjs --to ..\ssh2-review-copy
# 仅向 npm、OSV 提交三个公开包的名称及版本。
node .\audit\reproduce.cjs --advisories
```

- [离线自检](./verify.cjs)：先验固定签名和[逐文件 SHA-512 清单](./vendor.sha512.json)，拒绝额外文件、缺失文件、符号链接和非白名单引用，再载入模块。检查 BER 已知字节、[OpenBSD 参考实现的三组 bcrypt_pbkdf 向量](https://github.com/golang/crypto/blob/v0.41.0/ssh/internal/bcrypt_pbkdf/bcrypt_pbkdf_test.go#L12-L57)（含 NUL、非 ASCII 和多块输出）、内存临时 Ed25519/加密 OpenSSH 私钥及错误口令、RSA-SHA2、AES-GCM/CTR 分片报文往返及篡改拒绝。测试使用的低轮次只为缩短测试，不是生产建议。没有读取用户密钥、启动监听或连接真实主机。
- `--compare` 在内存重新生成并逐字节比对 25 个文件和清单；`--to` 要求不存在的新目录，在旁边另写同名 `.sha512.json` 清单，不改动现有插件。`--advisories` 可再次查公告，命中或请求失败会报错。复查时若上游变更、签名轮换或缺失，应先核实原因，不要自动更新固定值。
- Windows Node **24.19.0**（上述受限模式）、Desktop **Electron 44.11.5 / Node 24.22.3**（`ELECTRON_RUN_AS_NODE=1`）离线自检均通过。新增 `0.0.0.0` 目标时，同步修改客户端和测试端的目标检查、复现脚本及对应两份文件的 SHA-512；未重新联网复现或查询公告。
- 本次终端增量另在两套运行时执行 `node --test --test-isolation=none test/link.test.js`，8/8 通过。仅使用临时本机回环和内存测试密钥验证指纹、口令、加密私钥、独立 `exec`、PTY 请求/拒绝/取消/10 秒超时、按键与 ANSI 回显、缩放、限流、并发和终止；普通 Node 下另验证 3 MiB 连续输出超过初始 SSH 接收窗口后仍完整到达。测试端为字节回显，不启动解释器。不代表已验证真实服务器、用户登录或界面渲染。
- 本机 TCP 转发测试已纳入全套回归，Windows Node 24.19.0 和 Desktop Node 24.22.3 各 11/11 通过，无跳过。测试使用内存临时密钥、受控回环 SSH 服务器和临时 TCP 回显，覆盖 33 条规则同时监听、分批启动及重连、IPv4/IPv6 目标、端口冲突、限制校验、超过 3 MiB 二进制、并发流上限、手动停止、监听中止、远端拒绝、真实 10 秒开通超时和迟到应答、SSH 断开与端口回收。测试确认 SSH 请求携带原始 `0.0.0.0` 目标，只有测试服务端将其映射至已登记的回环服务。不代表所有 SSH 服务器或系统都可直接连接该地址。
