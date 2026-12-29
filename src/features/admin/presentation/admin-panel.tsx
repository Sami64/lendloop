'use client';

import { LoanRequestList } from '@/features/loan';
import { TrustedLenderBadge } from '@/features/tool';
import { useAdminOverview } from '../application/use-admin-overview';

export function AdminPanel({
  isAdmin,
  onError,
}: {
  isAdmin: boolean;
  onError: (message: string | null) => void;
}) {
  if (!isAdmin) {
    return (
      <p className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-sm">
        Admin access is required to view all loans, listings, and trusted lenders.
      </p>
    );
  }

  return <AdminPanelContent onError={onError} />;
}

function AdminPanelContent({ onError }: { onError: (message: string | null) => void }) {
  const overview = useAdminOverview();

  return (
    <section className="flex flex-col gap-8">
      <div>
        <h2 className="text-lg font-medium">All loans</h2>
        <LoanRequestList
          loans={overview.loans}
          empty="No loans yet."
          actions={(loan) =>
            loan.status === 'approved' ? (
              <button
                className="mt-3 rounded-full border border-[var(--line)] px-3 py-1 text-sm"
                onClick={() =>
                  void overview
                    .markLoanReturned(loan._id)
                    .catch((caught: unknown) =>
                      onError(caught instanceof Error ? caught.message : 'Could not mark returned'),
                    )
                }
              >
                Mark returned
              </button>
            ) : null
          }
        />
      </div>

      <div>
        <h2 className="text-lg font-medium">Trusted lenders</h2>
        {overview.lenders === undefined ? (
          <p className="mt-3 text-sm text-[var(--muted)]">Loading lenders…</p>
        ) : overview.lenders.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
            No lenders have signed in yet.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {overview.lenders.map((lender) => (
              <li
                key={lender._id}
                className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2"
              >
                <span>
                  {lender.displayName}
                  {lender.isTrustedLender ? (
                    <span className="ml-2">
                      <TrustedLenderBadge />
                    </span>
                  ) : null}
                </span>
                <button
                  className="text-sm underline"
                  onClick={() =>
                    void overview
                      .setTrustedLender(lender._id, !lender.isTrustedLender)
                      .catch((caught: unknown) =>
                        onError(
                          caught instanceof Error ? caught.message : 'Could not update lender',
                        ),
                      )
                  }
                >
                  {lender.isTrustedLender ? 'Unmark trusted' : 'Mark trusted'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="text-lg font-medium">All listings</h2>
        {overview.tools === undefined ? (
          <p className="mt-3 text-sm text-[var(--muted)]">Loading listings…</p>
        ) : overview.tools.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
            No listings yet.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {overview.tools.map((tool) => (
              <li
                key={tool._id}
                className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2"
              >
                <span>
                  {tool.name} · {tool.category}
                </span>
                <button
                  className="text-sm text-[var(--warn)] underline"
                  onClick={() =>
                    void overview
                      .removeListing(tool._id)
                      .catch((caught: unknown) =>
                        onError(
                          caught instanceof Error ? caught.message : 'Could not remove listing',
                        ),
                      )
                  }
                >
                  Remove listing
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
