import { randomUUID } from 'node:crypto'
import {
  DEFAULT_ISSUE_BRIDGE_CONFIG,
  IssueBridgeError,
  type ApprovalGate,
  type CanonicalIssueStatus,
  type IssueBridgeConfig,
  type IssuePlatform,
  type IssueRecord,
} from './contracts.js'
import { enforceIssueWriteGate, normalizeIssueStatus } from './guards.js'

export class IssueBridgeEngine {
  readonly #config: IssueBridgeConfig
  readonly #issues = new Map<string, IssueRecord>()

  constructor(config: Partial<IssueBridgeConfig> = {}) {
    this.#config = { ...DEFAULT_ISSUE_BRIDGE_CONFIG, ...config }
  }

  seedIssue(record: Omit<IssueRecord, 'status'> & { status?: CanonicalIssueStatus }): IssueRecord {
    const full: IssueRecord = { ...record, status: record.status ?? normalizeIssueStatus(record.rawStatus) }
    this.#issues.set(full.key, full)
    return full
  }

  search(query: string, platform?: IssuePlatform): IssueRecord[] {
    const q = query.trim().toLowerCase()
    return [...this.#issues.values()].filter((i) => {
      if (platform && i.platform !== platform) return false
      return !q || i.key.toLowerCase().includes(q) || i.title.toLowerCase().includes(q)
    })
  }

  get(key: string): IssueRecord {
    const issue = this.#issues.get(key)
    if (!issue) throw new IssueBridgeError('E_ISSUE_NOT_FOUND', `Issue not found: ${key}`)
    return issue
  }

  async create(params: { platform: IssuePlatform; projectKey: string; title: string; assignee?: string }, approval?: ApprovalGate) {
    await enforceIssueWriteGate({
      readOnly: this.#config.readOnly,
      action: 'issue_create',
      summary: `Create ${params.platform} issue in ${params.projectKey}: ${params.title}`,
      details: { ...params },
      approval,
    })
    const key = `${params.projectKey.toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`
    return this.seedIssue({
      key,
      platform: params.platform,
      title: params.title,
      rawStatus: 'open',
      assignee: params.assignee,
      linkedPrs: [],
      comments: [],
    })
  }

  async updateStatus(key: string, nextStatus: string, approval?: ApprovalGate) {
    const issue = this.get(key)
    const normalized = normalizeIssueStatus(nextStatus)
    await enforceIssueWriteGate({
      readOnly: this.#config.readOnly,
      action: 'issue_update_status',
      summary: `Transition ${key} from ${issue.status} -> ${normalized}`,
      details: { key, from: issue.status, to: normalized },
      approval,
    })
    issue.rawStatus = nextStatus
    issue.status = normalized
    return issue
  }

  async addComment(key: string, body: string, author = 'dsh-agent', approval?: ApprovalGate) {
    const issue = this.get(key)
    await enforceIssueWriteGate({
      readOnly: this.#config.readOnly,
      action: 'issue_add_comment',
      summary: `Add comment on ${key}`,
      details: { key, bodyPreview: body.slice(0, 160) },
      approval,
    })
    issue.comments.push({ author, body, createdAt: new Date().toISOString() })
    return { key, commentCount: issue.comments.length }
  }

  async linkPr(key: string, prRef: string, approval?: ApprovalGate) {
    const issue = this.get(key)
    await enforceIssueWriteGate({
      readOnly: this.#config.readOnly,
      action: 'issue_link_pr',
      summary: `Link PR/MR ${prRef} to ${key}`,
      details: { key, prRef },
      approval,
    })
    if (!issue.linkedPrs.includes(prRef)) issue.linkedPrs.push(prRef)
    return { key, linkedPrs: [...issue.linkedPrs] }
  }
}
