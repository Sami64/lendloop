import { v } from 'convex/values';
import type { Doc, Id } from './_generated/dataModel';
import type { QueryCtx } from './_generated/server';

export const loanStatus = v.union(
  v.literal('pending'),
  v.literal('approved'),
  v.literal('declined'),
  v.literal('returned'),
);

const automationEventView = v.object({
  _id: v.id('automationEvents'),
  kind: v.union(v.literal('notification'), v.literal('overdue_reminder'), v.literal('error')),
  status: v.union(
    v.literal('sent'),
    v.literal('failed'),
    v.literal('skipped'),
    v.literal('logged'),
  ),
  message: v.string(),
  createdAt: v.number(),
});

export const loanView = v.object({
  _id: v.id('loans'),
  toolId: v.id('tools'),
  toolName: v.string(),
  category: v.string(),
  startDate: v.string(),
  endDate: v.string(),
  status: loanStatus,
  borrowerDisplayName: v.string(),
  ownerDisplayName: v.string(),
  overdue: v.boolean(),
  automation: v.array(automationEventView),
});

async function automationForLoan(ctx: QueryCtx, loanId: Id<'loans'>) {
  const events = await ctx.db
    .query('automationEvents')
    .withIndex('by_loan', (q) => q.eq('loanId', loanId))
    .take(50);

  return events
    .sort((left, right) => right.createdAt - left.createdAt)
    .slice(0, 8)
    .map((event) => ({
      _id: event._id,
      kind: event.kind,
      status: event.status,
      message: event.message,
      createdAt: event.createdAt,
    }));
}

export async function projectLoan(ctx: QueryCtx, loan: Doc<'loans'>, today: string) {
  const tool = await ctx.db.get('tools', loan.toolId);
  const borrower = await ctx.db.get('users', loan.borrowerId);
  const owner = await ctx.db.get('users', loan.ownerId);

  return {
    _id: loan._id,
    toolId: loan.toolId,
    toolName: tool?.name ?? 'Removed tool',
    category: tool?.category ?? 'Unknown',
    startDate: loan.startDate,
    endDate: loan.endDate,
    status: loan.status,
    borrowerDisplayName: borrower?.displayName ?? 'Neighbor',
    ownerDisplayName: owner?.displayName ?? 'Neighbor',
    overdue: loan.status === 'approved' && loan.endDate < today,
    automation: await automationForLoan(ctx, loan._id),
  };
}
