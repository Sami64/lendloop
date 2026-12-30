'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useOwnedToolListings } from '../application/use-owned-tool-listings';
import { ToolAvailabilityBadge } from './tool-availability-badge';
import { ToolListingForm } from './tool-listing-form';
import { TrustedLenderBadge } from './trusted-lender-badge';

export function OwnedToolListings({
  onError,
  onNotice,
}: {
  onError: (message: string | null) => void;
  onNotice: (notice: { readonly message: string }) => void;
}) {
  const listings = useOwnedToolListings();
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const wasEditing = listings.editingId !== null;
    setSaving(true);
    setFormError(null);
    onError(null);
    try {
      await listings.saveListing(listings.form);
      onNotice({
        message: wasEditing ? 'Listing updated' : 'Listing created',
      });
    } catch (caught: unknown) {
      const message = caught instanceof Error ? caught.message : 'Could not save listing';
      setFormError(message);
      onError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_1fr]">
      <ToolListingForm
        editing={listings.editingId !== null}
        form={listings.form}
        pending={saving}
        error={formError}
        onChange={listings.setForm}
        onSubmit={(event) => void onSubmit(event)}
        onCancel={() => {
          listings.cancelEditing();
          setFormError(null);
        }}
      />

      <div className="flex flex-col gap-3">
        {listings.tools === undefined ? (
          <p className="text-sm text-[var(--muted)]">Loading your listings</p>
        ) : listings.tools.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]">
            You have not listed a tool yet.
          </p>
        ) : (
          listings.tools.map((tool) => (
            <article
              key={tool._id}
              className="rounded-[1.6rem] border border-[var(--line)] bg-[var(--card)] p-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-semibold tracking-tight">{tool.name}</h3>
                {tool.ownerIsTrustedLender ? <TrustedLenderBadge /> : null}
                <ToolAvailabilityBadge available={tool.available} />
              </div>
              <p className="text-sm text-[var(--muted)]">
                {tool.category} · {tool.condition}
              </p>
              <p className="mt-2 text-sm">{tool.description}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-sm"
                  onClick={() => {
                    try {
                      listings.startEditing(tool);
                      setFormError(null);
                      onError(null);
                    } catch (caught: unknown) {
                      const message =
                        caught instanceof Error ? caught.message : 'Could not edit listing';
                      setFormError(message);
                      onError(message);
                    }
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={deletingId === tool._id}
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-sm text-[var(--warn)] disabled:opacity-70"
                  onClick={() => {
                    setDeletingId(tool._id);
                    onError(null);
                    void listings
                      .deleteListing(tool._id)
                      .then(() => {
                        onNotice({ message: `${tool.name} was removed from your listings` });
                      })
                      .catch((caught: unknown) => {
                        const message =
                          caught instanceof Error ? caught.message : 'Could not delete listing';
                        onError(message);
                      })
                      .finally(() => {
                        setDeletingId(null);
                      });
                  }}
                >
                  {deletingId === tool._id ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="ll-spinner" aria-hidden="true" />
                      Deleting...
                    </span>
                  ) : (
                    'Delete'
                  )}
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
