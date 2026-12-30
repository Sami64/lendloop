'use client';

import Link from 'next/link';
import { SignInButton } from '@clerk/nextjs';
import { Authenticated, Unauthenticated } from 'convex/react';
import { usePublicToolCatalog } from '../application/use-public-tool-catalog';
import { LandingMotion } from './landing-motion';
import { PublicHowItWorks } from './public-how-it-works';

export function PublicToolBoard({
  convexConfigured,
  clerkConfigured,
}: {
  convexConfigured: boolean;
  clerkConfigured: boolean;
}) {
  if (!convexConfigured) {
    return (
      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-20">
        <h1 className="font-display max-w-5xl text-[clamp(2.5rem,5vw,4.75rem)] leading-[0.95] font-semibold tracking-tight">
          Borrow a drill. Lend a ladder.
        </h1>
        <p className="max-w-2xl text-lg text-[var(--muted)]">
          A neighborhood board for sharing tools. Browse what is free today, then sign in to list a
          tool or request a loan.
        </p>
        <p className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-sm">
          Set NEXT_PUBLIC_CONVEX_URL to load the public tool list from Convex.
        </p>
      </section>
    );
  }

  return (
    <PublicToolBoardQuery clerkConfigured={clerkConfigured} convexConfigured={convexConfigured} />
  );
}

function PublicToolBoardQuery({
  clerkConfigured,
  convexConfigured,
}: {
  clerkConfigured: boolean;
  convexConfigured: boolean;
}) {
  const { tools } = usePublicToolCatalog(true);

  return (
    <LandingMotion>
      <div className="mx-auto flex w-full max-w-6xl flex-col px-4">
        <section className="grid items-end gap-10 py-20 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)] md:py-28">
          <div data-hero-copy className="max-w-5xl">
            <h1 className="font-display text-[clamp(2.5rem,5vw,4.75rem)] leading-[0.95] font-semibold tracking-tight">
              Borrow a drill. Lend a ladder.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted)]">
              A neighborhood board for sharing tools. Browse what is free today, then sign in to
              list a tool or request a loan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <HeroPrimaryAction
                clerkConfigured={clerkConfigured}
                convexConfigured={convexConfigured}
              />
              <a
                href="#available-tools"
                className="rounded-full border border-[var(--ink)] px-5 py-2.5 text-sm font-medium text-[var(--ink)]"
              >
                Browse available tools
              </a>
            </div>
          </div>
          <aside className="rounded-[1.8rem] border border-[var(--line)] bg-[var(--card)] p-6">
            <p className="font-display text-2xl font-semibold tracking-tight">On the board today</p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Public listings show the tool name and category only. Sign in to see condition, owner,
              and request a loan.
            </p>
          </aside>
        </section>

        <PublicHowItWorks />

        <section id="available-tools" data-reveal className="py-24 md:py-32">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Available tools
          </h2>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Public listings show name and category only.
          </p>
          {tools === undefined ? (
            <p className="mt-6 text-sm text-[var(--muted)]">Loading available tools</p>
          ) : tools.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
              No tools are available right now. Check back soon.
            </p>
          ) : (
            <ul className="mt-8 grid grid-flow-dense gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool, index) => (
                <li
                  key={`${tool.name}-${tool.category}`}
                  data-board-card
                  className={`overflow-hidden rounded-[1.6rem] border border-[var(--line)] bg-[var(--card)] p-5 transition-transform duration-500 ease-out hover:-translate-y-1 ${
                    index === 0 && tools.length > 2 ? 'sm:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <p className="font-display text-xl font-semibold tracking-tight">{tool.name}</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">{tool.category}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section data-reveal className="border-t border-[var(--line)] py-20 md:py-28">
          <h2 className="font-display max-w-4xl text-3xl font-semibold tracking-tight md:text-5xl">
            Ready to lend a tool or borrow one for the weekend?
          </h2>
          <div className="mt-8">
            <HeroPrimaryAction
              clerkConfigured={clerkConfigured}
              convexConfigured={convexConfigured}
            />
          </div>
          <p className="mt-10 text-sm text-[var(--muted)]">LendLoop neighborhood tool library</p>
        </section>
      </div>
    </LandingMotion>
  );
}

function HeroPrimaryAction({
  clerkConfigured,
  convexConfigured,
}: {
  clerkConfigured: boolean;
  convexConfigured: boolean;
}) {
  if (!clerkConfigured) {
    return <p className="text-sm text-[var(--muted)]">Add Clerk keys to enable sign-in.</p>;
  }

  if (!convexConfigured) {
    return (
      <SignInButton mode="modal">
        <button className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-dark)]">
          Sign in to lend or borrow
        </button>
      </SignInButton>
    );
  }

  return (
    <>
      <Authenticated>
        <Link
          href="/dashboard"
          className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-dark)]"
        >
          Open Tool Board
        </Link>
      </Authenticated>
      <Unauthenticated>
        <SignInButton mode="modal">
          <button className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-dark)]">
            Sign in to lend or borrow
          </button>
        </SignInButton>
      </Unauthenticated>
    </>
  );
}
