export const TOOL_CONDITIONS = ['excellent', 'good', 'fair'] as const;

export type ToolCondition = (typeof TOOL_CONDITIONS)[number];

export function isToolCondition(value: string): value is ToolCondition {
  return TOOL_CONDITIONS.some((condition) => condition === value);
}
