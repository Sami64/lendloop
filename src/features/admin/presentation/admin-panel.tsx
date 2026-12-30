'use client';

import { useState } from 'react';
import { LoanRequestList } from '@/features/loan';
import { TrustedLenderBadge } from '@/features/tool';
import type { Id } from '@convex/_generated/dataModel';
import { useAdminOverview } from '../application/use-admin-overview';

export function AdminPanel({
  isAdmin,
  onError,
  onNotice,
}: {
  isAdmin: boolean;
  onError: (message: string | null) => void;
  onNotice: (notice: { readonly message: string }) => void;
}) {
  if (!isAdmin) {
    return (
      <p className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-sm">
        Admin access is required to view all loans, listings, and trusted lenders.
      </p>
    );
  }

  return <AdminPanelContent onError={onError} onNotice={onNotice} />;
}

function AdminPanelContent({
  onError,
  onNotice,
}: {
  onError: (message: string | null) => void;
  onNotice: (notice: { readonly message: string }) => void;
}) {
  const overview = useAdminOverview();
  const [pendingReturnId, setPendingReturnId] = useState<Id<'loans'> | null>(null);
  const [pendingLenderId, setPendingLenderId] = useState<Id<'users'> | null>(null);
  const [pendingToolId, setPendingToolId] = useState<Id<'tools'> | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function runAdminAction(work: () => Promise<void>, success: string, fallback: string) {
    setActionError(null);
    onError(null);
    try {
      await work();
      onNotice({ message: success });
    } catch (caught: unknown) {
      const message = caught instanceof Error ? caught.message : fallback;
      setActionError(message);
      onError(message);
    }
  }

  return (
    <section className="flex flex-col gap-8">
      {actionError !== null ? (
        <p
          role="alert"
          className="rounded-2xl border border-[var(--warn)] bg-[var(--warn-wash)] px-4 py-3 text-sm text-[var(--warn)]"
        >
          {actionError}
        </p>
      ) : null}

      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">All loans</h2>
        <div className="mt-4">
          <LoanRequestList
            loans={overview.loans}
            empty="No loans yet."
            actions={(loan) =>
              loan.status === 'approved' ? (
                <button
                  type="button"
                  disabled={pendingReturnId !== null}
                  className="mt-3 rounded-full border border-[var(--line)] px-3 py-1.5 text-sm disabled:opacity-70"
                  onClick={() => {
                    setPendingReturnId(loan._id);
                    void runAdminAction(
                      () => overview.markLoanReturned(loan._id),
                      `${loan.toolName} marked returned`,
                      'Could not mark returned',
                    ).finally(() => setPendingReturnId(null));
                  }}
                >
                  {pendingReturnId === loan._id ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="ll-spinner" aria-hidden="true" />
                      Marking returned...
                    </span>
                  ) : (
                    'Mark returned'
                  )}
                </button>
              ) : null
            }
          />
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">Trusted lenders</h2>
        {overview.lenders === undefined ? (
          <p className="mt-3 text-sm text-[var(--muted)]">Loading lenders</p>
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
                  type="button"
                  disabled={pendingLenderId !== null}
                  className="text-sm underline disabled:opacity-70"
                  onClick={() => {
                    setPendingLenderId(lender._id);
                    void runAdminAction(
                      () => overview.setTrustedLender(lender._id, !lender.isTrustedLender),
                      lender.isTrustedLender
                        ? `${lender.displayName} is no longer a Trusted Lender`
                        : `${lender.displayName} is now a Trusted Lender`,
                      'Could not update lender',
                    ).finally(() => setPendingLenderId(null));
                  }}
                >
                  {pendingLenderId === lender._id ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="ll-spinner" aria-hidden="true" />
                      Updating lender...
                    </span>
                  ) : lender.isTrustedLender ? (
                    'Unmark trusted'
                  ) : (
                    'Mark trusted'
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">All listings</h2>
        {overview.tools === undefined ? (
          <p className="mt-3 text-sm text-[var(--muted)]">Loading listings</p>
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
                  type="button"
                  disabled={pendingToolId !== null}
                  className="text-sm text-[var(--warn)] underline disabled:opacity-70"
                  onClick={() => {
                    setPendingToolId(tool._id);
                    void runAdminAction(
                      () => overview.removeListing(tool._id),
                      `${tool.name} listing removed`,
                      'Could not remove listing',
                    ).finally(() => setPendingToolId(null));
                  }}
                >
                  {pendingToolId === tool._id ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="ll-spinner" aria-hidden="true" />
                      Removing listing...
                    </span>
                  ) : (
                    'Remove listing'
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
