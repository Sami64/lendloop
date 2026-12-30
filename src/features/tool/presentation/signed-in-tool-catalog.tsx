'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Id } from '@convex/_generated/dataModel';
import {
  borrowRequestSuccessMessage,
  describeBorrowRequestIssue,
  selectViewerLoanForTool,
  utcToday,
  useMyLoanRequests,
} from '@/features/loan';
import { useSignedInToolCatalog } from '../application/use-signed-in-tool-catalog';
import { SignedInToolCard } from './signed-in-tool-card';

type OptimisticLoan = {
  readonly toolId: string;
  readonly status: 'pending';
  readonly startDate: string;
  readonly endDate: string;
};

export function SignedInToolCatalog({
  onError,
  onNotice,
  onOpenRequests,
  onOpenListings,
}: {
  onError: (message: string | null) => void;
  onNotice: (notice: {
    readonly message: string;
    readonly actionLabel?: string;
    readonly onAction?: () => void;
  }) => void;
  onOpenRequests: () => void;
  onOpenListings: () => void;
}) {
  const catalog = useSignedInToolCatalog();
  const myLoans = useMyLoanRequests();
  const [openToolId, setOpenToolId] = useState<Id<'tools'> | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { startDate: string; endDate: string }>>({});
  const [pendingToolId, setPendingToolId] = useState<Id<'tools'> | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [optimisticLoans, setOptimisticLoans] = useState<ReadonlyArray<OptimisticLoan>>([]);

  async function onSubmit(event: FormEvent, toolId: Id<'tools'>, toolName: string) {
    event.preventDefault();
    const draft = drafts[toolId] ?? { startDate: '', endDate: '' };
    const issue = describeBorrowRequestIssue(draft, utcToday());
    if (issue !== null) {
      setFormError(issue);
      return;
    }

    setPendingToolId(toolId);
    setFormError(null);
    onError(null);
    try {
      await catalog.submitBorrowRequest(toolId, draft.startDate, draft.endDate);
      setOptimisticLoans((current) => [
        ...current.filter((loan) => loan.toolId !== toolId),
        { toolId, status: 'pending', startDate: draft.startDate, endDate: draft.endDate },
      ]);
      setOpenToolId(null);
      onNotice({
        message: borrowRequestSuccessMessage(toolName, draft.startDate, draft.endDate),
        actionLabel: 'View in My Requests',
        onAction: onOpenRequests,
      });
    } catch (caught: unknown) {
      const message = caught instanceof Error ? caught.message : 'Could not request this tool';
      setFormError(message);
      onError(message);
    } finally {
      setPendingToolId(null);
    }
  }

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm">
          Category
          <select
            value={catalog.category}
            onChange={(event) => catalog.setCategory(event.target.value)}
            className="mt-1 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2"
          >
            <option value="">All categories</option>
            {(catalog.categories ?? []).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={catalog.availableOnly}
            onChange={(event) => catalog.setAvailableOnly(event.target.checked)}
          />
          Available only
        </label>
      </div>

      {catalog.categories === undefined || catalog.tools === undefined || myLoans === undefined ? (
        <p className="text-sm text-[var(--muted)]">Loading tools</p>
      ) : catalog.tools.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
          No tools match this filter.
        </p>
      ) : (
        <ul className="grid grid-flow-dense gap-4 lg:grid-cols-2">
          {catalog.tools.map((tool) => {
            const persisted = selectViewerLoanForTool(
              myLoans.map((loan) => ({
                toolId: loan.toolId,
                status: loan.status,
                startDate: loan.startDate,
                endDate: loan.endDate,
              })),
              tool._id,
            );
            const optimistic = optimisticLoans.find((loan) => loan.toolId === tool._id) ?? null;
            const viewerLoan = persisted ?? optimistic;
            const draft = drafts[tool._id] ?? { startDate: '', endDate: '' };

            return (
              <SignedInToolCard
                key={tool._id}
                tool={tool}
                viewerLoan={viewerLoan}
                requestOpen={openToolId === tool._id}
                startDate={draft.startDate}
                endDate={draft.endDate}
                pending={pendingToolId === tool._id}
                error={openToolId === tool._id ? formError : null}
                onOpenRequest={() => {
                  setOpenToolId(tool._id);
                  setFormError(null);
                }}
                onStartDateChange={(value) =>
                  setDrafts((current) => ({
                    ...current,
                    [tool._id]: { startDate: value, endDate: current[tool._id]?.endDate ?? '' },
                  }))
                }
                onEndDateChange={(value) =>
                  setDrafts((current) => ({
                    ...current,
                    [tool._id]: { startDate: current[tool._id]?.startDate ?? '', endDate: value },
                  }))
                }
                onCancelRequest={() => {
                  setOpenToolId(null);
                  setFormError(null);
                }}
                onSubmitRequest={(event) => void onSubmit(event, tool._id, tool.name)}
                onOpenListings={onOpenListings}
                onOpenRequests={onOpenRequests}
              />
            );
          })}
        </ul>
      )}
    </section>
  );
}
