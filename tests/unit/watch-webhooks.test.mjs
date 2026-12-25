import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const hooks = {
  alice: [{ id: 'a', url: 'https://alice.test/hook', events: [] }],
  bob: [{ id: 'b', url: 'https://bob.test/hook', events: [] }],
}
const types = ['new_since_last_visit']
let watches = []
let inserted = true

vi.mock('@/lib/server/company-records', () => ({
  isRecordsEnabled: () => true,
  listWebhooksForActor: async actor => (hooks[actor] || []).map(h => ({ ...h, events: types })),
  upsertWebhook: async () => null,
  deleteWebhook: async () => false,
  listAllWatches: async () => watches,
  recordSighting: async () => ({ companyId: 'c', sightingId: 's', inserted }),
}))
vi.mock('@/lib/server/source-registry', () => ({ recordIngestionRun: async () => null }))
vi.mock('@/lib/discover-research', () => ({
  runPerplexityQuery: async q => (q.includes('alice thesis')
    ? 'Alpha | alpha.com | robotics'
    : 'Beta | beta.com | biotech'),
}))

const { dispatchWatchWebhooks } = await import('@/lib/server/watch-webhooks')
const { runScoutSweep } = await import('@/lib/server/scout-sweep')

describe('watch webhooks stay with their owner', () => {
  let posts
  beforeEach(() => {
    posts = []
    inserted = true
    vi.stubEnv('PERPLEXITY_API_KEY', 'test')
    vi.stubGlobal('fetch', async (url, init) => {
      posts.push({ url, body: JSON.parse(init.body) })
      return { ok: true }
    })
    watches = [
      { id: 'alice:f', actor_id: 'alice', fund_name: 'Alice Fund', thesis: 'alice thesis' },
      { id: 'bob:f', actor_id: 'bob', fund_name: 'Bob Fund', thesis: 'bob thesis' },
    ]
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('delivers nothing without an actor', async () => {
    const result = await dispatchWatchWebhooks([{ type: types[0] }], { thesis: 'secret' })
    expect(result.dispatched).toBe(0)
    expect(posts).toEqual([])
  })

  it('scout sweep sends each actor only their own fund, thesis and companies', async () => {
    await runScoutSweep({ queriesPerWatch: 1 })
    expect(posts.map(p => p.url)).toEqual(['https://alice.test/hook', 'https://bob.test/hook'])
    expect(posts[0].body).toMatchObject({ fundName: 'Alice Fund', thesis: 'alice thesis' })
    expect(posts[0].body.events.map(e => e.company)).toEqual(['Alpha'])
    expect(JSON.stringify(posts[0].body)).not.toMatch(/bob/i)
    expect(JSON.stringify(posts[1].body)).not.toMatch(/alice/i)
  })

  it('sends nothing when every sighting already existed', async () => {
    inserted = false
    const result = await runScoutSweep({ queriesPerWatch: 1 })
    expect(result.newSightings).toBe(0)
    expect(posts).toEqual([])
  })
})
