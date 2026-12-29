import { describe, expect, it } from 'vitest';
import { parseToolListingRequest } from '../src/features/tool/domain/tool-listing-request';

describe('tool listing request validation', () => {
  it('accepts a complete listing and trims text fields', () => {
    expect(
      parseToolListingRequest({
        name: '  Drill  ',
        category: ' Power ',
        condition: 'good',
        description: '  Cordless  ',
      }),
    ).toEqual({
      name: 'Drill',
      category: 'Power',
      condition: 'good',
      description: 'Cordless',
    });
  });

  it('rejects an unknown condition instead of substituting a default', () => {
    expect(() =>
      parseToolListingRequest({
        name: 'Drill',
        category: 'Power',
        condition: 'broken',
        description: '',
      }),
    ).toThrow();
  });
});
