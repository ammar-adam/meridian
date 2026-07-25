'use client'

import { SignInButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs'
import { useMeridianClerk } from '@/app/providers'
import { Button } from '@/components/ui/button'

/** Staging identity when Clerk is off; Clerk modal when keys are live. */
export default function AuthBar({ variant = 'default' }) {
  const { clerkEnabled } = useMeridianClerk()
  const isLanding = variant === 'landing'
  const welcomeHref = '/welcome?next=/flow'

  if (isLanding) {
    if (!clerkEnabled) {
      return (
        <a href={welcomeHref} className="m-btn-ghost-landing text-[13px]">
          Sign in
        </a>
      )
    }
    return (
      <div className="flex items-center gap-2">
        <SignedOut>
          <SignInButton mode="modal" forceRedirectUrl={welcomeHref} signUpForceRedirectUrl={welcomeHref}>
            <button type="button" className="m-btn-ghost-landing text-[13px]">
              Sign in
            </button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <a href={welcomeHref} className="m-btn-ghost-landing text-[13px]">
            Your firm
          </a>
          <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: 'h-8 w-8' } }} />
        </SignedIn>
      </div>
    )
  }

  if (!clerkEnabled) {
    return (
      <Button asChild variant="ghost" size="sm">
        <a href={welcomeHref}>Sign in</a>
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <SignedOut>
        <SignInButton mode="modal" forceRedirectUrl={welcomeHref} signUpForceRedirectUrl={welcomeHref}>
          <Button type="button" variant="ghost" size="sm">
            Sign in
          </Button>
        </SignInButton>
      </SignedOut>
      <SignedIn>
        <Button asChild variant="ghost" size="sm">
          <a href={welcomeHref}>Your firm</a>
        </Button>
        <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: 'h-8 w-8' } }} />
      </SignedIn>
    </div>
  )
}
