import { isIP } from 'node:net'
import { IssueBridgeError, type ApprovalGate, type CanonicalIssueStatus } from './contracts.js'

const STATUS_MAP: Readonly<Record<string, CanonicalIssueStatus>> = {
  'to do': 'todo',
  open: 'todo',
  wait: 'todo',
  backlog: 'todo',
  'in progress': 'in_progress',
  doing: 'in_progress',
  started: 'in_progress',
  'in review': 'in_review',
  resolved: 'in_review',
  done: 'done',
  closed: 'done',
  completed: 'done',
  blocked: 'blocked',
  pause: 'blocked',
}

export function normalizeIssueStatus(rawStatus: string): CanonicalIssueStatus {
  return STATUS_MAP[rawStatus.trim().toLowerCase()] ?? 'todo'
}

export function assertSafeTrackerUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl)
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(host)?.[1]
  const ipv4 = mapped ?? (isIP(host) === 4 ? host : undefined)
  if (host === 'localhost' || host === '::1' || host === '169.254.169.254' || (ipv4 && /^(127\.|0\.|169\.254\.)/.test(ipv4))) {
    throw new IssueBridgeError('E_ISSUE_SSRF_BLOCKED', `SSRF guard blocked tracker host: ${host}`)
  }
  return parsed
}

export async function enforceIssueWriteGate(params: {
  readOnly: boolean
  action: 'issue_create' | 'issue_update_status' | 'issue_add_comment' | 'issue_link_pr'
  summary: string
  details: Record<string, unknown>
  approval?: ApprovalGate
}): Promise<void> {
  if (params.readOnly) {
    throw new IssueBridgeError('E_ISSUE_READONLY_BLOCKED', `${params.action} is blocked in readOnly mode`)
  }
  if (!params.approval) {
    throw new IssueBridgeError('E_ISSUE_APPROVAL_REQUIRED', `Fail-closed: ctx.approval required for ${params.action}`)
  }
  const decision = await params.approval.request({ action: params.action, summary: params.summary, details: params.details })
  if (!decision.approved) {
    throw new IssueBridgeError('E_ISSUE_APPROVAL_REJECTED', decision.reason || 'Issue write rejected by approval gate')
  }
}

export function clampSummary(text: string, maxBytes = 8192): string {
  if (Buffer.byteLength(text, 'utf8') <= maxBytes) return text
  const suffix = '\n...[truncated to <=8 KB budget]'
  return Buffer.from(text, 'utf8').subarray(0, maxBytes - Buffer.byteLength(suffix, 'utf8')).toString('utf8') + suffix
}
