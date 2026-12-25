import { ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { PublicEvent } from '../types';
import {
  formatEventShortDateTime,
  formatTicketPrice,
} from '../utils/formatters';

interface EventCardProps {
  event: PublicEvent;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Link
      to={`/events/${event.slug}`}
      className="group relative flex min-h-[390px] flex-col overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#151827] text-white shadow-[0_18px_50px_rgba(15,23,42,0.12)] transition duration-500 hover:-translate-y-1 hover:border-white/25 hover:shadow-[0_24px_70px_rgba(15,23,42,0.22)]"
    >
      <div className="absolute inset-0 overflow-hidden">
        {event.cover_image_url ? (
          <img
            src={event.cover_image_url}
            alt=""
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : null}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.04)_5%,rgba(15,23,42,0.2)_35%,rgba(15,23,42,0.96)_100%)]" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between gap-8 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
            {event.category ?? 'Event'}
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/15 text-white/80 backdrop-blur-md transition group-hover:bg-brand group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-200 tabular-nums">
            <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{formatEventShortDateTime(event.starts_at)}</span>
          </div>
          <h3 className="text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-white line-clamp-2">
            {event.title}
          </h3>
          <p className="text-sm leading-6 text-slate-200/75 line-clamp-2">
            {event.description}
          </p>

          <div className="flex items-end justify-between gap-3 border-t border-white/15 pt-4">
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[13px] text-slate-200/80">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{event.venue_name}</span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-white tabular-nums">
              {formatTicketPrice(event.ticket_price, event.currency)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
