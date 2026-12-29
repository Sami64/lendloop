import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import { requireAdmin, requireCurrentUser, toActor } from './authenticatedUser';
import { canActAsLender, canViewAllLoans, canViewLoan } from './accessPolicy';
import { isIsoDate, rangesOverlap, utcToday, validateDateRange } from './loanCalendar';
import { loanView, projectLoan } from './loanView';
import { enqueueStatusWebhook } from './loanWebhookEnqueue';
import type { Id } from './_generated/dataModel';
import type { MutationCtx, QueryCtx } from './_generated/server';

async function overlappingApprovedLoan(
  ctx: QueryCtx,
  toolId: Id<'tools'>,
  startDate: string,
  endDate: string,
  ignoreLoanId?: Id<'loans'>,
) {
  const approved = await ctx.db
    .query('loans')
    .withIndex('by_tool_and_status', (q) => q.eq('toolId', toolId).eq('status', 'approved'))
    .take(100);

  return approved.find(
    (loan) =>
      loan._id !== ignoreLoanId && rangesOverlap(loan.startDate, loan.endDate, startDate, endDate),
  );
}

export const requestBorrow = mutation({
  args: {
    toolId: v.id('tools'),
    startDate: v.string(),
    endDate: v.string(),
  },
  returns: v.id('loans'),
  handler: async (ctx, args) => {
    const borrower = await requireCurrentUser(ctx);
    const tool = await ctx.db.get('tools', args.toolId);
    if (tool === null) {
      throw new Error('Tool not found');
    }
    if (tool.ownerId === borrower._id) {
      throw new Error('You cannot borrow your own tool');
    }

    const range = validateDateRange(args.startDate, args.endDate, utcToday());
    if (!range.ok) {
      throw new Error(`Invalid date range: ${range.reason}`);
    }

    const overlap = await overlappingApprovedLoan(ctx, args.toolId, args.startDate, args.endDate);
    if (overlap) {
      throw new Error('Those dates overlap an approved loan');
    }

    const now = Date.now();
    const loanId = await ctx.db.insert('loans', {
      toolId: tool._id,
      borrowerId: borrower._id,
      ownerId: tool.ownerId,
      startDate: args.startDate,
      endDate: args.endDate,
      status: 'pending',
      revision: 1,
      updatedAt: now,
    });

    const loan = await ctx.db.get('loans', loanId);
    if (loan === null) {
      throw new Error('Failed to create loan');
    }
    await enqueueStatusWebhook(ctx, loan, tool.name);
    return loanId;
  },
});

async function transitionLoan(
  ctx: MutationCtx,
  loanId: Id<'loans'>,
  nextStatus: 'approved' | 'declined' | 'returned',
) {
  const actor = await requireCurrentUser(ctx);
  const loan = await ctx.db.get('loans', loanId);
  if (loan === null) {
    throw new Error('Loan not found');
  }
  if (!canActAsLender(toActor(actor), loan.ownerId)) {
    throw new Error('Only the tool owner can update this request');
  }

  if (nextStatus === 'approved' || nextStatus === 'declined') {
    if (loan.status !== 'pending') {
      throw new Error('Only pending requests can be approved or declined');
    }
  }
  if (nextStatus === 'returned' && loan.status !== 'approved') {
    throw new Error('Only active loans can be marked returned');
  }

  if (nextStatus === 'approved') {
    const overlap = await overlappingApprovedLoan(
      ctx,
      loan.toolId,
      loan.startDate,
      loan.endDate,
      loan._id,
    );
    if (overlap) {
      throw new Error('Those dates overlap an approved loan');
    }
  }

  const tool = await ctx.db.get('tools', loan.toolId);
  await ctx.db.patch('loans', loanId, {
    status: nextStatus,
    revision: loan.revision + 1,
    updatedAt: Date.now(),
  });

  const updated = await ctx.db.get('loans', loanId);
  if (updated === null) {
    throw new Error('Loan not found after update');
  }
  await enqueueStatusWebhook(ctx, updated, tool?.name ?? 'Tool');
}

export const approve = mutation({
  args: { loanId: v.id('loans') },
  returns: v.null(),
  handler: async (ctx, args) => {
    await transitionLoan(ctx, args.loanId, 'approved');
    return null;
  },
});

export const decline = mutation({
  args: { loanId: v.id('loans') },
  returns: v.null(),
  handler: async (ctx, args) => {
    await transitionLoan(ctx, args.loanId, 'declined');
    return null;
  },
});

export const markReturned = mutation({
  args: { loanId: v.id('loans') },
  returns: v.null(),
  handler: async (ctx, args) => {
    await transitionLoan(ctx, args.loanId, 'returned');
    return null;
  },
});

export const listMine = query({
  args: { today: v.string() },
  returns: v.array(loanView),
  handler: async (ctx, args) => {
    if (!isIsoDate(args.today)) {
      throw new Error('today must be YYYY-MM-DD');
    }
    const user = await requireCurrentUser(ctx);
    const loans = await ctx.db
      .query('loans')
      .withIndex('by_borrower', (q) => q.eq('borrowerId', user._id))
      .take(200);

    const rows = [];
    for (const loan of loans) {
      rows.push(await projectLoan(ctx, loan, args.today));
    }
    return rows.sort((left, right) => right.startDate.localeCompare(left.startDate));
  },
});

export const listIncoming = query({
  args: { today: v.string() },
  returns: v.array(loanView),
  handler: async (ctx, args) => {
    if (!isIsoDate(args.today)) {
      throw new Error('today must be YYYY-MM-DD');
    }
    const user = await requireCurrentUser(ctx);
    const loans = await ctx.db
      .query('loans')
      .withIndex('by_owner', (q) => q.eq('ownerId', user._id))
      .take(200);

    const rows = [];
    for (const loan of loans) {
      rows.push(await projectLoan(ctx, loan, args.today));
    }
    return rows.sort((left, right) => right.startDate.localeCompare(left.startDate));
  },
});

export const listAllAdmin = query({
  args: { today: v.string() },
  returns: v.array(loanView),
  handler: async (ctx, args) => {
    if (!isIsoDate(args.today)) {
      throw new Error('today must be YYYY-MM-DD');
    }
    const admin = await requireAdmin(ctx);
    if (!canViewAllLoans(toActor(admin))) {
      throw new Error('Admin access required');
    }
    const loans = await ctx.db.query('loans').take(500);
    const rows = [];
    for (const loan of loans) {
      rows.push(await projectLoan(ctx, loan, args.today));
    }
    return rows.sort((left, right) => right.startDate.localeCompare(left.startDate));
  },
});

export const get = query({
  args: { loanId: v.id('loans'), today: v.string() },
  returns: v.union(loanView, v.null()),
  handler: async (ctx, args) => {
    if (!isIsoDate(args.today)) {
      throw new Error('today must be YYYY-MM-DD');
    }
    const user = await requireCurrentUser(ctx);
    const loan = await ctx.db.get('loans', args.loanId);
    if (loan === null) {
      return null;
    }
    if (!canViewLoan(toActor(user), loan.borrowerId, loan.ownerId)) {
      throw new Error('You cannot view this loan');
    }
    return await projectLoan(ctx, loan, args.today);
  },
});
