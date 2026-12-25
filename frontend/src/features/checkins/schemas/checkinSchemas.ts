import { z } from 'zod';

export const manualCheckInSchema = z.object({
  ticket_code: z
    .string()
    .trim()
    .min(1, 'Ticket code is required.')
    .uuid('Enter a valid ticket UUID (e.g. 550e8400-e29b-41d4-a716-446655440000).'),
});

export type ManualCheckInFormValues = z.infer<typeof manualCheckInSchema>;
