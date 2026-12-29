import { describe, expect, it } from 'vitest';
import { parseBorrowRequest } from '../src/features/loan/domain/borrow-request';

describe('borrow request validation', () => {
  it('accepts ISO calendar dates from the form', () => {
    expect(parseBorrowRequest({ startDate: '2026-12-29', endDate: '2026-12-31' })).toEqual({
      startDate: '2026-12-29',
      endDate: '2026-12-31',
    });
  });

  it('rejects missing or malformed dates before the mutation is called', () => {
    expect(() => parseBorrowRequest({ startDate: '', endDate: '2026-12-31' })).toThrow();
    expect(() => parseBorrowRequest({ startDate: '29-12-2026', endDate: '2026-12-31' })).toThrow();
  });
});
