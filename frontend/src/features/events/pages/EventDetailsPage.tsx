import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  MapPin,
  RefreshCw,
  Ticket,
  Users,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { useEventDetail } from '../hooks/useEventDetail';
import {
  formatEventDate,
  formatEventTimeRange,
  formatTicketPrice,
} from '../utils/formatters';

export function EventDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: event, isLoading, isError, error, refetch } =
    useEventDetail(slug);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors duration-120"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Events</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-7 space-y-6">
            <div className="h-8 w-3/4 rounded bg-slate-200" />
            <div className="h-28 rounded-lg bg-slate-200" />
            <div className="h-40 rounded-lg bg-slate-100" />
          </div>
          <div className="lg:col-span-5 h-64 rounded-xl bg-slate-200" />
        </div>
      ) : isError && error.status === 404 ? (
        <div className="rounded-xl border border-outline-variant bg-surface-card p-12 text-center flex flex-col items-center gap-3">
          <Ticket className="w-8 h-8 text-ink-muted" aria-hidden="true" />
          <h1 className="text-xl font-semibold text-ink">Event not found</h1>
          <p className="text-sm text-ink-muted max-w-md">
            This event may have been unpublished, removed, or the link may be
            incorrect.
          </p>
          <Link
            to="/events"
            className="mt-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
          >
            Browse published events
          </Link>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-6 text-[#7F1D1D] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <h1 className="text-sm font-semibold">
                Unable to load event details
              </h1>
              <p className="text-sm mt-0.5">{error.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-medium text-[#7F1D1D] border border-[#FCA5A5] hover:bg-rose-50 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : event ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center rounded-full bg-[#DCFCE7] text-[#14532D] px-2.5 py-0.5 text-xs font-medium capitalize">
                  {event.status}
                </span>
                <span className="text-xs font-medium text-ink-muted">
                  Organized by {event.organizer_username}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance">
                {event.title}
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-lg bg-surface-card border border-outline-variant">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-lg bg-brand-soft text-brand flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-ink-muted">
                    Date &amp; Time
                  </span>
                  <span className="text-sm font-semibold text-ink tabular-nums">
                    {formatEventDate(event.starts_at)}
                  </span>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {formatEventTimeRange(event.starts_at, event.ends_at)}
                  </span>
                  <span className="text-xs text-ink-muted tabular-nums">
                    Ends {formatEventDate(event.ends_at)}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-lg bg-brand-soft text-brand flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-ink-muted">
                    Venue &amp; Location
                  </span>
                  <span className="text-sm font-semibold text-ink">
                    {event.venue_name}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {event.venue_address}
                  </span>
                </div>
              </div>
            </div>

            <section className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold text-ink">
                About this event
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted whitespace-pre-line">
                {event.description}
              </p>
            </section>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-surface-card border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col gap-6">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-ink-muted">
                  Ticket Price
                </span>
                <span className="text-2xl font-bold text-ink tabular-nums">
                  {formatTicketPrice(event.ticket_price, event.currency)}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-low border border-outline-variant px-3 py-1 text-xs font-medium text-ink-muted tabular-nums">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Capacity: {event.ticket_quantity}</span>
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled
                className="w-full py-3 rounded-lg bg-brand text-white text-sm font-medium opacity-60 cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Ticket className="w-4 h-4" aria-hidden="true" />
                <span>Purchase Tickets</span>
              </button>
              <p className="text-xs text-ink-muted text-center">
                Ticket purchasing will be available in the next stage.
              </p>
            </div>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
