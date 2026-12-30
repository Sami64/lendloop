'use client';

import type { ReactNode } from 'react';
import { LoanAutomationActivity } from '@/features/automation';
import type { LoanRow } from '../domain/loan-row';

export function LoanRequestList({
  loans,
  empty,
  actions,
}: {
  loans: ReadonlyArray<LoanRow> | undefined;
  empty: string;
  actions?: (loan: LoanRow) => ReactNode;
}) {
  if (loans === undefined) {
    return <p className="text-sm text-[var(--muted)]">Loading loans</p>;
  }
  if (loans.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
        {empty}
      </p>
    );
  }

  return (
    <ul className="grid gap-4">
      {loans.map((loan) => (
        <li
          key={loan._id}
          className="rounded-[1.6rem] border border-[var(--line)] bg-[var(--card)] p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-semibold tracking-tight">{loan.toolName}</h3>
            <span className="rounded-full bg-[var(--badge)] px-2 py-0.5 text-xs font-medium text-[var(--accent-dark)]">
              {labelStatus(loan.status)}
            </span>
            {loan.overdue ? (
              <span className="rounded-full bg-[var(--warn-wash)] px-2 py-0.5 text-xs text-[var(--warn)]">
                Overdue
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {loan.category} · {loan.startDate} to {loan.endDate} · borrower{' '}
            {loan.borrowerDisplayName} · owner {loan.ownerDisplayName}
          </p>
          {actions?.(loan)}
          <LoanAutomationActivity events={loan.automation} />
        </li>
      ))}
    </ul>
  );
}

function labelStatus(status: LoanRow['status']): string {
  if (status === 'pending') {
    return 'Pending';
  }
  if (status === 'approved') {
    return 'Approved';
  }
  if (status === 'declined') {
    return 'Declined';
  }
  return 'Returned';
}
