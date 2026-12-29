# LendLoop

Neighborhood tool-lending board. Next.js App Router, Clerk, Convex, and self-hosted n8n.

## Architecture

- Convex is the only business authority: authorization, date and overlap rules, transactional writes, idempotency, and audit metadata.
- Next.js routes in `src/app` stay thin Server Components. `'use client'` starts at the smallest interactive boundary.
- Web code lives in `src/features/<singular-kebab-feature>/` with `domain/`, `application/`, `infrastructure/`, `presentation/`, and a public `index.ts`.
- Features: `authentication`, `tool`, `loan`, `admin`, `automation`.
- Routes and other features import a feature only through its `index.ts`.
- Convex entry files stay thin and call precisely named modules such as `loanCalendar.ts` and `accessPolicy.ts`. Convex module paths cannot contain hyphens.
- Do not add NestJS, Awilix, repository pass-throughs, or empty layers.

## Source rules

- One primary responsibility per file. Ordinary authored files stay under 400 lines.
- No `utils`, `helpers`, `common`, `services`, `manager`, or `data` buckets.
- Keep code inside its feature until more than one feature genuinely needs it.
- TypeScript is strict. No `any`, unsafe assertions, or non-null assertions.
- Named exports, `import type`, immutable boundaries, guard clauses, and Zod at trust boundaries.
- Comments explain why, not what.
- Never swallow errors or return success-shaped fallbacks. Invalid configuration fails closed.
- Every view handles loading, empty, error, and permission states.

## Commands

- `npm run typecheck`
- `npm test`
- `npm run lint`
- `npm run build`

Use conventional commits: `feat(scope): ...`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

<!-- prettier-ignore -->
If your user has no Convex account, `npx convex dev` runs a backend on this
machine only. To put the app online without an account, follow
`node_modules/convex/docs/auth.md`.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
