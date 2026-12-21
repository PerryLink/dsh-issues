import { defineTool } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
import {
  DEFAULT_ISSUE_BRIDGE_CONFIG,
  IssueBridgeError,
  type ApprovalGate,
  type IssueBridgeConfig,
  type IssuePlatform,
} from './contracts.js'
import { IssueBridgeEngine } from './core.js'
import { clampSummary } from './guards.js'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

export const name = 'dsh-issues'
export const inject = {
  required: ['tools'] as const,
  optional: ['perrylinkSecret', 'approval'] as const,
}

export interface IssueBridgeContext extends Context {
  effect?: (fn: () => (() => void) | void) => void
  on?: (event: string, listener: (payload: { toolName?: string }) => void) => void
  approval?: ApprovalGate
}

const WRITE_TOOLS = new Set(['issue_create', 'issue_update_status', 'issue_add_comment', 'issue_link_pr'])
const text = (v: string) => [{ type: 'text' as const, text: clampSummary(v) }]

export function createTools(engine: IssueBridgeEngine, config: IssueBridgeConfig, approval?: ApprovalGate) {
  const issueSearch = defineTool({
    name: 'issue_search',
    description: 'Search Jira, Linear, ZenTao, and Plane issues with normalized statuses.',
    parameters: { query: { type: 'string', required: true }, platform: { type: 'string' } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { issues: unknown[] }) => text(`Found ${v.issues.length} issue(s).`) },
    async execute(args) { return { issues: engine.search(args.query, args.platform as IssuePlatform | undefined) } },
  })
  const issueGet = defineTool({
    name: 'issue_get',
    description: 'Fetch a single issue by key.',
    parameters: { key: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { key: string; status: string }) => text(`${v.key} [${v.status}]`) },
    async execute(args) { return engine.get(args.key) },
  })
  const issueCreate = defineTool({
    name: 'issue_create',
    description: 'Create an issue (requires readOnly=false and ctx.approval).',
    parameters: { platform: { type: 'string', required: true }, projectKey: { type: 'string', required: true }, title: { type: 'string', required: true }, assignee: { type: 'string' } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { key: string }) => text(`Created ${v.key}`) },
    async execute(args) { return engine.create({ ...args, platform: args.platform as IssuePlatform }, approval) },
  })
  const issueUpdateStatus = defineTool({
    name: 'issue_update_status',
    description: 'Transition an issue status (requires readOnly=false and ctx.approval).',
    parameters: { key: { type: 'string', required: true }, status: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { key: string; status: string }) => text(`${v.key} -> ${v.status}`) },
    async execute(args) { return engine.updateStatus(args.key, args.status, approval) },
  })
  const issueAddComment = defineTool({
    name: 'issue_add_comment',
    description: 'Add a comment to an issue (requires readOnly=false and ctx.approval).',
    parameters: { key: { type: 'string', required: true }, body: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { key: string; commentCount: number }) => text(`${v.key} comments=${v.commentCount}`) },
    async execute(args) { return engine.addComment(args.key, args.body, undefined, approval) },
  })
  const issueLinkPr = defineTool({
    name: 'issue_link_pr',
    description: 'Link a GitLab MR or GitHub PR reference to an issue (requires readOnly=false and ctx.approval).',
    parameters: { key: { type: 'string', required: true }, prRef: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { key: string; linkedPrs: string[] }) => text(`${v.key} linked PRs: ${v.linkedPrs.join(', ')}`) },
    async execute(args) { return engine.linkPr(args.key, args.prRef, approval) },
  })

  return config.readOnly
    ? [issueSearch, issueGet]
    : [issueSearch, issueGet, issueCreate, issueUpdateStatus, issueAddComment, issueLinkPr]
}

export async function apply(ctx: IssueBridgeContext, rawConfig: Partial<IssueBridgeConfig> = {}): Promise<IssueBridgeEngine> {
  const config: IssueBridgeConfig = { ...DEFAULT_ISSUE_BRIDGE_CONFIG, ...rawConfig }
  const engine = new IssueBridgeEngine(config)
  if (!config.enabled) return engine

  ctx.on?.('tools/pre-execute', (payload) => {
    if (payload.toolName && WRITE_TOOLS.has(payload.toolName) && config.readOnly) {
      throw new IssueBridgeError('E_ISSUE_PREEXEC_BLOCKED', `tools/pre-execute blocked ${payload.toolName} in readOnly mode`)
    }
  })

  const registerAll = () => { for (const tool of createTools(engine, config, ctx.approval)) ctx.tools.register(tool) }
  if (typeof ctx.effect === 'function') ctx.effect(() => { registerAll() })
  else registerAll()
  return engine
}
