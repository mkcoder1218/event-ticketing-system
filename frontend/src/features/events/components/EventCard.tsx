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
    <Card className="group h-full min-w-0 overflow-hidden border-outline-variant transition-[border-color,box-shadow] duration-300 hover:border-brand/35 hover:shadow-md focus-within:ring-2 focus-within:ring-ring/60">
      <Link to={`/events/${event.slug}`} className="flex h-full flex-col focus-visible:outline-none">
        <div className="relative">
          <EventCover src={event.cover_image_url} className="aspect-[4/3] sm:aspect-video" />
          {isDemoEvent(event) && (
            <Badge className="absolute right-1.5 top-1.5 border-0 sm:right-2.5 sm:top-2.5 bg-surface-card/95 px-2 py-0.5 text-[10px] shadow-xs">Demo</Badge>
          )}
        </div>
        <CardContent className="flex min-w-0 flex-1 flex-col gap-1.5 p-2.5 sm:gap-2.5 sm:p-3.5">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] leading-4 sm:flex-nowrap">
            <span className="min-w-0 font-semibold text-brand tabular-nums sm:shrink-0">{formatEventShortDateTime(event.starts_at)}</span>
            {event.category && <span className="min-w-0 truncate text-ink-muted" title={event.category}>{event.category}</span>}
          </div>
          <div className="min-w-0 space-y-1">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight text-ink group-hover:text-brand sm:text-base" title={event.title}>{event.title}</h3>
            <div className="flex min-w-0 items-center gap-1 text-[11px] text-ink-muted sm:gap-1.5 sm:text-xs">
              <MapPin className="size-3 shrink-0 sm:size-3.5" aria-hidden="true" />
              <span className="truncate" title={event.venue_name}>{event.venue_name}</span>
            </div>
          </div>
          <div className="mt-auto flex min-w-0 items-center justify-between gap-1 border-t border-outline-variant/70 pt-2 sm:gap-2 sm:pt-2.5">
            <span className="min-w-0 text-xs font-semibold text-ink tabular-nums wrap-break-word sm:text-sm">{formatTicketPrice(event.ticket_price, event.currency)}</span>
            <span className="hidden size-5 shrink-0 min-[360px]:flex sm:size-7 items-center justify-center rounded-full bg-brand-soft text-brand transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </span>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
