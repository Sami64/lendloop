export const WORKSPACE_TABS = ['all', 'listings', 'requests', 'incoming', 'admin'] as const;

export type WorkspaceTab = (typeof WORKSPACE_TABS)[number];

/**
 * Maps a dashboard query value onto a known workspace tab.
 * Unknown or missing values open the signed-in tool board.
 *
 * @param value - Raw `tab` search parameter
 */
export function parseWorkspaceTab(value: string | undefined): WorkspaceTab {
  const match = WORKSPACE_TABS.find((tab) => tab === value);
  return match ?? 'all';
}
