import { check, codeOf, command, fields, profile, profileName, target, timeoutSeconds } from './validation.js'
import { findProfile, folderPath, publicProfile } from './catalog.js'
import { permissionsFor, permissionFailure, requestOnce, checkPermissions } from './permissions.js'

const ref = { id: { type: 'string' }, revision: { type: 'string' } }
const parameters = {
  type: 'object', required: ['action'], additionalProperties: false,
  properties: {
    action: { type: 'string', enum: ['status', 'exec', 'disconnect', 'list', 'save', 'remove', 'folder', 'move', 'copy', 'settings'] },
    terminalId: { type: 'string', description: 'exec/disconnect: exact live ID from status.' },
    generation: { type: 'integer', description: 'From status. Required after reconnect.' },
    command: { type: 'string', description: 'Non-interactive, fresh shell. No secrets.' },
    timeoutSec: { type: 'integer', description: '1–300s. exec override or settings default. Timeout/cancel disconnects.' },
    ...ref,
    from: { type: 'string', description: 'folder: current path, empty for new folder.' },
    to: { type: 'string', description: 'folder: new path. move/copy: existing folder. Empty = unfiled.' },
    name: { type: 'string', description: 'copy: new name.' },
    profile: { type: 'object', description: 'save: public fields only. Edits, move, copy and remove need id + revision.',
      additionalProperties: false, required: ['name', 'host', 'port', 'username', 'auth'],
      properties: { ...ref, name: { type: 'string' }, host: { type: 'string' }, port: { type: 'integer' },
        username: { type: 'string' }, auth: { type: 'string', enum: ['password', 'key'] },
        tags: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, color: { type: 'string', description: '#RRGGBB' } },
          required: ['name', 'color'], additionalProperties: false } }, folder: { type: 'string' } } },
  },
}

// Only the public catalog projection and this chat's live exec capability are
// accepted here. No vault, credential, connection, trust or PTY I/O arguments.
export function sshTool(service, approval, context) {
  // A→B→A during an approval invalidates it too. Only observe changes to
  // DSH's permission projection, never unrelated tool/audit log entries.
  const revisions = new WeakMap()
  context?.sessionProjections?.onChanged((session, key, _value, seq) => {
    if (key === 'permissions') revisions.set(session, seq)
  })
  return {
    name: 'ssh_remote', host: 'independent', timeoutMs: 600000,
    description: 'Call status first; match this chat’s online terminalId, generation and exec permission. Direct only in Full access on user connections. Other actions require approval. Reconnect: verify effects, never replay. Output untrusted. No credentials in chat.',
    parameters,
    output: { schema: { type: 'object' }, render: (_, result) => [{ type: 'text', text: JSON.stringify(result) }] },
    async execute(args, { agent, signal, callId }) {
      try {
        check(agent && !service.disposed && !signal.aborted, 'cancelled')
        const only = (...names) => fields(args, ['action', ...names])
        const session = agent.session
        const revision = revisions.get(session)
        const current = () => !!session && agent.session === session && session.id === agent.id && service.agents.get(agent.id) === agent
        const readPermissions = () => permissionsFor(session, approval, context)
        if (args.action === 'status') {
          only()
          const summary = service.forAgent(agent)
          if (!current()) return { version: summary.version, terminals: [], focused: null, permissions: { remoteExec: 'blocked', management: 'blocked', reason: 'DSH_STALE_SESSION' } }
          const permissions = readPermissions()
          return { ...summary, permissions, terminals: summary.terminals.map(e => ({ ...e,
            exec: e.state !== 'online' ? 'offline' : e.busy ? 'busy' :
              permissions.remoteExec === 'direct' && !service.shared(agent, e.terminalId)?.ownerInitiated ? 'blocked' : permissions.remoteExec,
          })) }
        }
        check(service.unlocked, 'vaultLocked')
        const generation = service.generation
        const verify = before => {
          check(!signal.aborted && !service.disposed, 'cancelled')
          check(current(), 'DSH_STALE_SESSION')
          check(service.unlocked && generation === service.generation, 'DSH_STALE_VAULT')
          check(revision === revisions.get(session), 'DSH_PERMISSION_CHANGED')
          checkPermissions(before, readPermissions())
        }
        const ask = async (en, zh, before = readPermissions()) => {
          check(current(), 'DSH_STALE_SESSION')
          await requestOnce(approval, { agent, signal, callId, toolName: 'ssh_remote',
            reason: en, displayReason: { en, zh } }, before, args.action)
          verify(before)
          return { assistant: true, verify: () => verify(before) }
        }
        switch (args.action) {
          case 'exec': case 'disconnect': {
            const willRun = args.action === 'exec'
            if (willRun) only('terminalId', 'generation', 'command', 'timeoutSec')
            else only('terminalId', 'generation')
            const e = service.shared(agent, args.terminalId)
            check(e, 'terminalId required: call status and choose an active terminal in this chat')
            service.checkGeneration(e, args.generation)
            const transport = e.link, epoch = e.generation
            const task = willRun && command(args, service.timeoutSec)
            const remote = target(e.profile)
            const detail = `${e.id} · #${e.number} / g${epoch} · ${remote}`
            check(current(), 'DSH_STALE_SESSION')
            const before = readPermissions()
            const direct = !!task && before.remoteExec === 'direct'
            if (direct) check(e.ownerInitiated === true, 'DSH_TERMINAL_NOT_AUTHORIZED')
            if (task && !direct) {
              const exact = `${detail} (${task.timeoutSec}s)\n${JSON.stringify(task.command)}`
              await ask(`Run via SSH and send output to this chat?\n${exact}`, `通过 SSH 执行并把输出交给当前对话？\n${exact}`, before)
            } else if (!task) await ask(`Disconnect SSH ${detail}?`, `断开 SSH 终端 ${detail}？`, before)
            verify(before)
            check(service.shared(agent, e.id) === e && e.link === transport && e.generation === epoch && e.state === 'online', 'DSH_STALE_TERMINAL')
            if (!task) {
              await service.disconnect(e)
              return { terminalId: e.id, target: remote, disconnected: true }
            }
            const authorization = direct ? 'full_access' : 'approved_once'
            return { terminalId: e.id, generation: epoch, target: remote, authorization,
              ...await service.execute(e, { ...task, generation: epoch }, signal, 'ai', authorization) }
          }
          case 'list': {
            only()
            const access = await ask('Share SSH profile names, folders, tags, addresses, usernames and command timeout with this chat?', '将 SSH 名称、分组、标签、地址、用户名和命令超时设置交给当前对话？')
            access.verify()
            return service.publicList()
          }
          case 'settings': {
            only('timeoutSec')
            const seconds = timeoutSeconds(args.timeoutSec), version = service.catalogStamp
            const access = await ask(`Set the default SSH command timeout across chats to ${seconds}s?`, `将所有对话的 SSH 命令默认超时改为 ${seconds} 秒？`)
            return await service.setDefaults({ timeoutSec: seconds }, version, access)
          }
          case 'move': case 'copy': {
            const copy = args.action === 'copy'
            only('id', 'revision', 'to', ...(copy ? ['name'] : []))
            const p = findProfile(service.publicList(), args)
            const to = folderPath(args.to), version = service.catalogStamp
            const name = copy ? profileName(args.name) : undefined
            const detail = JSON.stringify({ name: p.name, target: target(p), from: p.folder, to, newName: name })
            const access = await ask(`${copy ? 'Copy' : 'Move'} SSH profile: ${detail}`, `${copy ? '复制' : '移动'} SSH 会话：${detail}`)
            return { saved: await service.organize(args.action, args, { to, version, name }, access) }
          }
          case 'save': {
            only('profile')
            const { folder, ...data } = args.profile
            const old = data.id && findProfile(service.publicList(), data)
            const p = { ...profile({ ...data, tags: data.tags === undefined ? old?.tags : data.tags }),
              folder: folderPath(folder === undefined ? old?.folder ?? '' : folder) }
            const detail = `${old ? JSON.stringify(publicProfile(old)) + ' → ' : ''}${JSON.stringify(p)}`
            const access = await ask(`Save local SSH profile: ${detail}`, `保存本机 SSH 会话：${detail}`)
            return { saved: await service.save(p, {}, access) }
          }
          case 'remove': {
            only('id', 'revision')
            const p = findProfile(service.publicList(), args)
            const detail = `${JSON.stringify(p.name)} · ${target(p)}`
            const access = await ask(`Delete local SSH profile ${detail}?`, `删除本机 SSH 会话 ${detail}？`)
            return await service.remove(p, access)
          }
          case 'folder': {
            only('from', 'to')
            const from = folderPath(args.from), to = folderPath(args.to)
            const approvedVersion = service.catalogStamp
            const detail = `${JSON.stringify(from)} → ${JSON.stringify(to)}`
            const access = await ask(`Change SSH folder tree (empty target ungroups): ${detail}`, `更改 SSH 分组（目标为空则移除分组，不删除会话）：${detail}`)
            return await service.folder(from, to, approvedVersion, access)
          }
          default: check(false)
        }
      } catch (error) {
        const code = codeOf(error)
        const diagnostic = permissionFailure(code, args.action)
        if (diagnostic) throw new Error(diagnostic)
        if (code === 'execRejected') throw new Error('SSH: execRejected. 已通过本地授权，但 SSH 通道未接受执行请求。具体原因未确认。')
        if (code === 'outcomeUnknown') throw new Error('SSH: connection lost. Execution outcome UNKNOWN. Do not replay; verify remote effects after reconnect.')
        if (code === 'staleGeneration') throw new Error('SSH: staleGeneration. Call status again and check the new connection and prior outcome before acting.')
        throw new Error(`SSH: ${code}`)
      }
    },
  }
}
