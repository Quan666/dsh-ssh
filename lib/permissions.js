import { SshError, check } from './validation.js'

const full = 'danger-full-access'
const modes = ['read-only', 'workspace-write', full]
const presets = [...modes, 'auto', 'custom']

// Read the same live Session the DSH composer and approval service use. Never
// accept a mode from tool arguments, a terminal, the process env or another chat.
function fact(read, vocabulary) {
  try {
    const value = read()
    return vocabulary.includes(value) ? value : 'unknown'
  } catch { return 'unknown' }
}

export function permissionsFor(session, approval, context) {
  const preset = fact(() => context.get('permissionPresets').current(session), presets)
  const localSandbox = fact(() => context.get('sandboxPolicy').resolve({ session }).mode, modes)
  const approvalPolicy = fact(() => approval.overrideOf(session) ?? approval.config.policy ?? 'ask', ['ask', 'never'])
  const header = session?.header
  const main = !!header && header.id === session.id && header.origin !== 'subagent' && (header.delegationDepth ?? 0) === 0
  const canRequestApproval = approvalPolicy === 'ask' && typeof approval?.request === 'function'
  // An explicit product rule for exec only. Auto review can have the very
  // same sandbox, and delegated calls can have `never`: neither is a grant.
  const direct = main && preset === full && localSandbox === full && approvalPolicy === 'never' && typeof approval?.request === 'function'
  const management = canRequestApproval ? 'approval_required' : 'blocked'
  const remoteExec = direct ? 'direct' : management
  const permissions = { preset, localSandbox, approvalPolicy, canRequestApproval, remoteExec, management }
  if (remoteExec === 'blocked') {
    permissions.reason = !main && approvalPolicy === 'never' ? 'DSH_SESSION_RESTRICTED' :
      approvalPolicy === 'never' ? 'DSH_APPROVAL_DISABLED' : 'DSH_APPROVAL_UNAVAILABLE'
    permissions.message = reasons[permissions.reason]
  }
  return permissions
}

const reasons = {
  DSH_APPROVAL_DISABLED: '当前对话禁止发起审批，且此操作不具备直接授权。本机文件权限不等于远程授权。',
  DSH_APPROVAL_REJECTED: 'DSH 未批准本次请求。',
  DSH_APPROVAL_CANCELLED: '本次 DSH 审批已取消。',
  DSH_APPROVAL_UNAVAILABLE: '无法确认当前对话的审批策略或取得有效的 DSH 审批结果。',
  DSH_PERMISSION_CHANGED: '等待期间对话权限已变更，原授权失效。请重新查询 status。',
  DSH_SESSION_RESTRICTED: '当前为委派会话或无法确认主会话身份，不能直接执行，且此对话禁止审批。',
  DSH_TERMINAL_NOT_AUTHORIZED: '此终端不是由用户在当前对话中建立的连接，不能直接执行。',
  DSH_STALE_SESSION: '本次请求所属对话已失效。请在原对话重新查询 status。',
  DSH_STALE_VAULT: '等待期间 SSH 加密库已锁定或重新解锁，原授权失效。',
  DSH_STALE_TERMINAL: '原 SSH 连接已结束或换代，旧授权失效。请重新查询 status。',
}

export function permissionFailure(code, action) {
  if (!Object.hasOwn(reasons, code)) return null
  const effect = action === 'exec' ? '命令未发送到服务器。' : '本次操作未执行。'
  if (code.startsWith('DSH_STALE_')) return `SSH: stale [${code}] ${reasons[code]}${effect}`
  return `SSH: denied [${code}] ${reasons[code]}${effect}这是本地授权结果，不是 SSH 断线或服务器权限错误。`
}

export async function requestOnce(approval, request, permissions, action) {
  check(permissions.approvalPolicy !== 'never', action === 'exec' ? permissions.reason ?? 'DSH_APPROVAL_DISABLED' : 'DSH_APPROVAL_DISABLED')
  check(permissions.canRequestApproval, 'DSH_APPROVAL_UNAVAILABLE')
  let outcome
  try { outcome = await approval.request(request) }
  catch { throw new SshError(request.signal.aborted ? 'DSH_APPROVAL_CANCELLED' : 'DSH_APPROVAL_UNAVAILABLE') }
  check(!request.signal.aborted && outcome !== 'cancelled', 'DSH_APPROVAL_CANCELLED')
  check(outcome !== 'rejected', 'DSH_APPROVAL_REJECTED')
  check(outcome === 'allowed-once', 'DSH_APPROVAL_UNAVAILABLE')
}

export function checkPermissions(before, after) {
  check(before.preset === after.preset && before.localSandbox === after.localSandbox &&
    before.approvalPolicy === after.approvalPolicy && before.remoteExec === after.remoteExec &&
    before.canRequestApproval === after.canRequestApproval, 'DSH_PERMISSION_CHANGED')
}
