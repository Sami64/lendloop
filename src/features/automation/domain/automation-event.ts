import type { Id } from '@convex/_generated/dataModel';

export const AUTOMATION_KINDS = ['notification', 'overdue_reminder', 'error'] as const;
export const AUTOMATION_STATUSES = ['sent', 'failed', 'skipped', 'logged'] as const;

export type AutomationKind = (typeof AUTOMATION_KINDS)[number];
export type AutomationStatus = (typeof AUTOMATION_STATUSES)[number];

export type AutomationEvent = {
  readonly _id: Id<'automationEvents'>;
  readonly kind: AutomationKind;
  readonly status: AutomationStatus;
  readonly message: string;
  readonly createdAt: number;
};
