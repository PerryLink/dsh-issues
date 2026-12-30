import { defineTool as baseDefineTool, type InferArgs, type ParameterSchemaSpec, type ToolDefinition, type ValueSchemaSpec } from '@deepseek-ai/dsh-tools'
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
import { formatSetupHintText, toStructuredSetupHint, type SetupHintPayload } from './internal/setup-hint.js'
import { isFiberLive } from '@perrylink/dsh-core/runtime/lifecycle'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  isConcurrencySafe?: (args: InferArgs<S>) => boolean
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-issues'
export const inject = ['tools'] as const

export interface IssueBridgeContext extends Context {
  approval?: ApprovalGate
}

const WRITE_TOOLS = new Set(['issue_create', 'issue_update_status', 'issue_add_comment', 'issue_link_pr'])
const text = (v: string) => [{ type: 'text' as const, text: clampSummary(v) }]

const SETUP_HINT_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    code: { type: 'string' },
    summary: { type: 'string' },
    nextAction: { type: 'string' },
    yamlSnippet: { type: 'string' },
    docUrl: { type: 'string' },
  },
}

const ISSUE_RECORD_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    key: { type: 'string' },
    platform: { type: 'string' },
    title: { type: 'string' },
    rawStatus: { type: 'string' },
    status: { type: 'string' },
    assignee: { type: 'string' },
    linkedPrs: { type: 'array', items: { type: 'string' } },
    comments: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          author: { type: 'string' },
          body: { type: 'string' },
          createdAt: { type: 'string' },
        },
      },
    },
  },
}

export function createTools(engine: IssueBridgeEngine, config: IssueBridgeConfig, approval?: ApprovalGate) {
  const issueSearch = defineTool({
    name: 'issue_search',
    description: 'Search Jira, Linear, ZenTao, and Plane issues with normalized statuses.',
    parameters: { query: { type: 'string', required: true }, platform: { type: 'string' } },
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          issues: { type: 'array', items: ISSUE_RECORD_SCHEMA },
          setupHint: SETUP_HINT_SCHEMA,
        },
      },
      render: (_a, v: { issues: unknown[]; setupHint?: SetupHintPayload }) =>
        text(v.issues.length > 0 ? `Found ${v.issues.length} issue(s).` : (v.setupHint ? formatSetupHintText(v.setupHint) : 'Found 0 issue(s).')),
    },
    async execute(args) {
      const issues = engine.search(args.query, args.platform as IssuePlatform | undefined)
      if (issues.length === 0) {
        return {
          issues,
          setupHint: toStructuredSetupHint({
            code: 'E_ISSUE_EMPTY',
            summary: '未检索到匹配工单（或尚未接入 Jira/Linear/禅道/Plane 实例）。',
            nextAction: '确认已在 profile 配置平台实例并通过 dsh-keyseam 绑定访问令牌，或更换关键词重试。',
            yamlSnippet: 'dsh plugin --profile <name> add dsh-keyseam',
          }),
        }
      }
      return { issues }
    },
  })
  const issueGet = defineTool({
    name: 'issue_get',
    description: 'Fetch a single issue by key.',
    parameters: { key: { type: 'string', required: true } },
    isConcurrencySafe: () => true,
    output: { schema: ISSUE_RECORD_SCHEMA, render: (_a, v: { key: string; status: string }) => text(`${v.key} [${v.status}]`) },
    async execute(args) { return engine.get(args.key) },
  })
  const issueCreate = defineTool({
    name: 'issue_create',
    description: 'Create an issue (requires readOnly=false and ctx.approval).',
    parameters: { platform: { type: 'string', required: true }, projectKey: { type: 'string', required: true }, title: { type: 'string', required: true }, assignee: { type: 'string' } },
    output: { schema: ISSUE_RECORD_SCHEMA, render: (_a, v: { key: string }) => text(`Created ${v.key}`) },
    async execute(args) { return engine.create({ ...args, platform: args.platform as IssuePlatform }, approval) },
  })
  const issueUpdateStatus = defineTool({
    name: 'issue_update_status',
    description: 'Transition an issue status (requires readOnly=false and ctx.approval).',
    parameters: { key: { type: 'string', required: true }, status: { type: 'string', required: true } },
    output: { schema: ISSUE_RECORD_SCHEMA, render: (_a, v: { key: string; status: string }) => text(`${v.key} -> ${v.status}`) },
    async execute(args) { return engine.updateStatus(args.key, args.status, approval) },
  })
  const issueAddComment = defineTool({
    name: 'issue_add_comment',
    description: 'Add a comment to an issue (requires readOnly=false and ctx.approval).',
    parameters: { key: { type: 'string', required: true }, body: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          key: { type: 'string' },
          commentCount: { type: 'number' },
        },
      },
      render: (_a, v: { key: string; commentCount: number }) => text(`${v.key} comments=${v.commentCount}`),
    },
    async execute(args) { return engine.addComment(args.key, args.body, undefined, approval) },
  })
  const issueLinkPr = defineTool({
    name: 'issue_link_pr',
    description: 'Link a GitLab MR or GitHub PR reference to an issue (requires readOnly=false and ctx.approval).',
    parameters: { key: { type: 'string', required: true }, prRef: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          key: { type: 'string' },
          linkedPrs: { type: 'array', items: { type: 'string' } },
        },
      },
      render: (_a, v: { key: string; linkedPrs: string[] }) => text(`${v.key} linked PRs: ${v.linkedPrs.join(', ')}`),
    },
    async execute(args) { return engine.linkPr(args.key, args.prRef, approval) },
  })

  return config.readOnly
    ? [issueSearch, issueGet]
    : [issueSearch, issueGet, issueCreate, issueUpdateStatus, issueAddComment, issueLinkPr]
}

export async function apply(ctx: IssueBridgeContext, rawConfig: Partial<IssueBridgeConfig> = {}): Promise<void> {
  if (!isFiberLive(ctx)) return
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  const config: IssueBridgeConfig = { ...DEFAULT_ISSUE_BRIDGE_CONFIG, ...rawConfig }
  const engine = new IssueBridgeEngine(config)
  if (!config.enabled) return

  ctx.on?.('tools/pre-execute', async (exec, next) => {
    if (fiber?.isDisposed || fiber?.signal?.aborted) return next()
    if (exec.name && WRITE_TOOLS.has(exec.name) && config.readOnly) {
      throw new IssueBridgeError(
        'E_ISSUE_PREEXEC_BLOCKED',
        formatSetupHintText({
          code: 'E_ISSUE_PREEXEC_BLOCKED',
          summary: `tools/pre-execute blocked ${exec.name} in readOnly mode.`,
          nextAction: '在 dsh-issues 配置中设置 readOnly: false 并重启 profile，再经由审批网关修改工单。',
          yamlSnippet: 'config:\n  readOnly: false',
        }),
      )
    }
    return next()
  })

  const registerAll = (): (() => void) => {
    const disposers: Array<() => void> = []
    for (const tool of createTools(engine, config, ctx.get('approval'))) {
      const dispose = ctx.tools.register(tool)
      if (typeof dispose === 'function') disposers.push(dispose)
    }
    return () => {
      for (const dispose of disposers.reverse()) dispose()
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerAll, 'dsh-issues: tools')
  else registerAll()
}
