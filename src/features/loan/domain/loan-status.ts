export const LOAN_STATUSES = ['pending', 'approved', 'declined', 'returned'] as const;

export type LoanStatus = (typeof LOAN_STATUSES)[number];
