import { SshConsole } from './lib/console.js'
import { domainSpec } from './lib/validation.js'
import { route } from './lib/route.js'
import { sshTool } from './lib/tool.js'

export const inject = ['webServer', 'storageDomain', 'tools', 'agents', 'approval', 'credentials', 'systemPrompt', 'sessionProjections']

export async function apply(ctx) {
  const domain = await ctx.storageDomain.open(domainSpec)
  const service = new SshConsole(domain, ctx.agents, ctx.credentials)
  ctx.effect(() => () => service.dispose())
  await service.init()
  ctx.on('agent/created', ({ agent }) => service.attach(agent))
  ctx.on('agent/disposed', ({ agent }) => service.release(agent.id))
  ctx.systemPrompt.context({ name: 'local-ssh:reconnect', order: 225, interpolate: false, required: true,
    text: ({ session }) => service.context(session) })
  ctx.effect(() => ctx.webServer.register(route(service, ctx.webServer)))
  ctx.tools.register(sshTool(service, ctx.approval, ctx))
}
