import { ArrowRight, CalendarDays, MapPin, Search } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ErrorState } from '../../../components/ui/ErrorState';
import { Input } from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/Badge';
import { EventCover } from '../components/EventCover';
import { EventGrid } from '../components/EventGrid';
import { isDemoEvent } from '../data/demoEvents';
import { usePublishedEvents } from '../hooks/usePublishedEvents';
import { formatEventShortDateTime, formatTicketPrice } from '../utils/formatters';

export function EventDiscoveryPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('');
  const { data: events, isLoading, isError, error, refetch } = usePublishedEvents();

  const sorted = useMemo(
    () => [...(events ?? [])].sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at)),
    [events],
  );
  const categories = [...new Set(sorted.flatMap((event) => event.category ? [event.category] : []))];
  const selectedCategory = categories.includes(category) ? category : '';
  const featured = sorted[0];
  const visibleEvents = sorted.filter((event) => !selectedCategory || event.category === selectedCategory);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim();
    navigate(query ? `/events?q=${encodeURIComponent(query)}` : '/events');
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-9 sm:px-6 sm:pt-12">
      <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">Discover events</h1>
          <p className="mt-2 text-base text-ink-muted">Find upcoming events and book your tickets.</p>
        </div>
        <form onSubmit={handleSearch} className="flex w-full items-stretch gap-2 lg:max-w-md">
          <div className="min-w-0 flex-1">
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search events or venues"
              aria-label="Search events"
              className="h-11"
            />
          </div>
          <Button type="submit" leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}>Search</Button>
        </form>
      </div>

      {featured ? (
        <section className="grid overflow-hidden rounded-xl bg-navy text-white md:grid-cols-2">
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-9 lg:p-12">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-300">Featured event</span>
              {isDemoEvent(featured) ? <Badge>Demo</Badge> : null}
            </div>
            <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{featured.title}</h2>
            <p className="line-clamp-3 max-w-lg text-sm leading-relaxed text-slate-300">{featured.description}</p>
            <div className="space-y-2 text-sm text-slate-200">
              <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />{formatEventShortDateTime(featured.starts_at)}</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />{featured.venue_name}</p>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-5">
              <Link to={`/events/${featured.slug}`} className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-navy hover:bg-slate-100">
                View event <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="text-base font-semibold">{formatTicketPrice(featured.ticket_price, featured.currency)}</span>
            </div>
          </div>
          <EventCover src={featured.cover_image_url} eager className="min-h-60 md:min-h-[340px]" />
        </section>
      ) : null}

      <section className="mt-10 sm:mt-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Upcoming events</h2>
          <Link to="/events" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
            Browse all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        {categories.length > 0 ? (
          <div className="mb-5 flex flex-wrap gap-2" aria-label="Filter by category">
            {['', ...categories].map((value) => (
              <Button key={value} size="sm" variant={selectedCategory === value ? 'secondary' : 'outline'} aria-pressed={selectedCategory === value} onClick={() => setCategory(value)}>
                {value || 'All events'}
              </Button>
            ))}
          </div>
        ) : null}
        {isError ? (
          <ErrorState title="Unable to load events" message={error.message} onRetry={() => void refetch()} />
        ) : !isLoading && visibleEvents.length === 0 ? (
          <EmptyState title="No upcoming events" description="Check back later for new events." />
        ) : (
          <EventGrid events={visibleEvents} isLoading={isLoading} />
        )}
      </section>
    </main>
  );
}
