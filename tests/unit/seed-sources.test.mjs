import { describe, it, expect, vi } from 'vitest'

const statements = []
let failBulk = false
vi.mock('@neondatabase/serverless', () => ({
  neon: () => async (strings) => {
    const text = strings.join('?')
    if (text.includes('INSERT INTO sources')) {
      statements.push(text)
      if (failBulk && text.includes('unnest')) throw new Error('duplicate key')
    }
    return []
  },
}))
vi.stubEnv('DATABASE_URL', 'postgresql://u:p@localhost/db')

const { seedSourcesFromBundledFile } = await import('@/lib/server/ingest-batch')

describe('seedSourcesFromBundledFile', () => {
  it('writes every seed in one statement', async () => {
    const result = await seedSourcesFromBundledFile()
    expect(result.seeded).toBe(result.total)
    expect(statements).toHaveLength(1)
  })

  it('falls back to one row at a time when the bulk statement fails', async () => {
    failBulk = true
    statements.length = 0
    const result = await seedSourcesFromBundledFile()
    expect(result).toMatchObject({ seeded: result.total, failed: 0 })
    expect(statements).toHaveLength(result.total + 1)
  })
})
