import { describe, it, expect, vi } from 'vitest'

const store = new Map()
vi.mock('@/lib/server-cache', async importOriginal => ({
  ...(await importOriginal()),
  cacheGet: async key => store.get(key) ?? null,
  cacheSet: async (key, value) => { store.set(key, value) },
}))
const ask = vi.fn()
vi.mock('@/lib/discover-research', () => ({ runPerplexityQuery: ask }))

const { resolveEntities } = await import('@/lib/sourcing/entity-resolver')
const company = name => ({ type: 'company', companyName: name, domain: null, sourceMeta: {} })

describe('entity resolver cache', () => {
  it('asks once per entity, including when the founder is unknown', async () => {
    vi.stubEnv('PERPLEXITY_API_KEY', 'test')
    ask.mockImplementation(async q => (q.includes('Acme')
      ? '{"founderName":"Ada Lovelace","confidence":"high"}'
      : '{"founderName":null,"confidence":"none"}'))
    const first = await resolveEntities([company('Acme'), company('Nobody')])
    const second = await resolveEntities([company('Acme'), company('Nobody')])
    expect(ask).toHaveBeenCalledTimes(2)
    expect(second).toEqual(first)
    expect(second[0].personName).toBe('Ada Lovelace')
  })

  it('asks again after a failed request', async () => {
    ask.mockReset()
    ask.mockRejectedValueOnce(new Error('503')).mockResolvedValue('{"founderName":"Grace Hopper"}')
    expect((await resolveEntities([company('Retry')]))[0].personName).toBeNull()
    expect((await resolveEntities([company('Retry')]))[0].personName).toBe('Grace Hopper')
    vi.unstubAllEnvs()
  })
})
