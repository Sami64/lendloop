import type { Id } from '@convex/_generated/dataModel';
import type { AutomationEvent } from '@/features/automation';
import type { LoanStatus } from './loan-status';

export type LoanRow = {
  readonly _id: Id<'loans'>;
  readonly toolId: Id<'tools'>;
  readonly toolName: string;
  readonly category: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly status: LoanStatus;
  readonly borrowerDisplayName: string;
  readonly ownerDisplayName: string;
  readonly overdue: boolean;
  readonly automation: ReadonlyArray<AutomationEvent>;
};
