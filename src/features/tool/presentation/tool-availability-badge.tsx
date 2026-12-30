export function ToolAvailabilityBadge({ available }: { available: boolean }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs ${
        available
          ? 'bg-[var(--badge)] text-[var(--accent-dark)]'
          : 'border border-[var(--line)] text-[var(--muted)]'
      }`}
    >
      {available ? 'Available' : 'On loan'}
    </span>
  );
}
