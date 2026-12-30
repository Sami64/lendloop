'use client';

export type WorkspaceNotice = {
  readonly message: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
};

export function WorkspaceToast({
  notice,
  onDismiss,
}: {
  notice: WorkspaceNotice;
  onDismiss: () => void;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex w-[min(28rem,calc(100%-2rem))] flex-col gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 shadow-[0_18px_50px_rgba(26,33,28,0.16)]"
    >
      <p className="text-sm text-[var(--ink)]">{notice.message}</p>
      <div className="flex flex-wrap gap-2">
        {notice.actionLabel !== undefined && notice.onAction !== undefined ? (
          <button
            type="button"
            onClick={notice.onAction}
            className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--accent-dark)]"
          >
            {notice.actionLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-full border border-[var(--line)] px-3 py-1.5 text-sm"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
