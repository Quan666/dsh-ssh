// Shared by the Host and the generated client. Only incompatible UI API
// changes require a protocol bump; a new release alone does not.
export const UI_PROTOCOL = 3
export const RPC_PATH = `/local-ssh/v${UI_PROTOCOL}`
export const compatibleHost = state => state.uiProtocol === UI_PROTOCOL
export const DEFAULT_TIMEOUT_SEC = 60
export const TAG_LIMIT = 16
