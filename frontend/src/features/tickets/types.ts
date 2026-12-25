export interface IssuedTicket {
  id: number;
  code: string;
  event_title: string;
  event_slug: string;
  venue_name: string;
  venue_address: string;
  starts_at: string;
  ends_at: string;
  issued_at: string;
  is_checked_in: boolean;
  checked_in_at: string | null;
}
