'use client';

import { useIncomingLoanRequests } from '../application/use-incoming-loan-requests';
import { LoanRequestList } from './loan-request-list';

export function IncomingLoanRequests({ onError }: { onError: (message: string | null) => void }) {
  const requests = useIncomingLoanRequests();

  return (
    <LoanRequestList
      loans={requests.loans}
      empty="No incoming requests yet."
      actions={(loan) => (
        <div className="mt-3 flex flex-wrap gap-2">
          {loan.status === 'pending' ? (
            <>
              <button
                className="rounded-full bg-[var(--accent)] px-3 py-1 text-sm text-white"
                onClick={() =>
                  void requests
                    .approveLoan(loan._id)
                    .catch((caught: unknown) =>
                      onError(caught instanceof Error ? caught.message : 'Could not approve'),
                    )
                }
              >
                Approve
              </button>
              <button
                className="rounded-full border border-[var(--line)] px-3 py-1 text-sm"
                onClick={() =>
                  void requests
                    .declineLoan(loan._id)
                    .catch((caught: unknown) =>
                      onError(caught instanceof Error ? caught.message : 'Could not decline'),
                    )
                }
              >
                Decline
              </button>
            </>
          ) : null}
          {loan.status === 'approved' ? (
            <button
              className="rounded-full border border-[var(--line)] px-3 py-1 text-sm"
              onClick={() =>
                void requests
                  .markLoanReturned(loan._id)
                  .catch((caught: unknown) =>
                    onError(caught instanceof Error ? caught.message : 'Could not mark returned'),
                  )
              }
            >
              Mark returned
            </button>
          ) : null}
        </div>
      )}
    />
  );
}
