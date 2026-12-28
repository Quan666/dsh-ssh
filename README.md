<p align="center"><img src="icon.svg" width="64" height="64" alt=""></p>

<h1 align="center">DSH SSH</h1>

<p align="center">在 <strong>DeepSeek Harness</strong> 里连接服务器。你可以自己操作终端，也可以让 AI 在指定的连接上执行命令。</p>

<p align="center">
  <a href="https://github.com/Quan666/dsh-ssh/releases/latest/download/dsh-ssh.zip"><img src="https://img.shields.io/badge/下载最新版-ZIP-16866d?style=flat-square" alt="下载最新稳定版 ZIP"></a>
  <a href="https://github.com/Quan666/dsh-ssh/releases/latest"><img src="https://img.shields.io/github/v/release/Quan666/dsh-ssh?display_name=tag&amp;label=Release&amp;color=366cc9&amp;style=flat-square" alt="最新稳定版"></a>
  <a href="https://github.com/deepseek-ai/deepseek-harness"><img src="https://img.shields.io/badge/DeepSeek_Harness-Plugin-43516b?style=flat-square" alt="DeepSeek Harness 插件"></a>
</p>

<p align="center">简体中文 · <a href="README.en.md">English</a>　│　<a href="#安装与更新">安装</a> · <a href="#第一次连接">快速开始</a> · <a href="#ai-能做什么">对话权限</a> · <a href="docs/guide.md">使用指南</a></p>

<p align="center"><img src="docs/preview.svg" width="640" alt="功能示意：从 SSH 会话列表选择一台服务器，在当前对话的右侧并排打开两个终端。"></p>

<p align="center"><sub>功能示意图 · 会话列表与分屏终端 · 不含真实连接信息</sub></p>

## 安装与更新

请在本机使用 DSH 桌面版，或以所有者身份打开本机回环地址上的 DSH Web。插件不接受远程浏览器发起的管理请求。

1. [下载最新稳定版 ZIP](https://github.com/Quan666/dsh-ssh/releases/latest/download/dsh-ssh.zip)。若还没有正式发行版，可从[仓库首页](https://github.com/Quan666/dsh-ssh)选择 **Code → Download ZIP**。解压到准备长期保留的位置。
2. 打开 **插件 → 添加插件**，在 **包名或地址** 粘贴解压后包含 `package.json` 的文件夹的绝对路径。发行包中它叫 `dsh-ssh`，源码包的目录名可能带分支名。不要填 ZIP 文件路径。
3. 点 **安装 → 立即启用**，回到对话即可看到输入框旁的 **SSH** 按钮。无需手动安装 npm 依赖，也不用在服务器上安装 Agent。

**更新时**，先结束远端任务、断开连接并导出加密备份，再退出 DSH，把新版文件放回原安装路径。不要多套一层目录。重新打开 DSH 后即可使用。兼容范围见 [插件清单](package.json) 的 `engines.dsh`。

## 第一次连接

> [!IMPORTANT]
> **「完全权限」下，AI 可以直接在你为当前对话连接的终端上执行命令，包括写入和删除。** 需要逐条确认时，请在连接前选择允许人工审批的对话模式。建议使用权限受限的 SSH 账号。

1. 在左侧 **SSH 会话 → 新建会话**，填写会话名称、主机、端口和用户名。选择密码认证，或使用已有私钥凭证、输入或粘贴私钥、选择本机私钥文件。点 **保存**。密码和私钥只在插件表单里填写，不要发给 AI。
2. 在目标对话点击 **SSH**，选择刚保存的会话。首次连接时，先通过可信控制台或管理员核对主机指纹，再确认登录。
3. 在右侧 **SSH 终端** 查看连接编号。选择 **交互终端** 自己操作，或把下例中的 `#2` 换成实际编号，告诉 AI 目标和范围：

> 只检查 #2 测试机的磁盘使用率，按占用从高到低列出挂载点。不要修改文件，也不要操作 #1。

## 常用操作

| 想做什么 | 去哪里操作 |
| --- | --- |
| 粘贴或批量导入 | **SSH 会话 → 导入 / 导出**。粘贴 SSH 命令、`用户@主机:端口`、SSH URL、表格或 DSH 加密备份，或多选 Xshell、OpenSSH、PuTTY、WinSCP、SecureCRT、MobaXterm、FinalShell 配置。先预览再勾选；默认不带外部凭据。[格式与示例](docs/guide.md#导入会话) |
| 迁移 Xshell 密码和私钥 | 选择 `.xsh` 或 `.xts`。勾选导入来源密码后，用**原 Xshell 主密码**解锁兼容的凭据。私钥需自行提供或选择已有凭证；设备绑定或不兼容的密码请补录。[迁移步骤](docs/guide.md#从-xshell-迁移) |
| 查看私钥类型和公钥 | **SSH 凭证** 和会话详情显示 Ed25519、RSA 或 ECDSA 及缩略公钥。点 **查看公钥** 可展开、复制完整 OpenSSH 公钥。部分加密 PEM 需要先用私钥密码解锁。 |
| 多台服务器共享私钥 | 在 **SSH 凭证** 或会话编辑器输入、粘贴私钥或选择文件。加密私钥需先输入原有的 **私钥密码**，是否记住密码可单独选择。其他会话可复用这把私钥。服务器登录密码仍由各会话单独管理。 |
| 找到加密数据 | 点 **SSH 设置 → 打开数据目录**，在 Windows 资源管理器或 macOS Finder 查看存储目录。换机请使用 **导入 / 导出**，不要直接分享目录里的文件。 |
| 整理会话 | 拖到目标文件夹或 **未分组**。也可用行尾的复制按钮，再点 **粘贴会话** 选择目标目录。支持 `Ctrl+C` / `Ctrl+V`，macOS 用 `⌘`。 |
| 快速打标签 | 编辑会话时点 **＋ 添加标签**，在小窗中搜索、选取或新建。点已有标签改名或改色，点 × 移除。 |
| 在同一台机器上并行工作 | 在已连接终端点 **向右拆分** 或 **向下拆分**，新窗格会连接同一台服务器。未保存可复用凭据时按提示登录。换服务器可用 **＋** 或切换标签。 |
| 粘贴到交互终端 | 点击目标 **交互终端**，按 `Ctrl+V`、`Ctrl+Shift+V` 或 `Shift+Insert`，macOS 用 `⌘V`。支持多行和长文本；换行可能直接执行命令。 |
| 编辑和执行命令 | 拖动命令框上沿向上拉高。**SSH 会话 → SSH 设置** 可修改默认超时（60 秒）。需要保留当前目录或连续操作时，用 **交互终端**。 |
| 访问远端本机服务 | 会话里新增的转发规则保存后随下次连接开启。临时使用可点 **端口 → 转发端口**，例如把远端 `8080` 转到本机 `18080`。 |
| 修改登录凭据 | 在星号状态直接输入可替换密码，或点眼睛查看并编辑。清空后保存即移除密码。私钥认证显示当前 SSH 私钥，点 **更换** 重新选择。 |
| 经过代理连接 | 在 **连接代理** 选择直连、系统或手动。手动填写完整地址，支持 HTTP、HTTPS、SOCKS4 和 SOCKS5；代理账号密码单独填写。 |
| 管理自动重连 | 在 **SSH 设置** 的默认超时下方统一设置，默认开启。仅复用可用的已存凭据，不重放命令或恢复原 Shell。 |
| 连接只支持 `ssh-rsa` 的旧设备 | 无需勾选。优先使用现代主机签名，最后才协商 `ssh-rsa`（RSA/SHA-1）。仍须核对主机指纹。 |
| 结束会话 | 点终端的电源按钮。**收起右栏不会断开连接**；**立即锁定** 会断开所有对话的 SSH 连接和转发。 |

## AI 能做什么

| 当前对话模式 | 在已连接的终端上执行命令 |
| --- | --- |
| 完全权限 | 可直接执行，权限以远端登录账号为限。 |
| 自动审查 | 交给 DSH 审查，本次批准后才执行。 |
| 工作区内修改 / 仅可查看 | 每次请求审批。本机的「仅可查看」并不限制远端命令只能读取。 |
| 自定义或无法确认 | 不直接执行；无法取得审批时，命令不会发送到服务器。 |

连接按对话隔离。AI 无需审批即可查看本对话的终端编号、会话名称、`用户@主机:端口` 和连接状态。AI 自己执行的命令和结果会进入对话。`ssh_remote` 不提供读取已存密码、私钥或手动终端记录的接口，但 AI 与你使用同一远端账号，命令输出仍可能含有敏感信息。管理已存资料和断开连接仍需单独审批。

<details>
<summary><strong>凭据保存在哪里？换电脑怎么办？</strong></summary>

会话资料默认由本机系统账号保护：Windows 使用 DPAPI，macOS 使用登录钥匙串，Linux 使用 Secret Service 和 `secret-tool`。也可在 **保护设置** 中使用独立主密码。系统保护不可用时不会改为明文保存。

迁移前请导出加密备份，备份密码单独保管。导入不会覆盖相同 ID 的资料，也不会自动信任主机指纹。忘记主密码或备份密码无法恢复对应密文。参阅[加密备份](docs/guide.md#加密备份和权限)。

</details>

<details>
<summary><strong>连接在线，为什么 AI 仍不能执行？</strong></summary>

让 AI 先调用 `ssh_remote` 的 `status`，查看目标终端的 `exec`。`blocked` 表示本地授权受限；`busy` 表示该终端正在执行命令。审批未通过时无需重置服务器密码。若断线前命令已发出、结果未知，先核对远端实际状态，不要直接重试。详见[权限与错误说明](docs/guide.md#ai-命令与当前对话权限)。

</details>

## 项目资料

[完整使用指南](docs/guide.md) · [安全与依赖复核](audit/REVIEW.md) · [构建与发布](docs/releasing.md) · [所有版本](https://github.com/Quan666/dsh-ssh/releases) · [反馈问题](https://github.com/Quan666/dsh-ssh/issues/new)

反馈时请附操作系统、DSH 和插件版本、复现步骤及错误码。请遮盖主机、用户名、会话名和终端内容，不要上传密钥、密码、备份或完整日志。
