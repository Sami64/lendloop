/**
 * Date-range helpers for LendLoop borrow requests.
 * Dates are stored as UTC calendar days in `YYYY-MM-DD` form.
 */

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns true when `value` is a real calendar date in `YYYY-MM-DD` form.
 *
 * @param value - Candidate date string
 */
export function isIsoDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const [yearText, monthText, dayText] = value.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const utc = new Date(Date.UTC(year, month - 1, day));

  return (
    utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day
  );
}

/**
 * Returns today's UTC calendar date as `YYYY-MM-DD`.
 *
 * @param nowMs - Current time in milliseconds
 */
export function utcToday(nowMs: number = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export type DateRangeValidation =
  { ok: true } | { ok: false; reason: 'invalid_format' | 'end_before_start' | 'start_in_past' };

/**
 * Validates a borrow window: both ends must be real ISO dates, start must be on or before end,
 * and start must not be before `today`.
 *
 * @param startDate - Inclusive start date
 * @param endDate - Inclusive end date
 * @param today - UTC calendar date used as the lower bound
 */
export function validateDateRange(
  startDate: string,
  endDate: string,
  today: string,
): DateRangeValidation {
  if (!isIsoDate(startDate) || !isIsoDate(endDate) || !isIsoDate(today)) {
    return { ok: false, reason: 'invalid_format' };
  }

  if (endDate < startDate) {
    return { ok: false, reason: 'end_before_start' };
  }

  if (startDate < today) {
    return { ok: false, reason: 'start_in_past' };
  }

  return { ok: true };
}

/**
 * Inclusive overlap test for two closed date ranges.
 *
 * @returns True when the ranges share at least one calendar day
 */
export function rangesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  return startA <= endB && startB <= endA;
}

/**
 * A loan is overdue when it is still approved/active and its end date is before today.
 *
 * @param status - Loan status
 * @param endDate - Inclusive end date
 * @param today - UTC calendar date
 */
export function isLoanOverdue(status: string, endDate: string, today: string): boolean {
  return status === 'approved' && endDate < today;
}

/**
 * A tool is currently available when no approved loan covers `today`.
 */
export function isToolAvailableOnDate(
  approvedLoans: Array<{ startDate: string; endDate: string }>,
  today: string,
): boolean {
  return !approvedLoans.some((loan) => rangesOverlap(loan.startDate, loan.endDate, today, today));
}
