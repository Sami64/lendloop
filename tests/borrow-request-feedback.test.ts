import { describe, expect, it } from 'vitest';
import {
  borrowRequestSuccessMessage,
  describeBorrowRequestIssue,
} from '../src/features/loan/domain/borrow-request-feedback';

describe('borrow request feedback copy', () => {
  it('names the tool and inclusive dates in the success message', () => {
    expect(borrowRequestSuccessMessage('Cordless drill', '2026-12-30', '2027-01-02')).toBe(
      'Borrow request sent for Cordless drill (2026-12-30 to 2027-01-02)',
    );
  });

  it('explains missing dates, inverted ranges, and past start dates', () => {
    expect(describeBorrowRequestIssue({ startDate: '', endDate: '2026-12-31' }, '2026-12-30')).toBe(
      'Choose a start and end date',
    );
    expect(
      describeBorrowRequestIssue({ startDate: '2026-12-31', endDate: '2026-12-30' }, '2026-12-30'),
    ).toBe('The end date must be on or after the start date');
    expect(
      describeBorrowRequestIssue({ startDate: '2026-12-28', endDate: '2026-12-31' }, '2026-12-30'),
    ).toBe('The start date cannot be in the past');
  });

  it('returns null when the date range is valid', () => {
    expect(
      describeBorrowRequestIssue({ startDate: '2026-12-30', endDate: '2026-12-31' }, '2026-12-30'),
    ).toBeNull();
  });
});
