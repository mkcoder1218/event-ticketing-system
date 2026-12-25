import type { PublicEvent } from '../events/types';

export interface OrganizerEvent extends PublicEvent {
  tickets_sold: number;
  checked_in_count: number;
}

export interface EventWritePayload {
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
}

export interface UpdateEventVariables {
  slug: string;
  payload: Partial<EventWritePayload>;
}
