'use client';

import type { ReactNode } from 'react';
import { Authenticated, AuthLoading, Unauthenticated } from 'convex/react';
import { SignInButton } from '@clerk/nextjs';
import { isClerkConfigured, isConvexConfigured } from '../domain/runtime-configuration';

export function SessionGate({ children }: { children: ReactNode }) {
  if (!isConvexConfigured() || !isClerkConfigured()) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <p className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-sm">
          Configure Clerk and Convex to use the signed-in dashboard.
        </p>
      </main>
    );
  }

  return (
    <>
      <AuthLoading>
        <main className="mx-auto w-full max-w-5xl px-4 py-10 text-sm text-[var(--muted)]">
          Checking your session…
        </main>
      </AuthLoading>
      <Unauthenticated>
        <main className="mx-auto w-full max-w-5xl px-4 py-10">
          <p className="mb-4">Sign in to lend or borrow tools.</p>
          <SignInButton mode="modal">
            <button className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white">
              Sign in to lend or borrow
            </button>
          </SignInButton>
        </main>
      </Unauthenticated>
      <Authenticated>{children}</Authenticated>
    </>
  );
}
