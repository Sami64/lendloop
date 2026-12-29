'use client';

import type { FormEvent } from 'react';
import { TOOL_CONDITIONS } from '../domain/tool-condition';
import type { ToolListingRequest } from '../domain/tool-listing-request';

export function ToolListingForm({
  editing,
  form,
  onChange,
  onSubmit,
}: {
  editing: boolean;
  form: ToolListingRequest;
  onChange: (form: ToolListingRequest) => void;
  onSubmit: (event: FormEvent) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4"
    >
      <h2 className="font-medium">{editing ? 'Edit listing' : 'List a tool'}</h2>
      <div className="mt-3 flex flex-col gap-3">
        <input
          required
          placeholder="Name"
          value={form.name}
          onChange={(event) => onChange({ ...form, name: event.target.value })}
          className="rounded-lg border border-[var(--line)] px-3 py-2"
        />
        <input
          required
          placeholder="Category"
          value={form.category}
          onChange={(event) => onChange({ ...form, category: event.target.value })}
          className="rounded-lg border border-[var(--line)] px-3 py-2"
        />
        <select
          value={form.condition}
          onChange={(event) => {
            const condition = TOOL_CONDITIONS.find((item) => item === event.target.value);
            if (condition === undefined) {
              return;
            }
            onChange({ ...form, condition });
          }}
          className="rounded-lg border border-[var(--line)] px-3 py-2"
        >
          {TOOL_CONDITIONS.map((condition) => (
            <option key={condition} value={condition}>
              {condition}
            </option>
          ))}
        </select>
        <textarea
          placeholder="Short description"
          value={form.description}
          onChange={(event) => onChange({ ...form, description: event.target.value })}
          className="min-h-24 rounded-lg border border-[var(--line)] px-3 py-2"
        />
        <button className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-white">
          {editing ? 'Save changes' : 'Create listing'}
        </button>
      </div>
    </form>
  );
}
