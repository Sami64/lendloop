'use client';

import type { FormEvent } from 'react';
import { useOwnedToolListings } from '../application/use-owned-tool-listings';
import { ToolAvailabilityBadge } from './tool-availability-badge';
import { ToolListingForm } from './tool-listing-form';
import { TrustedLenderBadge } from './trusted-lender-badge';

export function OwnedToolListings({ onError }: { onError: (message: string | null) => void }) {
  const listings = useOwnedToolListings();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      await listings.saveListing(listings.form);
      onError(null);
    } catch (caught: unknown) {
      onError(caught instanceof Error ? caught.message : 'Could not save listing');
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_1fr]">
      <ToolListingForm
        editing={listings.editingId !== null}
        form={listings.form}
        onChange={listings.setForm}
        onSubmit={(event) => void onSubmit(event)}
      />

      <div className="flex flex-col gap-3">
        {listings.tools === undefined ? (
          <p className="text-sm text-[var(--muted)]">Loading your listings…</p>
        ) : listings.tools.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
            You have not listed a tool yet.
          </p>
        ) : (
          listings.tools.map((tool) => (
            <article
              key={tool._id}
              className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-medium">{tool.name}</h3>
                {tool.ownerIsTrustedLender ? <TrustedLenderBadge /> : null}
                <ToolAvailabilityBadge available={tool.available} />
              </div>
              <p className="text-sm text-[var(--muted)]">
                {tool.category} · {tool.condition}
              </p>
              <p className="mt-2 text-sm">{tool.description}</p>
              <div className="mt-3 flex gap-2">
                <button
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-sm"
                  onClick={() => {
                    try {
                      listings.startEditing(tool);
                      onError(null);
                    } catch (caught: unknown) {
                      onError(caught instanceof Error ? caught.message : 'Could not edit listing');
                    }
                  }}
                >
                  Edit
                </button>
                <button
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-sm text-[var(--warn)]"
                  onClick={() =>
                    void listings
                      .deleteListing(tool._id)
                      .catch((caught: unknown) =>
                        onError(
                          caught instanceof Error ? caught.message : 'Could not delete listing',
                        ),
                      )
                  }
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
