# SSH 保险库：默认使用系统账号保护，可选主密码

复核日期：2026-12-13。范围为本插件[保险库](../lib/vault.js)、[共享 SSH 凭证](../lib/keys.js)、[系统密钥适配器](../lib/device-key.js)与[保险库合成测试](../test/vault.test.js)。业务目录的版本、保险库封装的版本和插件版本分别管理。只覆盖本地数据保护，不证明远端主机、其他插件或宿主整体可信。

## 如何选择

首次打开 SSH 面板时，若没有保险库，可直接查看空列表。查看列表不写入凭据，也不访问系统密钥服务。首次保存时默认使用当前操作系统账号保护数据，无需设置插件主密码；也可以先主动设置主密码。已有保险库沿用原来的保护方式和密文格式，不会因为默认值改变而自动转换。

| 方式 | 数据保存 | 再次启动 | 迁移和备份 |
|---|---|---|---|
| 系统保护（默认） | 每次新建或切换到此方式时生成独立的随机 256 位密钥，交给本机系统用户的保护机制。 | 用户打开 SSH 面板时，由应用自动请求系统账号解锁。系统可能要求确认。 | 必须另设备份密码，生成主密码格式的便携密文，不能直接把设备密文当作备份。 |
| 主密码 | 用主密码派生的 256 位密钥加密完整目录。 | 需要在本机插件里输入主密码，解锁一次后可在本次启动内使用。 | 直接导出可携带密文，用导出时的主密码恢复。改主密码不改变旧备份。 |

- **手动锁定后**，本次运行中重新打开面板不会自动解锁，须由用户点击解锁。锁定不删除已提交的密文。
- **没有恢复密钥。** 忘记主密码、备份密码，或无法取回原系统保护密钥时，对应密文无法恢复。换机、系统重装或迁移系统用户前请先导出便携加密备份，并与密码分开保管。不要通过聊天传递密码、密钥或备份明文。
- 已有保险库不能被新建操作覆盖。已有主密码库须先解锁，切换到系统保护还会再次验证原主密码；验证失败不创建系统项。系统保护不可用时会报错，不会降级到明文、空密码、固定密钥、设备标识派生密钥或其他方式。首次保存失败且仍无库时，可由用户主动设置主密码后再保存。
- 系统保护的边界通常是**操作系统登录身份**，不等于独立的用户主密码。尤其 Windows 当前用户 DPAPI 和已解锁的 Linux 登录密钥环，同一账号下的其他程序可能也能访问。若同机运行不受信任的程序或具备完全本机权限的 AI，应选择主密码、独立受限账号与受限工具环境；同一权限下已控制宿主、进程内存、调试器、剪贴板、原始私钥文件或终端界面均不是本插件的防护范围。
- 加密能发现密文和认证头被篡改，不能防止凭据文件被删、完整旧密文回滚或凭据副本离线猜测。密文长度、保护类型和系统项标识可见。不会保存主密码明文，但 JS 字符串、系统工具及原生库的中间副本无法保证即时清除。普通文件备份、旧版数据和磁盘残留也不由本模块负责擦除。

## 本地系统适配器

仅使用 Node 内置 API 和固定绝对路径的系统工具，无新 npm 包、安装脚本、常驻进程或远端服务。进程以 `spawn` 且 `shell:false` 启动，工作目录固定，使用最小独立环境，不继承用户 PATH、预加载变量、备用 PowerShell 模块路径或任意 D-Bus 命令型地址。单次帮助程序调用最多 30 秒、标准输入和标准输出各最多 8192 字节，错误流丢弃；锁定会发出中止信号。**不会将主密码、SSH 密码、私钥文件、私钥口令或代理密码传给系统程序**。只传随机设备密钥或其系统密文，写入走标准输入，读取走被捕获的标准输出；不会把密钥放在命令行参数或环境变量中。路径、密钥和原始诊断不会作为插件错误返回。

| 平台 | 操作与前提 |
|---|---|
| Windows | 固定 `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe`，`-NoLogo -NoProfile -NonInteractive`，只传固定 PowerShell 程序。使用 [.NET ProtectedData / DPAPI](https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.protecteddata.protect?view=windowsdesktop-9.0) 的 `CurrentUser` 范围及应用专用固定附加上下文。该上下文不是密码。标准输入/输出只传 Base64；系统密文与业务密文一同保存，不创建单独的 Vault 钥匙串项。非标准 Windows 安装路径、策略禁止 PowerShell 或用户配置文件不可用时，系统保护可能不可用。 |
| macOS | 固定 `/usr/bin/security`，通过 [`login-keychain`](https://github.com/apple-oss-distributions/Security/blob/main/SecurityTool/macOS/keychain_list.c) 获取当前登录钥匙串的绝对路径。仅接受标准 `…/Library/Keychains/login.keychain` 或 `login.keychain-db`，拒绝危险引号、反斜杠、换行、控制字符、父级目录等。使用 [Apple security 的 `-i` 模式](https://github.com/apple-oss-distributions/Security/blob/main/SecurityTool/macOS/security.c) 从管道读取单行命令，随机密钥只用十六进制，行长有界。使用[通用密码](https://github.com/apple-oss-distributions/Security/blob/main/SecurityTool/macOS/keychain_add.c)，设置 `-T ""` 移除创建程序的默认免询问信任；不用 `-A` 或 `-U`，可能弹出系统授权。读取、删除都精确限定服务名、随机账号和登录钥匙串。 |
| Linux | 固定 `/usr/bin/secret-tool`，需要可用的 Secret Service 和当前用户的标准 `/run/user/<uid>/bus` 会话总线。通过 [`store` / `lookup` / `clear`](https://manpages.debian.org/testing/libsecret-tools/secret-tool.1.en.html) 按固定服务名及随机账号操作；密钥经管道输入，不附加换行，不传入参数。不支持只有远程或命令式总线地址的布局；没有可用密钥环时不自动安装任何程序。 |

macOS 和 Linux 的服务命名空间为 `local.dsh.ssh.vault`，账号是每次生成的 24 字节随机值的 48 位小写十六进制字符串，不使用服务器名称、用户名或主机地址。没有枚举钥匙串或读取用户其他服务项的接口。外部文件不能指定系统保护项；首次确认导入时若尚无库，会创建并校验新的设备保护项。

## 外部会话导入边界

- [本机预览](../ui/import-model.js) 和 [文件读取](../ui/import-files.js) 只解析用户粘贴或显式选取的内容。ZIP 限制条目数量、路径、解压大小、压缩方式和 CRC；不解包附件、不执行脚本。文件名、地址、用户名及分组为公开字段。不要在公开字段中放入秘密。文本框和原文件可能含明文，关闭对话框不会清除系统剪贴板或删除文件。
- 字段兼容性参考：[OpenSSH 配置语义](https://man.openbsd.org/ssh_config)、[常用客户端迁移说明](https://raw.githubusercontent.com/hivepaas/shellwing/main/docs/design/import.md)、[WinSCP 协议枚举](https://raw.githubusercontent.com/winscp/winscp/master/source/core/SessionData.h)、[MobaXterm 书签格式](https://gist.github.com/Ruzgfpegk/ab597838e4abbe8de30d7224afd062ea)、[FinalShell 合成配置字段](https://github.com/kexue-aihao/openfinalshell/blob/master/test/unit/finalshellImport.test.ts)。只解析支持的子集，不加载外部客户端和脚本。
- [批量写入](../lib/profile-import.js) 只接收本机所有者确认的字段；外部数据不能指定会话 ID、修订号、信任、网络选项或全局设置。已有凭证由用户在本机预览逐项选择，按 ID 和修订号校验。新私钥使用与单独导入相同的隔离验证流程。写入前校验目录版本，整批提交一次；在存储提供方接受变更前检查取消信号。提供方已接受的写入无法撤销。
- Xshell 兼容读取仅面向具有用户提供的原主密码及完整校验值的导出字段。依据[公开互操作样例的主密码分支](https://github.com/HyperSine/how-does-Xmanager-encrypt-password/blob/master/doc/how-does-Xmanager-encrypt-password.md#64-for-the-case-where-user-has-set-a-master-password)做兼容测试；不代表所有版本均已实测。不使用固定密钥、不查询设备标识、不搜索源会话目录。原主密码、源密文不写入库或返回客户端；兼容读取算法不用于新加密。来源校验**不能认证主机或绑定目标账号**，必须核对预览与指纹。保护模式、密文格式及 `ssh_remote` 的凭据边界不变。

## 存储与加密格式

**公钥显示**：仅在已解锁的本机所有者目录上投影算法名与缩略公钥。单独查看完整公钥时，校验持有人、保护模式、目录版本和密钥修订号；使用专用请求头，不接受路径。明文或加密 OpenSSH 可读公开字段，不把外层公钥当作密钥对已验证的证明。需要解密或核对 PEM 中 EC 公钥点时，使用受限的本机校验线程。用户主动查看草稿不会创建凭据库或保存口令。公钥只返回无注释的标准 SSH 单行文本，不向 AI 工具及终端记录投影；内存缓存随锁库清除，不新增持久化字段。复制完整公钥会写入系统剪贴板，锁库不清空剪贴板。

加密封装格式不变。内部业务目录兼容读取版本 2 和 3，下一次写入使用版本 4。标签、目录、代理、指纹与默认超时保留；旧版每条会话中的私钥转换成独立凭证及会话引用。转换使用稳定标识，重复打开列表不会修改资料或生成不同引用。仅私钥和口令均相同的项合并，避免为未记住口令的会话擅自启用自动登录。密码和代理认证仍只保存在各自的会话中。**旧版插件不能读新目录，降级前应保留升级前的加密备份。**

凭证及关联关系在同一条加密记录中原子提交，不生成独立的明文私钥文件。新导入或替换的加密私钥必须先在隔离线程中用原密码完成解密及签名验证；未勾选记住时，在写入加密库之前移除密码，仍保存加密的原始私钥。读取旧库及恢复加密备份不要求为每把密钥重新输入密码。共享凭证更换时使关联资料的旧修订号失效，不将已建立的终端重定向至新凭证。仅本机用户可在界面管理和选用 SSH 凭证，AI 工具不能列出、绑定或改写它们。导入备份时按实际密钥和口令重新建立引用，不会仅凭同名或同 ID 覆盖本地密钥；未关联的独立凭证也可随备份恢复。

已核对 DSH `0.3.0-alpha.1` 的 Host `credentials` 契约、`@deepseek-ai/dsh-credentials/src/index.ts` 的键语法（23–24、65–78 行），以及 `@deepseek-ai/dsh-credentials-local/src/index.ts` 的实现（670–723 行）。保险库使用固定键 `local-ssh-console/vault`，记录为 `{ kind: 'grant', payload: 密文封装 }`。不把这些数据存入配置项、环境变量、聊天或浏览器本地存储。DSH 服务只保有密文封装，不保存会话索引或明文密钥路径。主密码和系统保护均使用 AES-256-GCM，12 字节随机 IV、16 字节认证标签，每次写入更换 IV。业务明文为规范化 JSON 的 UTF-8 编码，最多 8 MiB；备份 JSON 文本最多 12 MiB。密文先校验认证标签，再严格解码 UTF-8 和调用业务校验器；拒绝额外字段、未知版本、异常格式、非规范编码和非固定算法。

| 字段 | 版本 1：原主密码库及便携备份 | 版本 2：仅本机设备保护库 |
|---|---|---|
| `format` | `local-ssh-console/vault` | 同左 |
| `version` | 数字 `1` | 数字 `2` |
| `kdf` | `scrypt-131072-8-1` | `device`，使用随机密钥，不从设备标识派生 |
| `cipher` | `aes-256-gcm` | 同左 |
| `salt` | 32 字节随机盐 | 无此字段 |
| `provider` / `token` | 无此字段 | `dpapi` 和 DPAPI 密文，或 `keychain` / `secret-service` 和随机系统项账号 |
| `iv` / `ciphertext` / `tag` | 12 字节 / 1 至 8,388,608 字节 / 16 字节 | 同左 |

二进制字段均使用无填充规范 `base64url`。附加认证数据 AAD 为 `JSON.stringify([format, version, kdf, cipher, salt, iv])` 的 UTF-8 字节，设备格式则将其中的 `salt` 换为两项 `provider, token`，防止更换引用而继续使用原密文。主密码及备份密码使用异步 `scrypt`，固定 `N=131072, r=8, p=1, maxmem=160 MiB`，约需 128 MiB 工作内存，派生 32 字节密钥。密码至少 10 个 Unicode 码点，最多 1024 个 UTF-8 字节，须为有效 Unicode、不全为空白且不含 NUL；不裁剪或归一化。主密码创建、变更及从设备库导出时各用新随机盐。以前的备份不会随之更改。

## API、提交和失败语义

`new Vault(credentials, validate, deviceAdapter?)` 需要 DSH 凭据服务和同步、无副作用的目录校验器；第三项为可注入的测试保护器。保险库不注册工具，不自行解锁，不负责授权 UI 来源、信任主机、连接服务器或合并导入。状态、列表与 AI 仅投影允许的公开资料，不应发送 `read()` 或 `decode()` 的完整结果。本机交互所有者在已解锁的会话编辑页点击眼睛时，通过单独的无缓存请求查看指定修订号的登录密码；不允许读取私钥、私钥口令、代理密码或主密码。查看不是 AI 工具动作。

| 接口 | 行为 |
|---|---|
| `await exists()` / `await mode()` | 前者只查记录是否存在。后者报告持久库 `none`、`master` 或 `device`，有记录时验证密文封装，不解密、不调用设备机制。 |
| `unlocked` / `protection` | 当前内存是否已解锁，以及已解锁库的 `master` 或 `device`。未解锁时 `protection` 为 `none`，不能据此判断是否已有库。 |
| `create(master,data)` / `unlock(master)` | 新建或解锁主密码库，不能覆盖已有记录或解锁设备库。 |
| `createDevice(data)` / `unlockDevice()` | 新建设备库或解锁当前设备库，不能覆盖已有记录或解锁主密码库。由应用决定何时调用。 |
| `read()` / `write(data)` | 每次读取重新解密并校验，返回独立数据。写入须对账并成功提交后才能替换内存密文。 |
| `assertCurrent()` | 在使用凭据之前通过 DSH 提供器持锁重新对账。不是持续到握手结束的跨进程锁。 |
| `change(currentMaster,newMaster)` / `setMaster(newMaster)` | 前者只适用于已解锁主密码库，须重新派生并用 `timingSafeEqual` 验证旧密钥。后者只能把已解锁的设备库切换到主密码。 |
| `useDevice(currentMaster)` | 仅适用于已解锁的主密码库，须再验证当前主密码。随机新设备密钥须存入系统并回读一致才可提交。 |
| `export(backupPassword?)` / `decode(backup,master)` | 主密码库导出当前版本 1 密文快照。设备库必须用独立备份密码重新加密为版本 1，导出不含设备引用。导入只接受版本 1；只解密和验证，不写入、不解锁、不导入信任。 |
| `lock()` / `dispose()` | 同步清除活跃密钥和暂存密钥，放弃密文，撤销未完成操作，终止设备辅助程序。`dispose()` 后不能重新启用。 |

每个实例一次只接受一项加密或模式变更。持久提交通过 `modifyRecord` 在文件锁内对账并比较所有旧字段，创建时必须无记录；回调返回 `undefined` 即不更新，凭据服务使用原子文件替换。外部更新冲突会锁定实例。普通 `readRecord` 可能保有短暂的进程缓存，解锁和导出在最终授权前另做锁内对账。单次对账不是跨整个连接生命周期的排它锁。

**设备保护与 DSH 是两个存储系统，不存在跨系统原子事务。** 新系统项在 DSH 提交之前完成回读验证，旧项只在新主密码记录提交成功后尝试清理。未参与提交的新项会尝试清理；如果提供器已接受回调但写入结果不确定，不贸然删除可能已被引用的密钥。锁定期间已提交的写入无法撤回，异步结果不能恢复解锁状态；重开后检查实际记录。异常退出、系统授权拒绝或清理超时可能留下孤立系统项；已知清理失败用 `cleanupWarning` 提示，不回滚已完成的主库提交。删除历史系统项不会删除早期备份。

例外只传递固定错误码，主要为 `masterInvalid`、`vaultAuth`、`vaultFormat`、`vaultTooLarge`、`vaultRetry`、`vaultExists`、`vaultMissing`、`vaultLocked`、`vaultConflict`、`vaultStorage`、`vaultMode`、`deviceUnavailable`、`busy`。密码或认证标签出错不区分具体原因。单实例连续 3 次认证失败后密码派生退避 5 秒，继续失败延长至 60 秒。退避不落盘，不能阻止针对已泄露密文的离线猜测。

## 测试证据与限制

- 本次在 Windows 使用本机 Node 运行保险库合成测试，**18/18 通过**。覆盖无库状态查询、两种密文格式及 AAD、篡改及退避、密码轮换、大小边界、锁定与重开、便携备份、并发创建、陈旧快照、失败写入、切换保护失败、清理和迟到提交。
- 测试使用进程内凭据提供器和模拟设备密钥，不接触现有 DSH 记录、用户私钥或真实系统凭据。结果不证明系统密钥服务在实际机器上可用，也不覆盖面板交互或真实凭据文档崩溃恢复。

在插件目录复查：

```powershell
node --test --test-isolation=none test/vault.test.js
```
