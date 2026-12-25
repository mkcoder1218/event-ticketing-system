export type EventStatus = 'draft' | 'published' | 'cancelled';

export interface PublicEvent {
  id: number;
  organizer: number;
  organizer_username: string;
  title: string;
  slug: string;
  description: string;
  venue_name: string;
  venue_address: string;
  starts_at: string;
  ends_at: string;
  ticket_price: string;
  currency: string;
  ticket_quantity: number;
  status: EventStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  cover_image_url?: string;
  category?: string;
}
