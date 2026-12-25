import { describe, it, expect, vi } from 'vitest'

const recordFlowOutcome = vi.fn(async () => true)
vi.mock('@/lib/server/truth-ledger', () => ({
  isLedgerEnabled: () => true,
  recordFlowOutcome,
  getFlowOutcomes: async () => [],
  purgeTestOutcomes: async () => 0,
}))
vi.mock('@/lib/auth-server', () => ({ getUserId: async () => null }))

const { POST } = await import('@/app/api/outcomes/route')

function post(headers = {}) {
  return POST(new Request('http://localhost/api/outcomes', {
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.7', ...headers },
    body: JSON.stringify({ entityName: 'Acme', outcome: 'pursue' }),
  }))
}

describe('outcomes write guard', () => {
  it('rejects guests without recording anything', async () => {
    expect((await post()).status).toBe(401)
    expect(recordFlowOutcome).not.toHaveBeenCalled()
  })

  it('records for a registered device, then rate limits at 20/hour', async () => {
    const device = { 'x-meridian-device-id': 'test-device-001' }
    expect((await post(device)).status).toBe(200)
    expect(recordFlowOutcome).toHaveBeenCalledWith(expect.objectContaining({ actorId: 'did_test-device-001' }))
    let last
    for (let i = 0; i < 19; i++) last = await post(device)
    expect(last.status).toBe(429)
  })
})
