'use client';

import type { FormEvent } from 'react';

export function BorrowRequestPanel({
  toolName,
  startDate,
  endDate,
  pending,
  error,
  onStartDateChange,
  onEndDateChange,
  onCancel,
  onSubmit,
}: {
  toolName: string;
  startDate: string;
  endDate: string;
  pending: boolean;
  error: string | null;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="mt-4 rounded-2xl border border-[var(--line)] bg-white/70 p-4"
    >
      <p className="text-sm font-medium">Request {toolName}</p>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Choose the first and last day you need the tool. The lender still has to approve the
        request.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          Start date
          <input
            type="date"
            required
            disabled={pending}
            className="mt-1 block rounded-lg border border-[var(--line)] bg-white px-3 py-2"
            value={startDate}
            onChange={(event) => onStartDateChange(event.target.value)}
          />
        </label>
        <label className="text-sm">
          End date
          <input
            type="date"
            required
            disabled={pending}
            className="mt-1 block rounded-lg border border-[var(--line)] bg-white px-3 py-2"
            value={endDate}
            onChange={(event) => onEndDateChange(event.target.value)}
          />
        </label>
      </div>
      {error !== null ? (
        <p role="alert" className="mt-3 text-sm text-[var(--warn)]">
          {error}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dark)] disabled:opacity-70"
        >
          {pending ? (
            <span className="inline-flex items-center gap-2">
              <span className="ll-spinner" aria-hidden="true" />
              Sending request...
            </span>
          ) : (
            'Send borrow request'
          )}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onCancel}
          className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
