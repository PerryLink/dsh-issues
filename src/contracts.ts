export type IssuePlatform = 'jira' | 'linear' | 'zentao' | 'plane'
export type CanonicalIssueStatus = 'todo' | 'in_progress' | 'in_review' | 'done' | 'blocked'

export interface IssueRecord {
  key: string
  platform: IssuePlatform
  title: string
  status: CanonicalIssueStatus
  rawStatus: string
  assignee?: string
  linkedPrs: string[]
  comments: Array<{ author: string; body: string; createdAt: string }>
}

export interface ApprovalGate {
  request(params: {
    action: string
    summary: string
    details: Record<string, unknown>
  }): Promise<{ approved: boolean; reason?: string }>
}

export interface IssueBridgeConfig {
  enabled: boolean
  readOnly: boolean
  maxSummaryBytes: number
}

export const DEFAULT_ISSUE_BRIDGE_CONFIG: IssueBridgeConfig = {
  enabled: true,
  readOnly: true,
  maxSummaryBytes: 8192,
}

export class IssueBridgeError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(`${code}: ${message}`)
    this.name = 'IssueBridgeError'
    this.code = code
  }
}
