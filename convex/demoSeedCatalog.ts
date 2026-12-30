/**
 * Fixed demo records and date windows for the local LendLoop seed.
 * Clerk ids stay synthetic so re-running the seed can find the same neighbors.
 */

import { isIsoDate } from './loanCalendar';
import type { ToolCondition } from './toolListingFields';

export const DEMO_LENDER_CLERK_USER_ID = 'demo_lender_maya';
export const DEMO_BORROWER_CLERK_USER_ID = 'demo_borrower_kofi';
export const DEMO_OVERDUE_TOOL_NAME = 'Cordless Drill';
export const DEMO_PENDING_TOOL_NAME = 'Extension Ladder';
export const DEMO_AUTOMATION_IDEMPOTENCY_KEY = 'seed:demo:notification:overdue-loan';

const DEMO_TOKEN_ISSUER = 'https://demo.lendloop.local';

export type DemoUserSeed = {
  readonly clerkUserId: string;
  readonly displayName: string;
  readonly isTrustedLender: boolean;
};

export type DemoToolSeed = {
  readonly name: string;
  readonly category: string;
  readonly condition: ToolCondition;
  readonly description: string;
};

export type SeedCount = {
  readonly created: number;
  readonly existing: number;
};

export type LoanDateWindow = {
  readonly startDate: string;
  readonly endDate: string;
};

export const DEMO_USERS: ReadonlyArray<DemoUserSeed> = [
  {
    clerkUserId: DEMO_LENDER_CLERK_USER_ID,
    displayName: 'Maya Adeyemi',
    isTrustedLender: true,
  },
  {
    clerkUserId: DEMO_BORROWER_CLERK_USER_ID,
    displayName: 'Kofi Mensah',
    isTrustedLender: false,
  },
];

export const DEMO_TOOLS: ReadonlyArray<DemoToolSeed> = [
  {
    name: DEMO_OVERDUE_TOOL_NAME,
    category: 'Power Tools',
    condition: 'good',
    description: 'Compact 18V drill with two batteries, a charger, and a small bit set.',
  },
  {
    name: 'Circular Saw',
    category: 'Power Tools',
    condition: 'excellent',
    description: '7-1/4 inch saw with a recently sharpened blade and a rip fence.',
  },
  {
    name: 'Push Lawn Mower',
    category: 'Lawn & Garden',
    condition: 'good',
    description: 'Manual reel mower sized for a small front yard or side strip.',
  },
  {
    name: DEMO_PENDING_TOOL_NAME,
    category: 'Ladders & Access',
    condition: 'fair',
    description: '24-foot aluminum extension ladder with a working rung lock.',
  },
  {
    name: 'Digital Multimeter',
    category: 'Electronics/Testing',
    condition: 'excellent',
    description: 'Auto-ranging meter with probes, spare fuses, and a zip case.',
  },
  {
    name: 'Hedge Trimmer',
    category: 'Lawn & Garden',
    condition: 'good',
    description: 'Corded 22-inch trimmer for shrubs along a fence line.',
  },
];

/**
 * Builds the synthetic token identifier stored on demo user rows.
 *
 * @param clerkUserId - Fixed demo Clerk subject
 */
export function demoTokenIdentifier(clerkUserId: string): string {
  if (!clerkUserId.trim()) {
    throw new Error('clerkUserId is required');
  }
  return `${DEMO_TOKEN_ISSUER}|${clerkUserId.trim()}`;
}

/**
 * Moves a UTC calendar date by a whole number of days.
 *
 * @param isoDate - Source date in YYYY-MM-DD form
 * @param dayOffset - Days to add; negative values move into the past
 */
export function shiftUtcDate(isoDate: string, dayOffset: number): string {
  if (!isIsoDate(isoDate)) {
    throw new Error('isoDate must be YYYY-MM-DD');
  }
  if (!Number.isInteger(dayOffset)) {
    throw new Error('dayOffset must be an integer');
  }

  const year = Number(isoDate.slice(0, 4));
  const month = Number(isoDate.slice(5, 7));
  const day = Number(isoDate.slice(8, 10));
  return new Date(Date.UTC(year, month - 1, day + dayOffset)).toISOString().slice(0, 10);
}

/**
 * Approved loan window that is already overdue relative to `today`.
 *
 * @param today - UTC calendar date used as the seed day
 */
export function overdueLoanWindow(today: string): LoanDateWindow {
  return {
    startDate: shiftUtcDate(today, -10),
    endDate: shiftUtcDate(today, -3),
  };
}

/**
 * Pending borrow-request window that starts after `today`.
 *
 * @param today - UTC calendar date used as the seed day
 */
export function pendingLoanWindow(today: string): LoanDateWindow {
  return {
    startDate: shiftUtcDate(today, 2),
    endDate: shiftUtcDate(today, 5),
  };
}

/**
 * Empty created/existing tally for one seed table.
 */
export function emptySeedCount(): SeedCount {
  return { created: 0, existing: 0 };
}

/**
 * Returns a new tally after recording whether a record was inserted.
 *
 * @param count - Previous created/existing counts
 * @param created - True when this run inserted the record
 */
export function recordSeedOutcome(count: SeedCount, created: boolean): SeedCount {
  if (created) {
    return { created: count.created + 1, existing: count.existing };
  }
  return { created: count.created, existing: count.existing + 1 };
}
