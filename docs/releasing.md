# 构建与发布 DSH SSH

[返回项目首页](../README.md) · [GitHub Actions](https://github.com/Quan666/dsh-ssh/actions/workflows/release.yml) · [发布记录](https://github.com/Quan666/dsh-ssh/releases)

## 首次发布

把 **`dsh-ssh` 目录本身作为 GitHub 仓库根目录**。在根目录应能直接看到 `package.json`、`index.js`、`client.js`、`.gitattributes` 和 `.github/workflows/release.yml`。不要上传包含其他项目的父目录，也不要用给用户安装的 ZIP 初始化仓库：安装包不包含 Actions 配置。

1. 把源码推送到默认分支，确认仓库启用了 GitHub Actions，允许官方 `actions/*`，并允许发布任务使用 `contents: write`。不需要 npm 令牌或个人访问令牌。
2. 可先在 **Actions → Release → Run workflow** 手动运行。成功后在 **Artifacts** 下载 `dsh-ssh-release`，解开外层归档即可看到安装包和 SHA-256 清单。手动运行不会发布或替换 Release。
3. 在准备发布的提交上推送与清单一致的 Git 标签，按下文操作。普通分支推送不发布。建议为 `v*` 标签设置创建、修改和删除保护。

## 日常发版

只改 [package.json](../package.json) 的 `version`，不带 `v`。使用 `主版本.次版本.补丁版本`，预发布可加 `-rc.1` 等后缀。若更改了客户端源码，先运行 `node ui/build.mjs` 并一并提交 `client.js`，使 GitHub 源码包也能直接使用。Host 从清单读取版本；仅在接口不兼容时升级独立的 [UI 协议](../lib/protocol.js)。

先提交并推送本次改动，再在该提交上执行以下命令（PowerShell 或 Bash 均可）：

```sh
git status --short
node -p "'v' + require('./package.json').version"
```

确认工作区干净后，选择对应的终端命令。标签从清单自动生成，不用抄写版本号。

**PowerShell**

```powershell
$tag = node -p "'v' + require('./package.json').version"
git tag -a $tag -m "DSH SSH $tag"
if ($LASTEXITCODE -eq 0) { git push origin "refs/tags/$tag" }
```

**Bash**

```sh
tag=$(node -p "'v' + require('./package.json').version")
git tag -a "$tag" -m "DSH SSH $tag" && git push origin "refs/tags/$tag"
```

工作流从触发标签对应的提交构建。版本不符、签名或摘要核验失败、压缩包内容不全、测试失败都会阻止发布。预发布只出现在发布列表，不替换最新稳定版。若仅发布任务因网络问题失败，可在 Actions 重跑失败的任务；已发布的附件不会被脚本覆盖。修正已发布的代码时请使用新版本和新标签。

## Actions 版本锁定

工作流只引用四个 GitHub 官方 Actions，均用完整的 40 位提交 SHA 锁定，版本号仅作为注释。不要使用 `main`、`latest`、浮动版本标签或缩写 SHA。更新依赖时先在对应官方仓库确认发行标签与提交的对应关系，再复核差异并同时更新 SHA 和注释。

在合并前运行 `python3 .github/check_release.py --actions-only`。工作流也在检出后、设置 Node 之前运行此检查，禁止遗漏、重复或额外的 Action。这是格式和清单检查，不能替代对提交来源、首个检出步骤及工作流修改本身的审查。

## 离线打包与验证

在**源码仓库根目录**使用 Node.js 24 和 Python 3.10+。打包工具仅依赖标准库，无需 `npm install`、`pip install` 或系统 SSH 配置。Windows 可把 `python3` 替换成 `py -3`。

```sh
python3 .github/package.py
python3 .github/check_release.py
node --test --test-isolation=none "test/*.test.js"
```

打包脚本会先离线复核 `vendor/` 与 `terminal/`，再从源码生成 `client.js`。可传入 `--tag` 进行同 CI 的版本一致性检查。测试使用临时回环服务、内存凭据和固定响应，不需要真实服务器。校验清单和文件名固定：

| 产物 | 用途 |
| --- | --- |
| `dist/dsh-ssh.zip` | 普通用户下载，解压后选择 `dsh-ssh/` 文件夹。 |
| `dist/dsh-ssh.tgz` | 相同文件，使用包管理器通用的 `package/` 根目录。 |
| `dist/SHA256SUMS` | 两个归档的 SHA-256 摘要；在下载目录运行 `sha256sum -c SHA256SUMS`，或在 PowerShell 用 `Get-FileHash -Algorithm SHA256 .\dsh-ssh.zip` 比对。 |

校验和用于发现文件损坏，不能代替对发布者的信任。两个安装包使用同一份清单、固定时间戳和稳定文件顺序。打包不读取 DSH 的用户目录；清单中的通配符也会匹配项目目录下未提交的同类型文件。对外分发请使用干净检出或 Actions 产物，勿将个人笔记、截图或服务器资料放入项目。GitHub Actions 只在独立发布任务中授予仓库写权限。

## 为什么不用每次改 README

中英文首页始终链接到 `releases/latest/download/dsh-ssh.zip`，徽章从 GitHub 读取最新正式发行版。安装路径和附件名不包含版本号。只要仓库与附件名称不变，升级不需要改文档。首个稳定版成功发布之前请使用 **Code → Download ZIP** 或本地构建产物。
