import { describe, expect, it } from 'vitest';
import { selectViewerLoanForTool } from '../src/features/loan/domain/viewer-loan-state';

const pending = {
  toolId: 'tool-a',
  status: 'pending' as const,
  startDate: '2026-12-30',
  endDate: '2027-01-02',
};

const approved = {
  toolId: 'tool-a',
  status: 'approved' as const,
  startDate: '2026-12-28',
  endDate: '2026-12-31',
};

const declined = {
  toolId: 'tool-a',
  status: 'declined' as const,
  startDate: '2026-12-20',
  endDate: '2026-12-22',
};

describe('viewer loan state for a catalog tool', () => {
  it('returns null when the viewer has no open request on that tool', () => {
    expect(selectViewerLoanForTool([declined], 'tool-a')).toBeNull();
    expect(selectViewerLoanForTool([pending], 'tool-b')).toBeNull();
  });

  it('prefers an approved loan over a pending request on the same tool', () => {
    expect(selectViewerLoanForTool([pending, approved], 'tool-a')).toEqual(approved);
  });

  it('returns the pending request when that is the only open loan', () => {
    expect(selectViewerLoanForTool([declined, pending], 'tool-a')).toEqual(pending);
  });
});
