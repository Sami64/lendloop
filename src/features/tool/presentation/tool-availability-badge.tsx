export function ToolAvailabilityBadge({ available }: { available: boolean }) {
  return (
    <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-xs">
      {available ? 'Available' : 'On loan'}
    </span>
  );
}
