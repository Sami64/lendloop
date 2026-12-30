'use client';

import Link from 'next/link';
import { SignInButton, UserButton } from '@clerk/nextjs';
import { Authenticated, Unauthenticated } from 'convex/react';
import { isClerkConfigured, isConvexConfigured } from '../domain/runtime-configuration';

export function SiteHeader({ signedInHref = '/dashboard' }: { signedInHref?: string }) {
  const clerkReady = isClerkConfigured();
  const convexReady = isConvexConfigured();

  return (
    <header className="sticky top-0 z-40 px-4 pt-4">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-full border border-[var(--line)] bg-[var(--card)]/85 px-5 py-3 shadow-[0_10px_40px_rgba(26,33,28,0.06)] backdrop-blur-md">
        <Link href="/" className="flex flex-col">
          <span className="font-display text-xl font-semibold tracking-tight">LendLoop</span>
          <span className="text-xs text-[var(--muted)]">Neighborhood tool library</span>
        </Link>
        <nav className="flex items-center gap-3">
          {clerkReady && convexReady ? (
            <ClerkConvexNav signedInHref={signedInHref} />
          ) : clerkReady ? (
            <SignInButton mode="modal">
              <button className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dark)]">
                Sign in
              </button>
            </SignInButton>
          ) : (
            <span className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--muted)]">
              Sign in to lend or borrow
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}

function ClerkConvexNav({ signedInHref }: { signedInHref: string }) {
  return (
    <>
      <Authenticated>
        <Link
          href={signedInHref}
          className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dark)]"
        >
          Open Tool Board
        </Link>
        <UserButton />
      </Authenticated>
      <Unauthenticated>
        <SignInButton mode="modal">
          <button className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dark)]">
            Sign in
          </button>
        </SignInButton>
      </Unauthenticated>
    </>
  );
}
