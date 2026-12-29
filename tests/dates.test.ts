import { describe, expect, it } from 'vitest';
import {
  isIsoDate,
  isLoanOverdue,
  isToolAvailableOnDate,
  rangesOverlap,
  validateDateRange,
} from '../convex/loanCalendar';

describe('date-range validation', () => {
  it('accepts real ISO calendar dates and rejects impossible ones', () => {
    expect(isIsoDate('2026-12-29')).toBe(true);
    expect(isIsoDate('2026-02-29')).toBe(false);
    expect(isIsoDate('12-29-2026')).toBe(false);
  });

  it('rejects inverted ranges and start dates in the past', () => {
    expect(validateDateRange('2026-12-30', '2026-12-29', '2026-12-29')).toEqual({
      ok: false,
      reason: 'end_before_start',
    });
    expect(validateDateRange('2026-12-28', '2026-12-30', '2026-12-29')).toEqual({
      ok: false,
      reason: 'start_in_past',
    });
    expect(validateDateRange('2026-12-29', '2026-12-31', '2026-12-29')).toEqual({ ok: true });
  });

  it('detects inclusive overlaps and adjacent non-overlaps', () => {
    expect(rangesOverlap('2026-12-01', '2026-12-05', '2026-12-05', '2026-12-08')).toBe(true);
    expect(rangesOverlap('2026-12-01', '2026-12-05', '2026-12-06', '2026-12-08')).toBe(false);
  });

  it('marks approved loans overdue only after the end date', () => {
    expect(isLoanOverdue('approved', '2026-12-28', '2026-12-29')).toBe(true);
    expect(isLoanOverdue('approved', '2026-12-29', '2026-12-29')).toBe(false);
    expect(isLoanOverdue('returned', '2026-12-01', '2026-12-29')).toBe(false);
  });

  it('treats a tool as unavailable when an approved loan covers today', () => {
    expect(
      isToolAvailableOnDate([{ startDate: '2026-12-28', endDate: '2026-12-30' }], '2026-12-29'),
    ).toBe(false);
    expect(
      isToolAvailableOnDate([{ startDate: '2026-12-30', endDate: '2026-12-31' }], '2026-12-29'),
    ).toBe(true);
  });
});
