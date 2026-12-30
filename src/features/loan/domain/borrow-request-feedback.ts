const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) {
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
 * Success copy shown after a borrow request is accepted by the server.
 *
 * @param toolName - Display name of the requested tool
 * @param startDate - Inclusive start date
 * @param endDate - Inclusive end date
 */
export function borrowRequestSuccessMessage(
  toolName: string,
  startDate: string,
  endDate: string,
): string {
  return `Borrow request sent for ${toolName} (${startDate} to ${endDate})`;
}

/**
 * Client-side date hints shown before the borrow mutation runs.
 * Returns null when the range is complete and valid for `today`.
 *
 * @param input - Raw start and end date strings from the form
 * @param today - UTC calendar date used as the lower bound
 */
export function describeBorrowRequestIssue(
  input: { readonly startDate: string; readonly endDate: string },
  today: string,
): string | null {
  if (input.startDate === '' || input.endDate === '') {
    return 'Choose a start and end date';
  }
  if (!isIsoDate(input.startDate) || !isIsoDate(input.endDate) || !isIsoDate(today)) {
    return 'Enter dates as YYYY-MM-DD';
  }
  if (input.endDate < input.startDate) {
    return 'The end date must be on or after the start date';
  }
  if (input.startDate < today) {
    return 'The start date cannot be in the past';
  }
  return null;
}
