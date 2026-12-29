import type { AutomationEvent } from '../domain/automation-event';

export function LoanAutomationActivity({ events }: { events: ReadonlyArray<AutomationEvent> }) {
  return (
    <div className="mt-4">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
        Automation activity
      </p>
      {events.length === 0 ? (
        <p className="mt-1 text-sm text-[var(--muted)]">No automation events yet.</p>
      ) : (
        <ul className="mt-2 space-y-1 text-sm">
          {events.map((event) => (
            <li key={event._id}>
              {new Date(event.createdAt).toISOString()} · {event.kind} · {event.status} ·{' '}
              {event.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
