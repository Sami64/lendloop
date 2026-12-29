import { describe, expect, it } from 'vitest';
import {
  isDuplicateIdempotencyKey,
  notificationEventKey,
  overdueReminderKey,
} from '../convex/idempotencyKey';

describe('idempotency keys', () => {
  it('builds the overdue reminder key from loan id and UTC date', () => {
    expect(overdueReminderKey('loan_123', '2026-12-29')).toBe('overdue:loan_123:2026-12-29');
  });

  it('rejects malformed overdue reminder inputs', () => {
    expect(() => overdueReminderKey('', '2026-12-29')).toThrow();
    expect(() => overdueReminderKey('loan_123', '12/29/2026')).toThrow();
  });

  it('builds notification keys from loan, status, and revision', () => {
    expect(notificationEventKey('loan_123', 'approved', 2)).toBe('notify:loan_123:approved:2');
  });

  it('detects duplicate write-back keys so retries do not insert a second event', () => {
    const existing = ['overdue:loan_123:2026-12-29'];
    expect(isDuplicateIdempotencyKey(existing, 'overdue:loan_123:2026-12-29')).toBe(true);
    expect(isDuplicateIdempotencyKey(existing, 'overdue:loan_123:2026-12-30')).toBe(false);
  });
});
