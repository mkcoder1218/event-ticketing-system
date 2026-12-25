import { ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Badge } from '../../../components/ui/Badge';
import { isDemoEvent } from '../data/demoEvents';
import type { PublicEvent } from '../types';
import { formatEventShortDateTime, formatTicketPrice } from '../utils/formatters';
import { EventCover } from './EventCover';

export function EventCard({ event }: { event: PublicEvent }) {
  return (
    <Link
      to={`/events/${event.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-card transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
      <EventCover src={event.cover_image_url} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-brand tabular-nums">
            {formatEventShortDateTime(event.starts_at)}
          </span>
          {event.category ? <span className="text-xs text-ink-muted">· {event.category}</span> : null}
          {isDemoEvent(event) ? <Badge>Demo</Badge> : null}
        </div>
        <h3 className="text-xl font-semibold leading-snug tracking-tight text-ink group-hover:text-brand">
          {event.title}
        </h3>
        <div className="flex items-start gap-2 text-sm text-ink-muted">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{event.venue_name}</span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-outline-variant pt-4">
          <span className="text-base font-semibold text-ink tabular-nums">
            {formatTicketPrice(event.ticket_price, event.currency)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand">
            Details <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
