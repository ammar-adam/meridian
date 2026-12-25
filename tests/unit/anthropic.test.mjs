import { describe, it, expect, vi } from 'vitest'
import { callAnthropic, parseAnthropicError } from '@/lib/anthropic'

describe('parseAnthropicError', () => {
  it('maps deprecated models to a friendly message', () => {
    const raw = JSON.stringify({
      error: { type: 'not_found_error', message: 'model claude-3-5-haiku-20241022 is deprecated' },
    })
    expect(parseAnthropicError(raw)).toMatch(/unavailable/i)
  })

  it('maps rate limits', () => {
    const raw = JSON.stringify({ error: { type: 'rate_limit_error', message: 'rate limit' } })
    expect(parseAnthropicError(raw)).toMatch(/Rate limited/i)
  })

  it('maps auth errors', () => {
    const raw = JSON.stringify({ error: { type: 'authentication_error', message: 'invalid key' } })
    expect(parseAnthropicError(raw)).toMatch(/API key invalid/i)
  })

  it('returns message for unknown types', () => {
    const raw = JSON.stringify({ error: { type: 'api_error', message: 'something broke' } })
    expect(parseAnthropicError(raw)).toBe('something broke')
  })
})

describe('callAnthropic', () => {
  it('returns the text block even when a thinking block comes first', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'test')
    vi.stubGlobal('fetch', async () => Response.json({
      content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'hello' }],
    }))
    const { text } = await callAnthropic({ messages: [{ role: 'user', content: 'hi' }] })
    expect(text).toBe('hello')
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })
})
