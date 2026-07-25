'use client'

import { useState } from 'react'

/**
 * Founder reachability actions — real channels only.
 * Verified emails in the rate; pattern guesses behind explicit opt-in.
 */
export default function ReachabilityActions({ reach, company, compact = false }) {
  const [guessOpen, setGuessOpen] = useState(false)
  const [guessLoading, setGuessLoading] = useState(false)
  const [guesses, setGuesses] = useState(null)
  const [guessError, setGuessError] = useState('')

  if (!reach?.reachable && !reach?.founders?.length) return null

  const linkedin = reach.primaryLinkedIn
  const linkedinIsSearch = reach.searchOnly || reach.founders?.some(f => f.linkedinKind === 'search')
  const email = reach.primaryEmail
  const website = reach.website
  const founderName = company?.personName || reach.founders?.[0]?.name
  const domain = company?.domain || (website ? website.replace(/^https?:\/\//, '').split('/')[0] : '')

  async function loadGuesses() {
    if (!founderName || !domain) return
    setGuessLoading(true)
    setGuessError('')
    try {
      const res = await fetch('/api/founder-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ founderName, domain }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Guess failed')
      setGuesses(data.candidates || [])
      setGuessOpen(true)
    } catch (e) {
      setGuessError(e.message || 'Could not guess emails')
    } finally {
      setGuessLoading(false)
    }
  }

  if (compact) {
    return (
      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
        {linkedin && (
          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="m-link"
            onClick={(e) => e.stopPropagation()}
          >
            {linkedinIsSearch ? 'Search LinkedIn' : 'LinkedIn'}
          </a>
        )}
        {email && (
          <a
            href={`mailto:${email}`}
            className="m-link"
            title="Verified email"
            onClick={(e) => e.stopPropagation()}
          >
            {email}
          </a>
        )}
        {!email && founderName && domain && (
          <button
            type="button"
            className="m-link-warn"
            onClick={(e) => { e.stopPropagation(); loadGuesses() }}
            disabled={guessLoading}
          >
            {guessLoading ? 'Guessing…' : 'Guess (unverified)'}
          </button>
        )}
        {!linkedin && !email && website && (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            className="m-link-muted"
            onClick={(e) => e.stopPropagation()}
          >
            Website
          </a>
        )}
        {guessOpen && guesses?.length > 0 && (
          <span className="m-text-warn" title="Pattern guesses — not verified">
            {guesses[0].email}
          </span>
        )}
        {guessError && <span className="text-[color:var(--m-danger)]">{guessError}</span>}
      </div>
    )
  }

  return (
    <div className="mt-1.5 space-y-1">
      {(reach.founders || []).slice(0, 2).map((f) => (
        <div key={f.name} className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-medium" style={{ color: 'var(--m-text)' }}>{f.name}</span>
          {f.linkedinUrl && (
            <a
              href={f.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="m-link"
              onClick={(e) => e.stopPropagation()}
            >
              {f.linkedinKind === 'profile' ? 'Profile' : 'Search LinkedIn'}
            </a>
          )}
          {f.emails?.[0] && (
            <a
              href={`mailto:${f.emails[0]}`}
              className="font-mono m-link"
              title="Verified email"
              onClick={(e) => e.stopPropagation()}
            >
              {f.emails[0]}
            </a>
          )}
        </div>
      ))}
      {!email && founderName && domain && (
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <button
            type="button"
            className="m-link-warn"
            onClick={(e) => { e.stopPropagation(); loadGuesses() }}
            disabled={guessLoading}
          >
            {guessLoading ? 'Guessing…' : 'Guess email (unverified)'}
          </button>
          {guessOpen && guesses?.map(g => (
            <span key={g.email} className="font-mono m-text-warn" title={g.confidence}>
              {g.email}
            </span>
          ))}
          {guessError && <span className="text-[color:var(--m-danger)]">{guessError}</span>}
        </div>
      )}
    </div>
  )
}
