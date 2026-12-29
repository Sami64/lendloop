'use client';

import { useState } from 'react';
import type { Id } from '@convex/_generated/dataModel';
import { useSignedInToolCatalog } from '../application/use-signed-in-tool-catalog';
import { ToolAvailabilityBadge } from './tool-availability-badge';
import { TrustedLenderBadge } from './trusted-lender-badge';

export function SignedInToolCatalog({ onError }: { onError: (message: string | null) => void }) {
  const catalog = useSignedInToolCatalog();
  const [drafts, setDrafts] = useState<Record<string, { startDate: string; endDate: string }>>({});

  async function onBorrow(toolId: Id<'tools'>) {
    const draft = drafts[toolId];
    if (draft === undefined || draft.startDate === '' || draft.endDate === '') {
      onError('Choose a start and end date');
      return;
    }
    try {
      await catalog.submitBorrowRequest(toolId, draft.startDate, draft.endDate);
      onError(null);
    } catch (caught: unknown) {
      onError(caught instanceof Error ? caught.message : 'Could not request this tool');
    }
  }

  return (
    <section className="flex flex-col gap-4">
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

      {catalog.categories === undefined || catalog.tools === undefined ? (
        <p className="text-sm text-[var(--muted)]">Loading tools…</p>
      ) : catalog.tools.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
          No tools match this filter.
        </p>
      ) : (
        <ul className="grid gap-4">
          {catalog.tools.map((tool) => (
            <li
              key={tool._id}
              className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-medium">{tool.name}</h2>
                {tool.ownerIsTrustedLender ? <TrustedLenderBadge /> : null}
                <ToolAvailabilityBadge available={tool.available} />
              </div>
              <p className="text-sm text-[var(--muted)]">
                {tool.category} · {tool.condition} · listed by {tool.ownerDisplayName}
              </p>
              <p className="mt-2 text-sm">{tool.description || 'No description provided.'}</p>
              {tool.isOwner ? (
                <p className="mt-3 text-sm text-[var(--muted)]">This is your listing.</p>
              ) : (
                <div className="mt-4 flex flex-wrap items-end gap-2">
                  <label className="text-sm">
                    Start
                    <input
                      type="date"
                      className="mt-1 block rounded-lg border border-[var(--line)] bg-white px-2 py-1"
                      value={drafts[tool._id]?.startDate ?? ''}
                      onChange={(event) =>
                        setDrafts((current) => ({
                          ...current,
                          [tool._id]: {
                            startDate: event.target.value,
                            endDate: current[tool._id]?.endDate ?? '',
                          },
                        }))
                      }
                    />
                  </label>
                  <label className="text-sm">
                    End
                    <input
                      type="date"
                      className="mt-1 block rounded-lg border border-[var(--line)] bg-white px-2 py-1"
                      value={drafts[tool._id]?.endDate ?? ''}
                      onChange={(event) =>
                        setDrafts((current) => ({
                          ...current,
                          [tool._id]: {
                            startDate: current[tool._id]?.startDate ?? '',
                            endDate: event.target.value,
                          },
                        }))
                      }
                    />
                  </label>
                  <button
                    onClick={() => void onBorrow(tool._id)}
                    className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-white"
                  >
                    Request to borrow
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
