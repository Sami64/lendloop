/**
 * Idempotency keys for LendLoop automation write-backs.
 * Retries and same-day re-runs must reuse the same key so Convex stores one event.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Builds the overdue-reminder key: `overdue:<loanId>:<YYYY-MM-DD>`.
 *
 * @param loanId - Convex loan id
 * @param utcDate - Reminder calendar day in UTC
 */
export function overdueReminderKey(loanId: string, utcDate: string): string {
  if (!loanId.trim()) {
    throw new Error('loanId is required for an overdue reminder key');
  }
  if (!ISO_DATE.test(utcDate)) {
    throw new Error('utcDate must be YYYY-MM-DD');
  }
  return `overdue:${loanId}:${utcDate}`;
}

/**
 * Builds the notification event key for a loan status transition.
 *
 * @param loanId - Convex loan id
 * @param status - Loan status that triggered the notification
 * @param revision - Monotonic loan revision so later transitions stay unique
 */
export function notificationEventKey(loanId: string, status: string, revision: number): string {
  if (!loanId.trim()) {
    throw new Error('loanId is required for a notification event key');
  }
  if (!status.trim()) {
    throw new Error('status is required for a notification event key');
  }
  if (!Number.isInteger(revision) || revision < 1) {
    throw new Error('revision must be a positive integer');
  }
  return `notify:${loanId}:${status}:${revision}`;
}

/**
 * Returns true when an incoming write-back should be ignored because the key already exists.
 *
 * @param existingKeys - Keys already stored in Convex
 * @param incomingKey - Key from the n8n callback
 */
export function isDuplicateIdempotencyKey(
  existingKeys: Iterable<string>,
  incomingKey: string,
): boolean {
  for (const key of existingKeys) {
    if (key === incomingKey) {
      return true;
    }
  }
  return false;
}
