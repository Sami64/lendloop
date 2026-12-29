import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const borrowRequestSchema = z
  .object({
    startDate: isoDate,
    endDate: isoDate,
  })
  .readonly();

export type BorrowRequest = z.infer<typeof borrowRequestSchema>;

export function parseBorrowRequest(input: unknown): BorrowRequest {
  return borrowRequestSchema.parse(input);
}
