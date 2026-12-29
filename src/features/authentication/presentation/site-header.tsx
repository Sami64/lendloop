'use client';

import Link from 'next/link';
import { SignInButton, UserButton } from '@clerk/nextjs';
import { Authenticated, Unauthenticated } from 'convex/react';
import { isClerkConfigured, isConvexConfigured } from '../domain/runtime-configuration';

export function SiteHeader({ signedInHref = '/dashboard' }: { signedInHref?: string }) {
  const clerkReady = isClerkConfigured();
  const convexReady = isConvexConfigured();

  return (
    <header className="border-b border-[var(--line)] bg-[var(--card)]/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="flex flex-col">
          <span className="text-xl font-semibold tracking-tight">LendLoop</span>
          <span className="text-xs text-[var(--muted)]">Neighborhood tool library</span>
        </Link>
        <nav className="flex items-center gap-3">
          {clerkReady && convexReady ? (
            <ClerkConvexNav signedInHref={signedInHref} />
          ) : clerkReady ? (
            <SignInButton mode="modal">
              <button className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white">
                Sign in to lend or borrow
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
          className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm"
        >
          Dashboard
        </Link>
        <UserButton />
      </Authenticated>
      <Unauthenticated>
        <SignInButton mode="modal">
          <button className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dark)]">
            Sign in to lend or borrow
          </button>
        </SignInButton>
      </Unauthenticated>
    </>
  );
}
