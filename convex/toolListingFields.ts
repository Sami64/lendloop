export const TOOL_CONDITIONS = ['excellent', 'good', 'fair'] as const;

export type ToolCondition = (typeof TOOL_CONDITIONS)[number];

export function isToolCondition(value: string): value is ToolCondition {
  return TOOL_CONDITIONS.some((condition) => condition === value);
}

export function assertToolFields(
  name: string,
  category: string,
  condition: string,
  description: string,
): void {
  if (!name.trim() || name.trim().length > 80) {
    throw new Error('Tool name must be between 1 and 80 characters');
  }
  if (!category.trim() || category.trim().length > 40) {
    throw new Error('Category must be between 1 and 40 characters');
  }
  if (!isToolCondition(condition)) {
    throw new Error('Condition must be excellent, good, or fair');
  }
  if (description.trim().length > 280) {
    throw new Error('Description must be 280 characters or fewer');
  }
}
