import { describe, expect, it } from 'vitest';
import { isLoanOverdue, isIsoDate } from '../convex/loanCalendar';
import { assertToolFields } from '../convex/toolListingFields';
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
  shiftUtcDate,
} from '../convex/demoSeedCatalog';

describe('demo seed catalog', () => {
  it('uses the fixed synthetic Clerk ids for the lender and borrower', () => {
    expect(DEMO_LENDER_CLERK_USER_ID).toBe('demo_lender_maya');
    expect(DEMO_BORROWER_CLERK_USER_ID).toBe('demo_borrower_kofi');
    expect(DEMO_USERS.map((user) => user.clerkUserId)).toEqual([
      'demo_lender_maya',
      'demo_borrower_kofi',
    ]);
  });

  it('marks only the demo lender as a Trusted Lender', () => {
    const lender = DEMO_USERS.find((user) => user.clerkUserId === DEMO_LENDER_CLERK_USER_ID);
    const borrower = DEMO_USERS.find((user) => user.clerkUserId === DEMO_BORROWER_CLERK_USER_ID);

    expect(lender?.isTrustedLender).toBe(true);
    expect(borrower?.isTrustedLender).toBe(false);
  });

  it('builds a synthetic token identifier and rejects a blank Clerk id', () => {
    expect(demoTokenIdentifier('demo_lender_maya')).toBe(
      'https://demo.lendloop.local|demo_lender_maya',
    );
    expect(() => demoTokenIdentifier('   ')).toThrow('clerkUserId is required');
  });

  it('lists five or six valid tools across distinct neighborhood categories', () => {
    expect(DEMO_TOOLS.length).toBeGreaterThanOrEqual(5);
    expect(DEMO_TOOLS.length).toBeLessThanOrEqual(6);

    const categories = new Set(DEMO_TOOLS.map((tool) => tool.category));
    expect(categories.size).toBeGreaterThanOrEqual(4);

    for (const tool of DEMO_TOOLS) {
      expect(() =>
        assertToolFields(tool.name, tool.category, tool.condition, tool.description),
      ).not.toThrow();
    }

    expect(DEMO_TOOLS.some((tool) => tool.name === DEMO_OVERDUE_TOOL_NAME)).toBe(true);
    expect(DEMO_TOOLS.some((tool) => tool.name === DEMO_PENDING_TOOL_NAME)).toBe(true);
    expect(DEMO_OVERDUE_TOOL_NAME).not.toBe(DEMO_PENDING_TOOL_NAME);
  });

  it('shifts UTC calendar dates across month boundaries', () => {
    expect(shiftUtcDate('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftUtcDate('2026-12-30', 2)).toBe('2027-01-01');
    expect(() => shiftUtcDate('12-30-2026', 1)).toThrow('isoDate must be YYYY-MM-DD');
  });

  it('builds an overdue approved window that ends before today', () => {
    const today = '2026-12-30';
    const window = overdueLoanWindow(today);

    expect(isIsoDate(window.startDate)).toBe(true);
    expect(isIsoDate(window.endDate)).toBe(true);
    expect(window.endDate < today).toBe(true);
    expect(window.startDate <= window.endDate).toBe(true);
    expect(isLoanOverdue('approved', window.endDate, today)).toBe(true);
  });

  it('builds a pending request window that starts on or after today', () => {
    const today = '2026-12-30';
    const window = pendingLoanWindow(today);

    expect(window.startDate >= today).toBe(true);
    expect(window.endDate >= window.startDate).toBe(true);
  });

  it('keeps a stable automation idempotency key for the sample activity entry', () => {
    expect(DEMO_AUTOMATION_IDEMPOTENCY_KEY).toBe('seed:demo:notification:overdue-loan');
  });

  it('counts created versus existing records without mutating the previous tally', () => {
    const start = emptySeedCount();
    const afterCreate = recordSeedOutcome(start, true);
    const afterExisting = recordSeedOutcome(afterCreate, false);

    expect(start).toEqual({ created: 0, existing: 0 });
    expect(afterCreate).toEqual({ created: 1, existing: 0 });
    expect(afterExisting).toEqual({ created: 1, existing: 1 });
  });
});
