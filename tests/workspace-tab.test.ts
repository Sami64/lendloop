import { describe, expect, it } from 'vitest';
import { parseWorkspaceTab } from '../src/features/authentication/domain/workspace-tab';

describe('workspace tab parsing', () => {
  it('accepts known dashboard tabs and falls back to the tool board', () => {
    expect(parseWorkspaceTab('requests')).toBe('requests');
    expect(parseWorkspaceTab('listings')).toBe('listings');
    expect(parseWorkspaceTab('incoming')).toBe('incoming');
    expect(parseWorkspaceTab('admin')).toBe('admin');
    expect(parseWorkspaceTab('all')).toBe('all');
    expect(parseWorkspaceTab('unknown')).toBe('all');
    expect(parseWorkspaceTab(undefined)).toBe('all');
  });
});
