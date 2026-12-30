import type { AutomationEvent } from '../domain/automation-event';

export function LoanAutomationActivity({ events }: { events: ReadonlyArray<AutomationEvent> }) {
  return (
    <div className="mt-4 border-t border-[var(--line)] pt-4">
      <p className="text-sm font-medium text-[var(--ink)]">Recent automation activity</p>
      {events.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--muted)]">No automation events yet.</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {events.map((event) => (
            <li key={event._id} className="grid gap-1 border-l border-[var(--line)] pl-3">
              <p className="text-sm text-[var(--ink)]">{event.message}</p>
              <p className="text-xs text-[var(--muted)]">
                {formatAutomationTime(event.createdAt)} · {labelKind(event.kind)} · {event.status}
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function formatAutomationTime(createdAt: number): string {
  return new Date(createdAt).toISOString().replace('T', ' ').slice(0, 16);
}

function labelKind(kind: AutomationEvent['kind']): string {
  if (kind === 'overdue_reminder') {
    return 'Overdue reminder';
  }
  if (kind === 'notification') {
    return 'Notification';
  }
  return 'Error';
}
