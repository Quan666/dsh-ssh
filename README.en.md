<p align="center"><img src="icon.svg" width="64" height="64" alt=""></p>

<h1 align="center">DSH SSH</h1>

<p align="center">Connect to servers from <strong>DeepSeek Harness</strong>. Work in an interactive shell or ask the AI to run a command on a specific connection.</p>

<p align="center">
  <a href="https://github.com/Quan666/dsh-ssh/releases/latest/download/dsh-ssh.zip"><img src="https://img.shields.io/badge/Download-ZIP-16866d?style=flat-square" alt="Download the latest stable ZIP"></a>
  <a href="https://github.com/Quan666/dsh-ssh/releases/latest"><img src="https://img.shields.io/github/v/release/Quan666/dsh-ssh?display_name=tag&amp;label=Release&amp;color=366cc9&amp;style=flat-square" alt="Latest stable release"></a>
  <a href="https://github.com/deepseek-ai/deepseek-harness"><img src="https://img.shields.io/badge/DeepSeek_Harness-Plugin-43516b?style=flat-square" alt="DeepSeek Harness plugin"></a>
</p>

<p align="center"><a href="README.md">简体中文</a> · English　│　<a href="#install-and-update">Install</a> · <a href="#first-connection">Quick start</a> · <a href="#ai-permissions">Permissions</a></p>

<p align="center"><img src="docs/preview.svg" width="640" alt="Illustration of choosing an SSH profile and working in two side-by-side terminals in the current chat."></p>

<p align="center"><sub>Illustration of the profile picker and split terminals. No real connection data.</sub></p>

## Install and update

Use DSH Desktop on this machine or sign in as the owner through a local loopback URL in DSH Web. The plugin does not accept management requests from remote browsers.

1. [Download the latest stable ZIP](https://github.com/Quan666/dsh-ssh/releases/latest/download/dsh-ssh.zip). If no stable release is available yet, use **Code → Download ZIP** on the [repository page](https://github.com/Quan666/dsh-ssh). Extract it to a permanent location.
2. Open **Plugins → Add plugin**. In **Package name or address**, paste the absolute path to the extracted folder containing `package.json`, not the ZIP file. The release folder is `dsh-ssh`; the source folder may include a branch name.
3. Click **Install → Enable now** and look for **SSH** beside the composer. No manual npm install or remote agent is required.

**To update**, finish remote tasks, disconnect and export an encrypted backup. Quit DSH and replace the files at the original install path without nesting another directory. Reopen DSH. For compatibility, see `engines.dsh` in the [manifest](package.json).

## First connection

> [!IMPORTANT]
> **Full access permits direct AI commands, including writes and deletions, on terminals you connect to this chat.** If you want to review each command, choose a chat mode that requests human approval before connecting. Use a least-privilege account.

1. Open **SSH sessions → New profile** in the left sidebar. Enter a profile name, host, port and username. Choose password authentication, select a saved SSH key, type or paste a private key, or choose a file. Click **Save**. Never enter secrets in chat.
2. Click **SSH** beside the composer and choose the saved profile. Verify the host fingerprint through a trusted console or administrator before accepting it.
3. Find the terminal number in the right sidebar. Use **Interactive shell** yourself or ask the AI, replacing `#2` with the actual terminal number:

> On test server #2 only, list disk usage by mount point, highest first. Do not change files or touch #1.

## Common tasks

| Task | Where to start |
| --- | --- |
| Paste or bulk import | Open **SSH sessions → Import / export**. Paste SSH commands, `user@host:port`, SSH URLs, spreadsheet rows or a DSH encrypted backup. Or select Xshell, OpenSSH, PuTTY, WinSCP, SecureCRT, MobaXterm or FinalShell files. Preview and choose rows first. External credentials are opt-in. [Formats and examples (中文)](docs/guide.md#导入会话) |
| Migrate Xshell logins | Choose `.xsh` files or an `.xts` archive. Opt in to importing passwords, then enter the **original Xshell master password** for compatible fields. Supply private keys separately or select a saved key. Re-enter device-bound or incompatible passwords. [Migration steps (中文)](docs/guide.md#从-xshell-迁移) |
| Identify a key and copy its public key | **SSH keys** and profile details show Ed25519, RSA or ECDSA and a shortened public key. Choose **View public key** to expand and copy the complete OpenSSH line. Some encrypted PEM files must be unlocked first. |
| Share an SSH key | Type or paste a private key or choose a file in **SSH keys** or the profile editor. Encrypted keys require their existing passphrase. Remembering the passphrase is a separate choice. Reuse the key in other profiles. Server passwords stay per profile. |
| Find the encrypted data | Use **SSH settings → Open data folder** in Windows Explorer or macOS Finder. Use **Import / export** to migrate; do not share files from the data folder. |
| Organize profiles | Drag a profile to a folder or **Unfiled**. Use the copy icon and **Paste profile** to duplicate it. Focus a row to use `Ctrl+C` / `Ctrl+V` (`⌘` on macOS). |
| Tag a profile | Click **＋ Add tag** to open a compact picker. Search, select or create a tag. Click a selected tag to edit it, or × to remove it. |
| Work on the same server twice | **Split right** or **Split down** opens a second connection to the current host. Sign in if the login cannot be reused. Use **＋** or a tab to switch hosts. |
| Paste into a shell | Click inside the **Interactive shell** and press `Ctrl+V`, `Ctrl+Shift+V` or `Shift+Insert` (`⌘V` on macOS). Long and multiline pastes are supported. Newlines may run commands immediately. |
| Edit a command | Drag the top edge of the command box upward. Set the default timeout (60 seconds) under **SSH sessions → SSH settings**. Use **Interactive shell** to keep the working directory between commands. |
| Forward a port | New rules saved in the profile start at the next connection. For temporary use, open **Ports → Forward a port** and map remote port `8080` to local port `18080`. |
| Change a login | Type over the mask to replace the password, or click the eye to reveal and edit it. Clear the field and save to remove the password. For key authentication, use **Change key**. |
| Connect through a proxy | Choose Direct, System or Manual in **Proxy**. Enter a full HTTP, HTTPS, SOCKS4 or SOCKS5 address. Enter proxy credentials separately. |
| Manage automatic recovery | In **SSH settings**, below the default timeout. Enabled by default across profiles; only reusable saved credentials are used. Commands and shells are never replayed. |
| Connect to an older device that only offers `ssh-rsa` | No checkbox needed. Modern host signatures are preferred, with `ssh-rsa` (RSA/SHA-1) last. Verify the host fingerprint as usual. |
| Disconnect | Use the power button. Hiding the sidebar keeps the connection open. **Lock now** disconnects all SSH terminals and forwards across chats. |

## AI permissions

| Chat mode | Commands on connected terminals |
| --- | --- |
| Full access | Direct execution with the remote login's privileges. |
| Auto review | DSH reviews each request. Only approved commands are sent. |
| Workspace Write / Read Only | Each command requires approval. A local read-only sandbox does not make remote commands read-only. |
| Custom or unconfirmed | No direct execution. If approval is unavailable, the command is not sent. |

Connections belong to one chat. The AI can see terminal numbers, profile names, `user@host:port` and connection state in that chat without approval. AI commands and their output enter the conversation. The `ssh_remote` tool cannot read saved passwords, private keys or your interactive shell history. You share a remote account with the AI, so command output can expose sensitive data. Profile actions and disconnect still need approval.

Profiles are encrypted using Windows DPAPI, macOS Keychain or Linux Secret Service with `secret-tool`. You can set a separate master password under **Protection**. Export an encrypted backup before moving to another computer. Lost passwords cannot be recovered.

If a connection is online but a command cannot run, check the terminal's `exec` field in `ssh_remote` status. A local approval denial is not an SSH authentication failure. If a connection drops mid-command, check its effects before retrying.

## Resources

[User guide (中文)](docs/guide.md) · [Security review (中文)](audit/REVIEW.md) · [Build and release (中文)](docs/releasing.md) · [All releases](https://github.com/Quan666/dsh-ssh/releases) · [Report an issue](https://github.com/Quan666/dsh-ssh/issues/new)

Include your OS, DSH and plugin versions, steps to reproduce and the error code. Redact hostnames, usernames, profile names and terminal output. Never attach keys, passwords, backups or full logs.
