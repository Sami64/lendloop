'use client';

import type { FormEvent } from 'react';
import { TOOL_CONDITIONS } from '../domain/tool-condition';
import type { ToolListingRequest } from '../domain/tool-listing-request';

export function ToolListingForm({
  editing,
  form,
  pending,
  error,
  onChange,
  onSubmit,
  onCancel,
}: {
  editing: boolean;
  form: ToolListingRequest;
  pending: boolean;
  error: string | null;
  onChange: (form: ToolListingRequest) => void;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-[1.6rem] border border-[var(--line)] bg-[var(--card)] p-5"
    >
      <h2 className="font-display text-xl font-semibold tracking-tight">
        {editing ? 'Edit listing' : 'List a tool'}
      </h2>
      <div className="mt-4 flex flex-col gap-3">
        <input
          required
          disabled={pending}
          placeholder="Name"
          value={form.name}
          onChange={(event) => onChange({ ...form, name: event.target.value })}
          className="rounded-lg border border-[var(--line)] bg-white px-3 py-2"
        />
        <input
          required
          disabled={pending}
          placeholder="Category"
          value={form.category}
          onChange={(event) => onChange({ ...form, category: event.target.value })}
          className="rounded-lg border border-[var(--line)] bg-white px-3 py-2"
        />
        <select
          disabled={pending}
          value={form.condition}
          onChange={(event) => {
            const condition = TOOL_CONDITIONS.find((item) => item === event.target.value);
            if (condition === undefined) {
              return;
            }
            onChange({ ...form, condition });
          }}
          className="rounded-lg border border-[var(--line)] bg-white px-3 py-2"
        >
          {TOOL_CONDITIONS.map((condition) => (
            <option key={condition} value={condition}>
              {condition}
            </option>
          ))}
        </select>
        <textarea
          disabled={pending}
          placeholder="Short description"
          value={form.description}
          onChange={(event) => onChange({ ...form, description: event.target.value })}
          className="min-h-24 rounded-lg border border-[var(--line)] bg-white px-3 py-2"
        />
        {error !== null ? (
          <p role="alert" className="text-sm text-[var(--warn)]">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <button
            disabled={pending}
            className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dark)] disabled:opacity-70"
          >
            {pending ? (
              <span className="inline-flex items-center gap-2">
                <span className="ll-spinner" aria-hidden="true" />
                {editing ? 'Saving listing...' : 'Creating listing...'}
              </span>
            ) : editing ? (
              'Save changes'
            ) : (
              'Create listing'
            )}
          </button>
          {editing ? (
            <button
              type="button"
              disabled={pending}
              onClick={onCancel}
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </div>
    </form>
  );
}
