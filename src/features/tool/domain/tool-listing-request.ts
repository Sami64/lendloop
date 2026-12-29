import { z } from 'zod';
import { TOOL_CONDITIONS } from './tool-condition';

export const toolListingRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    category: z.string().trim().min(1).max(40),
    condition: z.enum(TOOL_CONDITIONS),
    description: z.string().trim().max(280),
  })
  .readonly();

export type ToolListingRequest = z.infer<typeof toolListingRequestSchema>;

export function parseToolListingRequest(input: unknown): ToolListingRequest {
  return toolListingRequestSchema.parse(input);
}
