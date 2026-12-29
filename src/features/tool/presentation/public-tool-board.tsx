'use client';

import { SignInButton } from '@clerk/nextjs';
import { usePublicToolCatalog } from '../application/use-public-tool-catalog';

export function PublicToolBoard({
  convexConfigured,
  clerkConfigured,
}: {
  convexConfigured: boolean;
  clerkConfigured: boolean;
}) {
  if (!convexConfigured) {
    return (
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10">
        <h1 className="text-4xl font-semibold tracking-tight">LendLoop</h1>
        <p className="text-lg text-[var(--muted)]">
          Borrow a drill. Lend a ladder. A neighborhood board for sharing tools.
        </p>
        <p className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-sm">
          Set NEXT_PUBLIC_CONVEX_URL to load the public tool list from Convex.
        </p>
      </section>
    );
  }

  return <PublicToolBoardQuery clerkConfigured={clerkConfigured} />;
}

function PublicToolBoardQuery({ clerkConfigured }: { clerkConfigured: boolean }) {
  const { tools } = usePublicToolCatalog(true);

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10">
      <div className="max-w-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">LendLoop</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
          Borrow a drill. Lend a ladder.
        </h1>
        <p className="mt-4 text-lg text-[var(--muted)]">
          A neighborhood board for sharing tools. Browse what is free today, then sign in to list a
          tool or request a loan.
        </p>
        <div className="mt-6">
          {clerkConfigured ? (
            <SignInButton mode="modal">
              <button className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-dark)]">
                Sign in to lend or borrow
              </button>
            </SignInButton>
          ) : (
            <p className="text-sm text-[var(--muted)]">Add Clerk keys to enable sign-in.</p>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium">Available tools</h2>
        <p className="text-sm text-[var(--muted)]">Public listings show name and category only.</p>
        {tools === undefined ? (
          <p className="mt-4 text-sm text-[var(--muted)]">Loading available tools…</p>
        ) : tools.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
            No tools are available right now. Check back soon.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {tools.map((tool) => (
              <li
                key={`${tool.name}-${tool.category}`}
                className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4"
              >
                <p className="font-medium">{tool.name}</p>
                <p className="text-sm text-[var(--muted)]">{tool.category}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
