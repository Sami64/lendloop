/**
 * Local demo seed for LendLoop.
 * Internal-only so browsers cannot invoke it; run with `npx convex run seed:seedDemoData`.
 */

import { v } from 'convex/values';
import { internalMutation } from './_generated/server';
import {
  DEMO_AUTOMATION_IDEMPOTENCY_KEY,
  DEMO_BORROWER_CLERK_USER_ID,
  DEMO_LENDER_CLERK_USER_ID,
  DEMO_OVERDUE_TOOL_NAME,
  DEMO_PENDING_TOOL_NAME,
  DEMO_TOOLS,
  DEMO_USERS,
  demoTokenIdentifier,
  emptySeedCount,
  overdueLoanWindow,
  pendingLoanWindow,
  recordSeedOutcome,
} from './demoSeedCatalog';
import { utcToday } from './loanCalendar';
import { assertToolFields } from './toolListingFields';
import type { DemoToolSeed, DemoUserSeed, SeedCount } from './demoSeedCatalog';
import type { Id } from './_generated/dataModel';
import type { MutationCtx } from './_generated/server';

const seedCount = v.object({
  created: v.number(),
  existing: v.number(),
});

type EnsuredId<TableName extends 'users' | 'tools' | 'loans' | 'automationEvents'> = {
  readonly id: Id<TableName>;
  readonly created: boolean;
};

async function ensureDemoUser(ctx: MutationCtx, user: DemoUserSeed): Promise<EnsuredId<'users'>> {
  const existing = await ctx.db
    .query('users')
    .withIndex('by_clerk_user_id', (q) => q.eq('clerkUserId', user.clerkUserId))
    .unique();

  if (existing !== null) {
    if (user.isTrustedLender && !existing.isTrustedLender) {
      await ctx.db.patch('users', existing._id, { isTrustedLender: true });
    }
    return { id: existing._id, created: false };
  }

  const id = await ctx.db.insert('users', {
    clerkUserId: user.clerkUserId,
    tokenIdentifier: demoTokenIdentifier(user.clerkUserId),
    displayName: user.displayName,
    role: 'user',
    isTrustedLender: user.isTrustedLender,
  });
  return { id, created: true };
}

async function ensureDemoTool(
  ctx: MutationCtx,
  ownerId: Id<'users'>,
  tool: DemoToolSeed,
): Promise<EnsuredId<'tools'>> {
  assertToolFields(tool.name, tool.category, tool.condition, tool.description);

  const owned = await ctx.db
    .query('tools')
    .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
    .take(200);
  const existing = owned.find((row) => row.name === tool.name);
  if (existing !== undefined) {
    return { id: existing._id, created: false };
  }

  const id = await ctx.db.insert('tools', {
    ownerId,
    name: tool.name,
    category: tool.category,
    condition: tool.condition,
    description: tool.description,
  });
  return { id, created: true };
}

async function ensureDemoLoan(
  ctx: MutationCtx,
  args: {
    readonly toolId: Id<'tools'>;
    readonly borrowerId: Id<'users'>;
    readonly ownerId: Id<'users'>;
    readonly startDate: string;
    readonly endDate: string;
    readonly status: 'pending' | 'approved';
  },
): Promise<EnsuredId<'loans'>> {
  const toolLoans = await ctx.db
    .query('loans')
    .withIndex('by_tool', (q) => q.eq('toolId', args.toolId))
    .take(200);
  const existing = toolLoans.find(
    (loan) => loan.borrowerId === args.borrowerId && loan.status === args.status,
  );
  if (existing !== undefined) {
    return { id: existing._id, created: false };
  }

  const id = await ctx.db.insert('loans', {
    toolId: args.toolId,
    borrowerId: args.borrowerId,
    ownerId: args.ownerId,
    startDate: args.startDate,
    endDate: args.endDate,
    status: args.status,
    revision: 1,
    updatedAt: Date.now(),
  });
  return { id, created: true };
}

async function ensureDemoAutomationEvent(
  ctx: MutationCtx,
  loanId: Id<'loans'>,
): Promise<EnsuredId<'automationEvents'>> {
  const existing = await ctx.db
    .query('automationEvents')
    .withIndex('by_idempotency_key', (q) => q.eq('idempotencyKey', DEMO_AUTOMATION_IDEMPOTENCY_KEY))
    .unique();

  if (existing !== null) {
    return { id: existing._id, created: false };
  }

  const id = await ctx.db.insert('automationEvents', {
    loanId,
    kind: 'notification',
    status: 'logged',
    message: 'Sample seed activity for the overdue Cordless Drill loan',
    idempotencyKey: DEMO_AUTOMATION_IDEMPOTENCY_KEY,
    createdAt: Date.now(),
  });
  return { id, created: true };
}

function requireDemoUser(
  users: ReadonlyMap<string, Id<'users'>>,
  clerkUserId: string,
): Id<'users'> {
  const userId = users.get(clerkUserId);
  if (userId === undefined) {
    throw new Error(`Demo user ${clerkUserId} was not seeded`);
  }
  return userId;
}

function requireDemoTool(tools: ReadonlyMap<string, Id<'tools'>>, name: string): Id<'tools'> {
  const toolId = tools.get(name);
  if (toolId === undefined) {
    throw new Error(`Demo tool ${name} was not seeded`);
  }
  return toolId;
}

/**
 * Inserts neighborhood demo users, tools, loans, and one automation log.
 * Re-running looks up the same synthetic Clerk ids and skips existing rows.
 */
export const seedDemoData = internalMutation({
  args: {},
  returns: v.object({
    users: seedCount,
    tools: seedCount,
    loans: seedCount,
    automationEvents: seedCount,
  }),
  handler: async (ctx) => {
    const today = utcToday();
    const userIds = new Map<string, Id<'users'>>();
    let users: SeedCount = emptySeedCount();

    for (const user of DEMO_USERS) {
      const ensured = await ensureDemoUser(ctx, user);
      userIds.set(user.clerkUserId, ensured.id);
      users = recordSeedOutcome(users, ensured.created);
    }

    const lenderId = requireDemoUser(userIds, DEMO_LENDER_CLERK_USER_ID);
    const borrowerId = requireDemoUser(userIds, DEMO_BORROWER_CLERK_USER_ID);

    const toolIds = new Map<string, Id<'tools'>>();
    let tools: SeedCount = emptySeedCount();
    for (const tool of DEMO_TOOLS) {
      const ensured = await ensureDemoTool(ctx, lenderId, tool);
      toolIds.set(tool.name, ensured.id);
      tools = recordSeedOutcome(tools, ensured.created);
    }

    const overdueWindow = overdueLoanWindow(today);
    const pendingWindow = pendingLoanWindow(today);
    const overdueLoan = await ensureDemoLoan(ctx, {
      toolId: requireDemoTool(toolIds, DEMO_OVERDUE_TOOL_NAME),
      borrowerId,
      ownerId: lenderId,
      startDate: overdueWindow.startDate,
      endDate: overdueWindow.endDate,
      status: 'approved',
    });
    const pendingLoan = await ensureDemoLoan(ctx, {
      toolId: requireDemoTool(toolIds, DEMO_PENDING_TOOL_NAME),
      borrowerId,
      ownerId: lenderId,
      startDate: pendingWindow.startDate,
      endDate: pendingWindow.endDate,
      status: 'pending',
    });

    let loans: SeedCount = emptySeedCount();
    loans = recordSeedOutcome(loans, overdueLoan.created);
    loans = recordSeedOutcome(loans, pendingLoan.created);

    const automationEvent = await ensureDemoAutomationEvent(ctx, overdueLoan.id);
    const automationEvents = recordSeedOutcome(emptySeedCount(), automationEvent.created);

    return { users, tools, loans, automationEvents };
  },
});
