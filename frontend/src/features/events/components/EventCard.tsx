import { ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Badge } from '../../../components/ui/Badge';
import { Card, CardContent } from '../../../components/ui/Card';
import { isDemoEvent } from '../data/demoEvents';
import type { PublicEvent } from '../types';
import { formatEventShortDateTime, formatTicketPrice } from '../utils/formatters';
import { EventCover } from './EventCover';

export function EventCard({ event }: { event: PublicEvent }) {
  return (
    <Card className="group h-full overflow-hidden border-outline-variant transition-[border-color,box-shadow] duration-300 hover:border-brand/35 hover:shadow-md focus-within:ring-2 focus-within:ring-ring/60">
      <Link to={`/events/${event.slug}`} className="flex h-full flex-col focus-visible:outline-none">
        <div className="relative">
          <EventCover src={event.cover_image_url} className="aspect-video" />
          {isDemoEvent(event) && (
            <Badge className="absolute right-2.5 top-2.5 border-0 bg-surface-card/95 px-2 py-0.5 text-[10px] shadow-xs">Demo</Badge>
          )}
        </div>
        <CardContent className="flex flex-1 flex-col gap-2.5 p-3.5">
          <div className="flex min-w-0 items-center justify-between gap-2 text-[11px] leading-4">
            <span className="shrink-0 font-semibold text-brand tabular-nums">{formatEventShortDateTime(event.starts_at)}</span>
            {event.category && <span className="truncate text-ink-muted">{event.category}</span>}
          </div>
          <div className="min-w-0 space-y-1">
            <h3 className="line-clamp-2 text-base font-semibold leading-snug tracking-tight text-ink group-hover:text-brand" title={event.title}>{event.title}</h3>
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-ink-muted">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate" title={event.venue_name}>{event.venue_name}</span>
            </div>
          </div>
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-outline-variant/70 pt-2.5">
            <span className="text-sm font-semibold text-ink tabular-nums">{formatTicketPrice(event.ticket_price, event.currency)}</span>
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </span>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
