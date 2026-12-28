# 浏览器终端组件审查 · @xterm/xterm 6.0.0

日期：2026-12-12。本报告只覆盖 [terminal](../terminal/) 中的浏览器终端片段、配套样式和许可证，以及本目录的 [复查工具](xterm-verify.cjs)。未发现隐藏网络请求、上报终端输入、读取凭据、动态执行或投毒的证据。该结论来自固定版本比对和针对性静态审查，**不是无漏洞保证**。

## 1. 上游来源及验证结果

- 上游 [xterm.js](https://github.com/xtermjs/xterm.js) 在查询时为 21,426 星；[2026-12-04 至 12-10 的 npm 包下载数](https://api.npmjs.org/downloads/point/2026-12-04:2026-12-10/@xterm%2Fxterm) 为 11,176,058。热度不作为信任凭据。
- 使用 [npm 官方元数据](https://registry.npmjs.org/@xterm%2fxterm/6.0.0) 及[固定 tarball](https://registry.npmjs.org/@xterm/xterm/-/xterm-6.0.0.tgz)。核验 npm ECDSA P-256 注册表签名，消息为 `@xterm/xterm@6.0.0:<integrity>`，用 [npm 公钥](https://registry.npmjs.org/-/npm/v1/keys) `SHA256:DhQ8wR5APBvFHLF/+Tc+AYvPOdTpcIDqOhxsBHRwC7U`。核验通过，再比对固定原包的 SHA-512。公钥、签名和 SRI 均固化在复查工具内。注册表签名不是作者签名。
- 原包 SRI：`sha512-TQwDdQGtwwDt+2cgKDLn0IRaSxYu1tSUjgKarSDkUM0ZNiSRXFpjxEsvc/Zgc5kq5omJ+V0a8/kIM2WD3sMOYg==`。
- npm `gitHead`、包内 `commit`、[6.0.0 标签](https://api.github.com/repos/xtermjs/xterm.js/git/ref/tags/6.0.0) 均指向 [f447274f430fd22513f6adbf9862d19524471c04](https://github.com/xtermjs/xterm.js/tree/f447274f430fd22513f6adbf9862d19524471c04)。[GitHub 提交接口](https://api.github.com/repos/xtermjs/xterm.js/commits/f447274f430fd22513f6adbf9862d19524471c04) 返回 `verification.verified=true`。不是对提交签名的本地独立认证。
- 原包 161 个文件中，152 个 `src/` 源文件及 CSS、MIT、README、类型声明共 **156 个文件逐字节一致**。清单去掉构建时加入的 `commit` 字段后解析对象一致，无运行时 npm 依赖、可选依赖或安装钩子。剩下 4 个文件是 npm 分发的 UMD、ESM 和两份 source map，不在上游源码归档中。实际采用 ESM，其 sourcemap 的 **120 份内嵌源码** 全部与原包和 GitHub 对应文件逐字节一致。原始 `lib/xterm.mjs` SHA-256 为 `b336ec65a086c056d4804b3d4c2347da5663d3f23c3f25be866467bd8857ad59`。
- 审查时 [npm 批量公告](https://registry.npmjs.org/-/npm/v1/security/advisories/bulk)、[OSV](https://api.osv.dev/v1/querybatch) 对精确版本没有匹配；[GitHub npm 公告](https://api.github.com/advisories?ecosystem=npm&affects=%40xterm%2Fxterm) 与[上游仓库公开公告](https://api.github.com/repos/xtermjs/xterm.js/security-advisories) 均返回空数组。这些结果不排除平台级、协议级及尚未披露的问题。

## 2. 发行文件及静态变换

| 产物 | 字节 | SHA-256 |
|---|---:|---|
| [xterm.js](../terminal/xterm.js) | 343441 | `16d3e535e2a32569260eaf90e42ae796e0e4bc42c1bdd29332b5223a40ff94dc` |
| [xterm.css](../terminal/xterm.css) | 8530 | `b6b12fa1b7ba3aca1ccdeba32e300e7572121bc1f984bc038956f9872379b38d` |
| [LICENSE](../terminal/LICENSE) | 1261 | `b569f629d00f2626a8100df2a1798210535621e42164dfd426a6fe5aac7b0ccd` |

上游分发 JS 已压缩。精确的替换条件、数量及替换文本见复查工具的 `browser()` 和 `stylesheet()`。每次升级都须重新人工审查，不能仅改版本和哈希。此目录不包含下载的构建程序、UMD、包清单、source map、字体、外部资源或附加组件；运行时不需 CDN，不执行 npm 安装或构建钩子。

1. 仅采用原始 ESM。去掉 `export` 和 `sourceMappingURL`，包含完整 MIT 文本，放入严格模式闭包，仅向包含该片段的函数提供 `const Terminal`。保留上游和 Microsoft 的版权声明。无 `window.Terminal`、模块加载器探测、`eval` 或动态加载。
2. [默认 OSC 8 链接处理](https://github.com/xtermjs/xterm.js/blob/f447274f430fd22513f6adbf9862d19524471c04/src/browser/OscLinkProvider.ts) 原来询问后调用 `window.open()`，现改为空实现。移除 [InputHandler](https://github.com/xtermjs/xterm.js/blob/f447274f430fd22513f6adbf9862d19524471c04/src/common/InputHandler.ts) 对所有内置 OSC 的注册，包括标题、图标、链接、读取和修改调色板（0、1、2、4、8、10、11、12、104、110、111、112）。普通 SGR 彩色文本和光标控制仍可用。没有 OSC 52 剪贴板、WebLinks、图片或文件传输附加组件。保留显式 parser API，不能把未审查的 handler 加回来。下调 OSC/DCS 字符串 handler 的累积阈值至 65,536 个 JS 字符单元，**这不是总内存限制**。
3. [VS Code 内部调度器](https://github.com/xtermjs/xterm.js/blob/f447274f430fd22513f6adbf9862d19524471c04/src/vs/base/common/platform.ts) 原来会全局注册 `message` 监听并向当前窗口 `postMessage` 调度编号，而非终端数据；改用原有的 `setTimeout` 回退方式。去掉全局显示模式监听、非浏览器的 `process` 环境探测和无用的剪贴板能力嗅探，关闭 VS Code 文档级触摸手势单例。浏览器的 `navigator` 平台与语言判断、设备像素比、尺寸测量、键盘、选区、焦点及鼠标交互仍属必要功能。模块会建立未挂载的本地 Canvas 做颜色解析；不会把它加到页面或发送像素数据。
4. 关闭默认日志并使用模块私有空日志对象，不覆盖页面全局 `console`。未经修改的调试级别可能输出原始终端内容。未见远程加载、Cookie、存储访问或通过 `innerHTML` 渲染终端输出的路径。上游 [Clipboard](https://github.com/xtermjs/xterm.js/blob/f447274f430fd22513f6adbf9862d19524471c04/src/browser/Clipboard.ts) 的用户复制/粘贴事件逻辑仍存在，见下文。
5. 使用 [上游 CSS](https://github.com/xtermjs/xterm.js/blob/f447274f430fd22513f6adbf9862d19524471c04/css/xterm.css)，原始 48 个选择器都加 `.lssh-pty` 前缀，替换背景、输入法预编辑与边线颜色为 DSH 主题变量，恢复输入辅助 textarea 的尺寸。还修正 [Viewport](https://github.com/xtermjs/xterm.js/blob/f447274f430fd22513f6adbf9862d19524471c04/src/browser/Viewport.ts) 与 [DomRenderer](https://github.com/xtermjs/xterm.js/blob/f447274f430fd22513f6adbf9862d19524471c04/src/browser/renderer/dom/DomRenderer.ts) 运行时生成的选择器、光标动画名称及内部实例标识，避免影响 DSH 内其他 xterm 实例。

## 3. 接入及剩余风险

以下是对调用者的安全要求或建议，不是对插件其他部分已实现这些行为的声明。

- 直接按原始字节把 JS 片段拼入 DSH 静态 `factory(require)` 的函数体，并将 CSS 序列化成字符串、随组件挂载。不要以字符串替换函数的普通 replacement 参数拼入源码，否则 `$` 组合可能被解释。使用自己的 `.lssh-pty` 宿主，仅在可见且有可测尺寸时 `term.open(host)`，卸载时 `term.dispose()` 并移除监听器、观察器和连接。公开 API 见 [Terminal](https://github.com/xtermjs/xterm.js/blob/f447274f430fd22513f6adbf9862d19524471c04/src/browser/public/Terminal.ts) 与 [ParserApi](https://github.com/xtermjs/xterm.js/blob/f447274f430fd22513f6adbf9862d19524471c04/src/common/public/ParserApi.ts)。
- 将 `logLevel` 设为 `off`，`allowProposedApi` 为 `false`，`windowOptions` 为空，`linkHandler.activate` 为空操作，适当限制 `scrollback`。可在接收远端字节前显式注册返回 `true` 的拒绝 handler，包括 OSC 8、52、标题及调色板指令。不要解析终端输出为 HTML、设置 DSH 标题、调用宿主导航或把其当成新的授权/指令。仅将可信样式传给字体或主题配置；从本机容器读取主题时传实际 CSS 色值而非未解析的 `var(...)`。
- **剪贴板与命令**：不自动同步剪贴板。聚焦的终端拦截粘贴快捷键，优先使用原生 `paste` 事件。仅当用户按下并释放快捷键而系统未触发粘贴时，尝试用 `clipboard.readText()` 读取纯文本。焦点移走或收到其他输入后丢弃迟到的读取结果。文本只交给 `term.paste(text)` 一次，再对 `onData` 产生的输入分帧。多行、控制符和双向字符不经过滤或确认。括号粘贴只在远端启用对应模式时生效，不是防止意外执行的保证。PTY 含交互式输入和可能由远端回显的敏感内容，不得录入聊天、日志或持久缓存。不能保证 JavaScript 及渲染层内存立即清零。
- **上行不全是按键**：`onData` 还会产生终端协议回复（终端类型、光标坐标、模式以及按远端启用的焦点、鼠标等事件），此类回复不是遥测。`onBinary` 的字节需按二进制而非再经 UTF-8 编码。只向本次明确授权的同一条 PTY 通道发送；禁用输入时不得转发。限制单帧大小、队列和输出速率，利用 `term.write(data, callback)` 做背压。远端可以用光标移动及颜色伪造可见提示；始终将当前主机、连接状态、关闭和审批控件放在终端画面外。

## 4. 独立复查

于插件根目录用 Node 24 执行。第一组离线；后两条联网，仅查询公开包、源码及安全数据库。脚本不会加载或运行下载代码，也不会修改现有文件。

```powershell
node --check terminal/xterm.js
node --no-addons --disallow-code-generation-from-strings --permission --allow-fs-read=.\audit --allow-fs-read=.\terminal audit/xterm-verify.cjs
node audit/xterm-verify.cjs --compare
node audit/xterm-verify.cjs --advisories
```

`--compare` 重新核对固定包、标签和源码，在内存应用全部补丁后逐文件比对三项产物。`--inspect` 只检查并打印重建后的摘要；`--to <不存在的新目录>` 显式生成另一个副本，并拒绝覆盖。校验中的文件清单要求 `terminal/` 不含额外文件。若网络不通、上游密钥轮换或文件变化，先核实原因，切勿跳过比对。

本次 Node 24.19.0 与 Desktop Electron 44.11.5 / Node 24.22.3 均通过离线摘要、签名与语法检查；普通 Node 下联网复现三件产物逐字节一致。未运行第三方 JS、编译器或生命周期脚本，未做浏览器、DOM、模拟终端或真实服务操作。没有从 TypeScript 独立重编压缩包，source map 一致性不能证明压缩后每一条语句的来源；摘要与脚本同包，不能防御脚本和目标同时被替换。应用方还应核实实际分发的客户端确实包含相同 JS 和 CSS，并单独测试 SSH 通道及真实界面。
