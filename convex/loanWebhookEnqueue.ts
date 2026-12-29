import type { Doc } from './_generated/dataModel';
import type { MutationCtx } from './_generated/server';
import { internal } from './_generated/api';
import { notificationEventKey } from './idempotencyKey';

export async function enqueueStatusWebhook(
  ctx: MutationCtx,
  loan: Doc<'loans'>,
  toolName: string,
): Promise<void> {
  const eventKey = notificationEventKey(loan._id, loan.status, loan.revision);
  const existing = await ctx.db
    .query('webhookDeliveries')
    .withIndex('by_event_key', (q) => q.eq('eventKey', eventKey))
    .unique();
  if (existing !== null) {
    return;
  }

  const payload = JSON.stringify({
    event: 'loan.status_changed',
    loanId: loan._id,
    toolId: loan.toolId,
    toolName,
    status: loan.status,
    startDate: loan.startDate,
    endDate: loan.endDate,
    revision: loan.revision,
    idempotencyKey: eventKey,
  });

  const deliveryId = await ctx.db.insert('webhookDeliveries', {
    loanId: loan._id,
    eventKey,
    status: 'pending',
    attempts: 0,
    payload,
    updatedAt: Date.now(),
  });

  await ctx.scheduler.runAfter(0, internal.automation.deliverLoanWebhook, {
    deliveryId,
  });
}
