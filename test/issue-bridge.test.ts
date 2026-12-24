import test from 'node:test'
import assert from 'node:assert/strict'
import { IssueBridgeEngine } from '../lib/core.js'
import { assertSafeTrackerUrl, normalizeIssueStatus } from '../lib/guards.js'
import { apply } from '../lib/index.js'

test('cross-platform status normalization unifies Jira, ZenTao, and Linear', () => {
  assert.equal(normalizeIssueStatus('wait'), 'todo')
  assert.equal(normalizeIssueStatus('doing'), 'in_progress')
  assert.equal(normalizeIssueStatus('In Review'), 'in_review')
  assert.equal(normalizeIssueStatus('closed'), 'done')
})

test('SSRF blocks metadata IP and issue_create fails closed without approval', async () => {
  assert.throws(() => assertSafeTrackerUrl(['http', '://169.254.169.254/zentao'].join('')), /E_ISSUE_SSRF_BLOCKED/)
  const engine = new IssueBridgeEngine({ readOnly: false })
  await assert.rejects(
    () => engine.create({ platform: 'zentao', projectKey: 'PROJ', title: 'Fix login' }),
    /E_ISSUE_APPROVAL_REQUIRED/,
  )
  const created = await engine.create(
    { platform: 'zentao', projectKey: 'PROJ', title: 'Fix login' },
    { request: async () => ({ approved: true }) },
  )
  assert.ok(created.key.startsWith('PROJ-'))
})

test('readOnly hides write tools and blocks issue_update_status in tools/pre-execute', async () => {
  const registered: Array<{ name: string }> = []
  let hook: ((exec: { name: string; arguments?: unknown }, next: () => Promise<{ kind: 'allow' }>) => unknown) | undefined
  await apply({
    get: () => undefined,
    tools: { register: (t: { name: string }) => registered.push(t) },
    on: (ev: string, fn: (...args: any[]) => unknown) => { if (ev === 'tools/pre-execute') hook = fn as typeof hook },
  } as never)
  assert.deepEqual(registered.map((t) => t.name), ['issue_search', 'issue_get'])
  await assert.rejects(async () => await hook?.({ name: 'issue_update_status', arguments: {} }, async () => ({ kind: 'allow' as const })), /E_ISSUE_PREEXEC_BLOCKED/)
})
