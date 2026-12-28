// Shared by the Host and the generated client. Only incompatible UI API
// changes require a protocol bump; a new release alone does not.
export const UI_PROTOCOL = 3
export const RPC_PATH = `/local-ssh/v${UI_PROTOCOL}`
export const compatibleHost = state => state.uiProtocol === UI_PROTOCOL
export const DEFAULT_TIMEOUT_SEC = 60
export const SHELL_INPUT_BYTES = 16 * 1024
export const TAG_LIMIT = 16
// External sources have no vault identity. Keep aliases in separate folders,
// but never change the credentials of a previously imported destination.
export const importIdentity = p => JSON.stringify([p.folder, p.name, p.host, p.port, p.username])
export const IMPORT_KEY_LIMIT = 16
