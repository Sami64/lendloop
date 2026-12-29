import { z } from 'zod';

export const automationEventRequestSchema = z
  .object({
    loanId: z.string().min(1).optional(),
    kind: z.enum(['notification', 'overdue_reminder', 'error']),
    status: z.enum(['sent', 'failed', 'skipped', 'logged']),
    message: z.string().trim().min(1).max(240),
    idempotencyKey: z.string().trim().min(1).max(200),
  })
  .readonly();

export const automationErrorRequestSchema = z
  .object({
    loanId: z.string().min(1).optional(),
    message: z.string().trim().min(1).max(240),
    idempotencyKey: z.string().trim().min(1).max(200),
  })
  .readonly();

export type AutomationEventRequest = z.infer<typeof automationEventRequestSchema>;
export type AutomationErrorRequest = z.infer<typeof automationErrorRequestSchema>;
