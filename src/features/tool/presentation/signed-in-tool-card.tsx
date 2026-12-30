'use client';

import type { FormEvent } from 'react';
import type { ViewerLoanSnapshot } from '@/features/loan';
import type { SignedInTool } from '../domain/signed-in-tool';
import { BorrowRequestPanel } from './borrow-request-panel';
import { ToolAvailabilityBadge } from './tool-availability-badge';
import { TrustedLenderBadge } from './trusted-lender-badge';

export function SignedInToolCard({
  tool,
  viewerLoan,
  requestOpen,
  startDate,
  endDate,
  pending,
  error,
  onOpenRequest,
  onStartDateChange,
  onEndDateChange,
  onCancelRequest,
  onSubmitRequest,
  onOpenListings,
  onOpenRequests,
}: {
  tool: SignedInTool;
  viewerLoan: ViewerLoanSnapshot | null;
  requestOpen: boolean;
  startDate: string;
  endDate: string;
  pending: boolean;
  error: string | null;
  onOpenRequest: () => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onCancelRequest: () => void;
  onSubmitRequest: (event: FormEvent) => void;
  onOpenListings: () => void;
  onOpenRequests: () => void;
}) {
  return (
    <li className="rounded-[1.6rem] border border-[var(--line)] bg-[var(--card)] p-5 transition-transform duration-500 ease-out hover:-translate-y-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight">{tool.name}</h2>
        {tool.ownerIsTrustedLender ? <TrustedLenderBadge /> : null}
        <ToolAvailabilityBadge available={tool.available} />
        {tool.isOwner ? (
          <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-xs">
            Your listing
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-sm text-[var(--muted)]">
        {tool.category} · {tool.condition} · listed by {tool.ownerDisplayName}
      </p>
      <p className="mt-3 text-sm leading-6">{tool.description || 'No description provided.'}</p>

      {tool.isOwner ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={onOpenListings}
            className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Manage in My Listings
          </button>
        </div>
      ) : viewerLoan !== null ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-[var(--badge)] px-3 py-1 text-xs font-medium text-[var(--accent-dark)]">
            {viewerLoan.status === 'approved' ? 'Active loan' : 'Request pending'}
          </span>
          <span className="text-sm text-[var(--muted)]">
            {viewerLoan.startDate} to {viewerLoan.endDate}
          </span>
          <button
            type="button"
            onClick={onOpenRequests}
            className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            View in My Requests
          </button>
        </div>
      ) : requestOpen ? (
        <BorrowRequestPanel
          toolName={tool.name}
          startDate={startDate}
          endDate={endDate}
          pending={pending}
          error={error}
          onStartDateChange={onStartDateChange}
          onEndDateChange={onEndDateChange}
          onCancel={onCancelRequest}
          onSubmit={onSubmitRequest}
        />
      ) : (
        <div className="mt-4">
          <button
            type="button"
            onClick={onOpenRequest}
            className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dark)]"
          >
            Request to borrow
          </button>
        </div>
      )}
    </li>
  );
}
