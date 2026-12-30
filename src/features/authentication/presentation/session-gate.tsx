'use client';

import type { ReactNode } from 'react';
import { Authenticated, AuthLoading, Unauthenticated } from 'convex/react';
import { SignInButton } from '@clerk/nextjs';
import { isClerkConfigured, isConvexConfigured } from '../domain/runtime-configuration';

export function SessionGate({ children }: { children: ReactNode }) {
  if (!isConvexConfigured() || !isClerkConfigured()) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16">
        <p className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 text-sm">
          Configure Clerk and Convex to use the signed-in dashboard.
        </p>
      </div>
    );
  }

  return (
    <>
      <AuthLoading>
        <div className="mx-auto w-full max-w-6xl px-4 py-16 text-sm text-[var(--muted)]">
          Checking your session
        </div>
      </AuthLoading>
      <Unauthenticated>
        <div className="mx-auto w-full max-w-6xl px-4 py-16">
          <p className="mb-4">Sign in to lend or borrow tools.</p>
          <SignInButton mode="modal">
            <button className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white">
              Sign in
            </button>
          </SignInButton>
        </div>
      </Unauthenticated>
      <Authenticated>{children}</Authenticated>
    </>
  );
}
