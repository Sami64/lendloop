'use client';

import { useState } from 'react';
import type { Id } from '@convex/_generated/dataModel';
import { useIncomingLoanRequests } from '../application/use-incoming-loan-requests';
import { LoanRequestList } from './loan-request-list';

type IncomingAction = 'approve' | 'decline' | 'return';

export function IncomingLoanRequests({
  onError,
  onNotice,
}: {
  onError: (message: string | null) => void;
  onNotice: (notice: { readonly message: string }) => void;
}) {
  const requests = useIncomingLoanRequests();
  const [pending, setPending] = useState<{ loanId: Id<'loans'>; action: IncomingAction } | null>(
    null,
  );
  const [actionError, setActionError] = useState<string | null>(null);

  async function runAction(
    loanId: Id<'loans'>,
    action: IncomingAction,
    work: () => Promise<void>,
    success: string,
    fallback: string,
  ) {
    setPending({ loanId, action });
    setActionError(null);
    onError(null);
    try {
      await work();
      onNotice({ message: success });
    } catch (caught: unknown) {
      const message = caught instanceof Error ? caught.message : fallback;
      setActionError(message);
      onError(message);
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {actionError !== null ? (
        <p
          role="alert"
          className="rounded-2xl border border-[var(--warn)] bg-[var(--warn-wash)] px-4 py-3 text-sm text-[var(--warn)]"
        >
          {actionError}
        </p>
      ) : null}
      <LoanRequestList
        loans={requests.loans}
        empty="No incoming requests yet."
        actions={(loan) => (
          <div className="mt-3 flex flex-wrap gap-2">
            {loan.status === 'pending' ? (
              <>
                <button
                  type="button"
                  disabled={pending !== null}
                  className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm text-white disabled:opacity-70"
                  onClick={() =>
                    void runAction(
                      loan._id,
                      'approve',
                      () => requests.approveLoan(loan._id),
                      `${loan.toolName} request approved`,
                      'Could not approve',
                    )
                  }
                >
                  {pending?.loanId === loan._id && pending.action === 'approve' ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="ll-spinner" aria-hidden="true" />
                      Approving...
                    </span>
                  ) : (
                    'Approve'
                  )}
                </button>
                <button
                  type="button"
                  disabled={pending !== null}
                  className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm disabled:opacity-70"
                  onClick={() =>
                    void runAction(
                      loan._id,
                      'decline',
                      () => requests.declineLoan(loan._id),
                      `${loan.toolName} request declined`,
                      'Could not decline',
                    )
                  }
                >
                  {pending?.loanId === loan._id && pending.action === 'decline' ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="ll-spinner" aria-hidden="true" />
                      Declining...
                    </span>
                  ) : (
                    'Decline'
                  )}
                </button>
              </>
            ) : null}
            {loan.status === 'approved' ? (
              <button
                type="button"
                disabled={pending !== null}
                className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm disabled:opacity-70"
                onClick={() =>
                  void runAction(
                    loan._id,
                    'return',
                    () => requests.markLoanReturned(loan._id),
                    `${loan.toolName} marked returned`,
                    'Could not mark returned',
                  )
                }
              >
                {pending?.loanId === loan._id && pending.action === 'return' ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="ll-spinner" aria-hidden="true" />
                    Marking returned...
                  </span>
                ) : (
                  'Mark returned'
                )}
              </button>
            ) : null}
          </div>
        )}
      />
    </div>
  );
}
