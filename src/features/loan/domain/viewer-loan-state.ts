import type { LoanStatus } from './loan-status';

export type ViewerLoanSnapshot = {
  readonly toolId: string;
  readonly status: LoanStatus;
  readonly startDate: string;
  readonly endDate: string;
};

/**
 * Picks the viewer's open loan for a catalog tool.
 * An approved loan wins over a pending request so the card can show the active window.
 *
 * @param loans - Loans belonging to the signed-in borrower
 * @param toolId - Catalog tool identifier
 */
export function selectViewerLoanForTool(
  loans: ReadonlyArray<ViewerLoanSnapshot>,
  toolId: string,
): ViewerLoanSnapshot | null {
  const matches = loans.filter(
    (loan) => loan.toolId === toolId && (loan.status === 'pending' || loan.status === 'approved'),
  );
  const approved = matches.find((loan) => loan.status === 'approved');
  if (approved !== undefined) {
    return approved;
  }
  return matches.find((loan) => loan.status === 'pending') ?? null;
}
