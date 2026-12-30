# LendLoop

LendLoop is a neighborhood board for lending and borrowing tools. Anyone can browse available tools. Signed-in neighbors can list tools, request loans, and manage incoming requests. Admins can review every loan, remove listings, and mark Trusted Lenders.

## Stack

- Next.js App Router and strict TypeScript
- Clerk authentication
- Convex backend, authorization, and persistence
- Self-hosted n8n through Docker Compose

## Architecture

```mermaid
flowchart LR
  Browser[Next.js App Router] --> Clerk[Clerk]
  Browser --> Convex[Convex queries and mutations]
  Clerk --> Convex
  Convex --> N8n[n8n workflows]
  N8n --> ConvexHttp[Convex HTTP actions]
```

Web code lives under `src/features/<feature>/` with domain, application, infrastructure, and presentation layers. Next.js routes stay thin. Convex owns business rules, RBAC, writes, idempotency, and audit metadata.

## Setup

1. Copy `.env.example` to `.env.local` and fill in Clerk and Convex values.
2. Install dependencies: `npm install`
3. Start Convex: `npx convex dev`
4. Optional: seed demo data (safe to re-run): `npx convex run seed:seedDemoData`
   This populates sample tools, a Trusted Lender, and an overdue loan for testing the n8n daily overdue reminders workflow.
5. Set the Clerk issuer on the Convex deployment:
   `npx convex env set CLERK_JWT_ISSUER_DOMAIN https://<your-clerk-frontend-api>`
6. Start the web app: `npm run dev`
7. Copy `n8n/.env.example` to `n8n/.env`, set secrets, then run `docker compose -f n8n/docker-compose.yml --env-file n8n/.env up -d`
8. Import the JSON workflows from `n8n/workflows/` and activate them.

Promote an admin after that user has signed in once:

```bash
npx convex run users:promoteToAdminInternal '{"clerkUserId":"user_..."}'
```

`npm run typecheck`, `npm test`, and `npm run build` succeed without live Clerk or Convex keys. Missing public keys show an explicit unconfigured state instead of a fake signed-in experience.

## Environment

| Variable                            | Where          | Purpose                                  |
| ----------------------------------- | -------------- | ---------------------------------------- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Next.js        | Clerk browser key                        |
| `CLERK_SECRET_KEY`                  | Next.js        | Clerk server key                         |
| `NEXT_PUBLIC_CONVEX_URL`            | Next.js        | Convex client URL                        |
| `NEXT_PUBLIC_CONVEX_SITE_URL`       | Next.js        | Convex HTTP actions URL                  |
| `CLERK_JWT_ISSUER_DOMAIN`           | Convex         | Clerk JWT issuer for Convex auth         |
| `CLERK_FRONTEND_API_URL`            | Convex         | Alternate Clerk issuer source            |
| `N8N_REQUEST_WEBHOOK_URL`           | Convex         | Borrow-request webhook                   |
| `CONVEX_TO_N8N_SECRET`              | Convex and n8n | HMAC secret for Convex to n8n            |
| `N8N_TO_CONVEX_SECRET`              | Convex and n8n | HMAC secret for n8n to Convex            |
| `N8N_ENCRYPTION_KEY`                | n8n            | n8n credential encryption                |
| `CONVEX_SITE_URL`                   | n8n            | Convex HTTP base URL used by workflows   |
| `N8N_WEBHOOK_PATH`                  | n8n            | Path Convex signs for the borrow webhook |
| `NOTIFICATION_WEBHOOK_URL`          | n8n            | Optional outbound notification target    |
| `REMINDER_WEBHOOK_URL`              | n8n            | Optional overdue reminder target         |

## Security

- Public queries return only tool name and category.
- Convex resolves the Clerk identity on every privileged query and mutation.
- Users can change only their own listings and requests. Admins can view all loans, remove any listing, and mark or unmark Trusted Lenders.
- Borrow requests validate dates, ownership, and approved-loan overlap on the server.
- Convex and n8n sign requests with HMAC-SHA256 over `timestamp.METHOD.path.rawBody`, reject timestamps outside a five-minute window, and compare signatures in constant time.
- Directional secrets stay in environment variables.
- Automation write-backs are idempotent through `notify:<loanId>:<status>:<revision>` and `overdue:<loanId>:<YYYY-MM-DD>`.

## Production changes

- Use a Convex cloud deployment and production Clerk instance.
- Set real issuer, webhook URLs, and rotated HMAC secrets. Do not use placeholder issuers.
- Host n8n behind TLS and restrict the Convex HTTP actions to that host.
- Send real notification and reminder webhooks instead of the local mock log path.
- Keep admin promotion as an operator-only Convex internal mutation.

## Checks

```bash
npm run typecheck
npm test
npm run lint
npm run build
```
