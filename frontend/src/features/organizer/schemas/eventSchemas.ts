import { z } from 'zod';

export const eventFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title is required.')
      .max(160, 'Title must be 160 characters or fewer.'),
    slug: z
      .string()
      .trim()
      .min(1, 'Slug is required.')
      .max(180, 'Slug must be 180 characters or fewer.')
      .regex(
        /^[-\w]+$/,
        'Slug may contain only letters, numbers, underscores, and hyphens.',
      ),
    description: z.string().trim().min(1, 'Description is required.'),
    venue_name: z
      .string()
      .trim()
      .min(1, 'Venue name is required.')
      .max(200, 'Venue name must be 200 characters or fewer.'),
    venue_address: z
      .string()
      .trim()
      .min(1, 'Venue address is required.')
      .max(255, 'Venue address must be 255 characters or fewer.'),
    starts_at: z.string().min(1, 'Start date and time is required.'),
    ends_at: z.string().min(1, 'End date and time is required.'),
    ticket_price: z
      .string()
      .trim()
      .min(1, 'Ticket price is required.')
      .refine((val) => {
        const num = Number(val);
        return !Number.isNaN(num) && Number.isFinite(num) && num >= 0;
      }, 'Ticket price cannot be negative.'),
    currency: z
      .string()
      .trim()
      .transform((val) => val.toUpperCase())
      .refine(
        (val) => /^[A-Z]{3}$/.test(val),
        'Currency must be a 3-letter alphabetic code (e.g. ETB).',
      ),
    ticket_quantity: z
      .string()
      .trim()
      .min(1, 'Ticket capacity is required.')
      .refine((val) => {
        const num = Number(val);
        return Number.isInteger(num) && num > 0;
      }, 'Ticket capacity must be a positive whole number.'),
  })
  .refine(
    (data) => {
      const start = new Date(data.starts_at);
      const end = new Date(data.ends_at);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return false;
      }
      return end.getTime() > start.getTime();
    },
    {
      path: ['ends_at'],
      message: 'End date and time must be later than start date and time.',
    },
  );

export type EventFormValues = z.infer<typeof eventFormSchema>;

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function toDateTimeLocalValue(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
