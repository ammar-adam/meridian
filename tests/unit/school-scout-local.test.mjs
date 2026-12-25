import { describe, it, expect } from 'vitest'
import { runIncubatorAdapter } from '../../lib/sourcing/incubator-adapter.js'
import { TIER1_SCHOOLS } from '../../lib/schools/registry.js'
import {
  localEcosystemCompanies,
  hayMatchesSchoolToken,
  geographyCompatibleWithSchool,
  pickSchoolsToScout,
} from '../../lib/server/school-scout.js'

describe('school scout local seeds', () => {
  it('Waterloo matches Velocity incubator companies', () => {
    const school = TIER1_SCHOOLS.find(s => s.id === 'waterloo')
    const hits = localEcosystemCompanies(school)
    expect(hits.length).toBeGreaterThanOrEqual(5)
    expect(hits.some(h => h.companyName === 'SCADABLE')).toBe(true)
    expect(hits.every(h => String(h.sourceMeta?.geography || '').includes('Canada'))).toBe(true)
  })

  it('Toronto matches DMZ / CDL Toronto geography', () => {
    const school = TIER1_SCHOOLS.find(s => s.id === 'utoronto')
    const hits = localEcosystemCompanies(school)
    expect(hits.length).toBeGreaterThanOrEqual(5)
    expect(hits.every(h => /toronto/i.test(h.sourceMeta?.geography || h.sourceMeta?.cohortName || ''))).toBe(true)
  })

  it('does not false-match Berkeley Cal → Calgary', () => {
    expect(hayMatchesSchoolToken('canada · calgary, ab', 'cal')).toBe(false)
    expect(hayMatchesSchoolToken('berkeley · cal', 'cal')).toBe(true)
    const school = TIER1_SCHOOLS.find(s => s.id === 'berkeley')
    const hits = localEcosystemCompanies(school)
    expect(hits.some(h => /calgary/i.test(h.sourceMeta?.geography || ''))).toBe(false)
  })

  it('does not false-match Cambridge UK → Cambridge ON', () => {
    expect(geographyCompatibleWithSchool(
      { country: 'UK' },
      'Canada · Cambridge, ON',
    )).toBe(false)
    const school = TIER1_SCHOOLS.find(s => s.id === 'cambridge')
    const hits = localEcosystemCompanies(school)
    expect(hits.some(h => /canada/i.test(h.sourceMeta?.geography || ''))).toBe(false)
  })

  it('adapter still has Waterloo + Toronto seed rows', () => {
    const all = runIncubatorAdapter()
    expect(all.some(e => /waterloo/i.test(e.sourceMeta?.geography || ''))).toBe(true)
    expect(all.some(e => /toronto/i.test(e.sourceMeta?.geography || ''))).toBe(true)
  })
})

describe('school rotation', () => {
  it('reaches every Tier-1 school and never repeats one the same day', () => {
    const now = Date.parse('2026-01-01T04:00:00Z')
    const last = {}
    const run = (at) => {
      const picked = pickSchoolsToScout(TIER1_SCHOOLS, last, { limit: 8, now: at }).map(s => s.id)
      picked.forEach((id) => { last[id] = new Date(at).toISOString() })
      return picked
    }
    const first = run(now)
    const second = run(now + 6 * 3600000)
    expect(new Set([...first, ...second]).size).toBe(TIER1_SCHOOLS.length)
    expect(first.length + second.length).toBe(TIER1_SCHOOLS.length)
    expect(run(now + 12 * 3600000)).toEqual([])
    expect(run(now + 24 * 3600000)).toEqual(first)
  })
})
