import { describe, expect, it } from 'vitest';
import {
  automationErrorRequestSchema,
  automationEventRequestSchema,
} from '../convex/automationEventRequest';

describe('automation write-back validation', () => {
  it('accepts a complete notification event', () => {
    const parsed = automationEventRequestSchema.safeParse({
      loanId: 'loan_123',
      kind: 'notification',
      status: 'sent',
      message: 'Owner notified',
      idempotencyKey: 'notify:loan_123:pending:1',
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects an automation event with an unknown status', () => {
    const parsed = automationEventRequestSchema.safeParse({
      kind: 'notification',
      status: 'ok',
      message: 'Owner notified',
      idempotencyKey: 'notify:loan_123:pending:1',
    });

    expect(parsed.success).toBe(false);
  });

  it('rejects an error payload without an idempotency key', () => {
    const parsed = automationErrorRequestSchema.safeParse({
      message: 'Workflow failed',
    });

    expect(parsed.success).toBe(false);
  });
});
