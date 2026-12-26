import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../lib/index.js'

test('issue_search returns structured setupHint when no issues match', async () => {
  const registered: Array<{ name: string; execute: (args?: unknown) => Promise<Record<string, unknown>> }> = []
  await apply({
    get: () => undefined,
    tools: { register: (t: { name: string; execute: (args?: unknown) => Promise<Record<string, unknown>> }) => registered.push(t) },
    on: () => undefined,
  } as never)

  const searchTool = registered.find((t) => t.name === 'issue_search')
  assert.ok(searchTool)
  const out = await searchTool.execute({ query: 'nonexistent-key' })
  assert.deepEqual(out.issues, [])
  const hint = out.setupHint as { code?: string; nextAction?: string } | undefined
  assert.ok(hint && typeof hint === 'object')
  assert.match(hint.code ?? '', /^E_/)
  assert.ok(typeof hint.nextAction === 'string' && hint.nextAction.length > 0)
})
