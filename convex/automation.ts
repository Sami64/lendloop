import { v } from 'convex/values';
import { env, internalAction, internalMutation, internalQuery } from './_generated/server';
import { internal } from './_generated/api';
import {
  DEFAULT_REPLAY_WINDOW_MS,
  LENDLOOP_SIGNATURE_HEADER,
  LENDLOOP_TIMESTAMP_HEADER,
  signWebhook,
} from './hmacWebhook';
import { isLoanOverdue } from './loanCalendar';
import { overdueReminderKey } from './idempotencyKey';

const MAX_DELIVERY_ATTEMPTS = 5;
const RETRY_DELAYS_MS = [30_000, 120_000, 600_000, 3_600_000];

export const getDelivery = internalQuery({
  args: { deliveryId: v.id('webhookDeliveries') },
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id('webhookDeliveries'),
      loanId: v.id('loans'),
      eventKey: v.string(),
      status: v.union(
        v.literal('pending'),
        v.literal('delivered'),
        v.literal('failed'),
        v.literal('skipped'),
      ),
      attempts: v.number(),
      payload: v.string(),
    }),
  ),
  handler: async (ctx, args) => {
    const delivery = await ctx.db.get('webhookDeliveries', args.deliveryId);
    if (delivery === null) {
      return null;
    }
    return {
      _id: delivery._id,
      loanId: delivery.loanId,
      eventKey: delivery.eventKey,
      status: delivery.status,
      attempts: delivery.attempts,
      payload: delivery.payload,
    };
  },
});

export const markDelivery = internalMutation({
  args: {
    deliveryId: v.id('webhookDeliveries'),
    status: v.union(
      v.literal('pending'),
      v.literal('delivered'),
      v.literal('failed'),
      v.literal('skipped'),
    ),
    attempts: v.number(),
    lastError: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch('webhookDeliveries', args.deliveryId, {
      status: args.status,
      attempts: args.attempts,
      lastError: args.lastError,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const resolveLoanId = internalQuery({
  args: { loanId: v.string() },
  returns: v.union(v.id('loans'), v.null()),
  handler: async (ctx, args) => {
    return ctx.db.normalizeId('loans', args.loanId);
  },
});

export const recordAutomationEvent = internalMutation({
  args: {
    loanId: v.optional(v.id('loans')),
    kind: v.union(v.literal('notification'), v.literal('overdue_reminder'), v.literal('error')),
    status: v.union(
      v.literal('sent'),
      v.literal('failed'),
      v.literal('skipped'),
      v.literal('logged'),
    ),
    message: v.string(),
    idempotencyKey: v.string(),
  },
  returns: v.object({
    duplicate: v.boolean(),
    eventId: v.id('automationEvents'),
  }),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('automationEvents')
      .withIndex('by_idempotency_key', (q) => q.eq('idempotencyKey', args.idempotencyKey))
      .unique();

    if (existing !== null) {
      return { duplicate: true, eventId: existing._id };
    }

    const eventId = await ctx.db.insert('automationEvents', {
      loanId: args.loanId,
      kind: args.kind,
      status: args.status,
      message: args.message,
      idempotencyKey: args.idempotencyKey,
      createdAt: Date.now(),
    });

    return { duplicate: false, eventId };
  },
});

export const listOverdueLoans = internalQuery({
  args: { today: v.string() },
  returns: v.array(
    v.object({
      loanId: v.id('loans'),
      toolName: v.string(),
      endDate: v.string(),
      reminderKey: v.string(),
    }),
  ),
  handler: async (ctx, args) => {
    const approved = await ctx.db
      .query('loans')
      .withIndex('by_status', (q) => q.eq('status', 'approved'))
      .take(500);

    const overdue = [];
    for (const loan of approved) {
      if (!isLoanOverdue(loan.status, loan.endDate, args.today)) {
        continue;
      }
      const reminderKey = overdueReminderKey(loan._id, args.today);
      const existing = await ctx.db
        .query('automationEvents')
        .withIndex('by_idempotency_key', (q) => q.eq('idempotencyKey', reminderKey))
        .unique();
      if (existing !== null) {
        continue;
      }
      const tool = await ctx.db.get('tools', loan.toolId);
      overdue.push({
        loanId: loan._id,
        toolName: tool?.name ?? 'Tool',
        endDate: loan.endDate,
        reminderKey,
      });
    }
    return overdue;
  },
});

/**
 * Signs and POSTs a loan status event to the n8n webhook.
 * Missing webhook configuration is recorded as skipped so local UI still works.
 */
export const deliverLoanWebhook = internalAction({
  args: { deliveryId: v.id('webhookDeliveries') },
  returns: v.null(),
  handler: async (ctx, args) => {
    const delivery = await ctx.runQuery(internal.automation.getDelivery, {
      deliveryId: args.deliveryId,
    });
    if (delivery === null || delivery.status === 'delivered') {
      return null;
    }

    const webhookUrl = env.N8N_REQUEST_WEBHOOK_URL;
    const secret = env.CONVEX_TO_N8N_SECRET;

    if (!webhookUrl || !secret) {
      await ctx.runMutation(internal.automation.markDelivery, {
        deliveryId: args.deliveryId,
        status: 'skipped',
        attempts: delivery.attempts,
        lastError: 'n8n webhook URL or secret is not configured',
      });
      await ctx.runMutation(internal.automation.recordAutomationEvent, {
        loanId: delivery.loanId,
        kind: 'notification',
        status: 'skipped',
        message: 'Notification skipped because n8n is not configured',
        idempotencyKey: delivery.eventKey,
      });
      return null;
    }

    const timestamp = Date.now().toString();
    const path = new URL(webhookUrl).pathname;
    const signature = await signWebhook({
      secret,
      timestamp,
      method: 'POST',
      path,
      rawBody: delivery.payload,
    });

    const attempts = delivery.attempts + 1;

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          [LENDLOOP_TIMESTAMP_HEADER]: timestamp,
          [LENDLOOP_SIGNATURE_HEADER]: signature,
        },
        body: delivery.payload,
      });

      if (!response.ok) {
        throw new Error(`n8n webhook returned ${response.status}`);
      }

      await ctx.runMutation(internal.automation.markDelivery, {
        deliveryId: args.deliveryId,
        status: 'delivered',
        attempts,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Webhook delivery failed';
      const exhausted = attempts >= MAX_DELIVERY_ATTEMPTS;
      await ctx.runMutation(internal.automation.markDelivery, {
        deliveryId: args.deliveryId,
        status: exhausted ? 'failed' : 'pending',
        attempts,
        lastError: message,
      });

      if (!exhausted) {
        const delayIndex = Math.min(attempts - 1, RETRY_DELAYS_MS.length - 1);
        const delay = RETRY_DELAYS_MS[delayIndex];
        if (delay === undefined) {
          throw new Error('Retry delay table is empty');
        }
        await ctx.scheduler.runAfter(delay, internal.automation.deliverLoanWebhook, {
          deliveryId: args.deliveryId,
        });
      } else {
        await ctx.runMutation(internal.automation.recordAutomationEvent, {
          loanId: delivery.loanId,
          kind: 'notification',
          status: 'failed',
          message: 'Notification delivery failed after retries',
          idempotencyKey: `${delivery.eventKey}:failed`,
        });
      }
    }

    return null;
  },
});

export { DEFAULT_REPLAY_WINDOW_MS };
