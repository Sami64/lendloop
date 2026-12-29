import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

const loanStatus = v.union(
  v.literal('pending'),
  v.literal('approved'),
  v.literal('declined'),
  v.literal('returned'),
);

export default defineSchema({
  users: defineTable({
    clerkUserId: v.string(),
    tokenIdentifier: v.string(),
    displayName: v.string(),
    role: v.union(v.literal('user'), v.literal('admin')),
    isTrustedLender: v.boolean(),
  })
    .index('by_clerk_user_id', ['clerkUserId'])
    .index('by_token', ['tokenIdentifier']),

  tools: defineTable({
    ownerId: v.id('users'),
    name: v.string(),
    category: v.string(),
    condition: v.string(),
    description: v.string(),
  })
    .index('by_owner', ['ownerId'])
    .index('by_category', ['category']),

  loans: defineTable({
    toolId: v.id('tools'),
    borrowerId: v.id('users'),
    ownerId: v.id('users'),
    startDate: v.string(),
    endDate: v.string(),
    status: loanStatus,
    revision: v.number(),
    updatedAt: v.number(),
  })
    .index('by_tool', ['toolId'])
    .index('by_borrower', ['borrowerId'])
    .index('by_owner', ['ownerId'])
    .index('by_status', ['status'])
    .index('by_tool_and_status', ['toolId', 'status']),

  webhookDeliveries: defineTable({
    loanId: v.id('loans'),
    eventKey: v.string(),
    status: v.union(
      v.literal('pending'),
      v.literal('delivered'),
      v.literal('failed'),
      v.literal('skipped'),
    ),
    attempts: v.number(),
    lastError: v.optional(v.string()),
    payload: v.string(),
    updatedAt: v.number(),
  })
    .index('by_event_key', ['eventKey'])
    .index('by_status', ['status']),

  automationEvents: defineTable({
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
    createdAt: v.number(),
  })
    .index('by_idempotency_key', ['idempotencyKey'])
    .index('by_loan', ['loanId'])
    .index('by_created', ['createdAt']),
});
