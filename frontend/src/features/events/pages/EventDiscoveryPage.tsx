import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ErrorState } from '../../../components/ui/ErrorState';
import { SearchInput } from '../../../components/ui/SearchInput';
import { blurReveal } from '../../../components/motion/blurReveal';
import { Badge } from '../../../components/ui/Badge';
import { EventCover } from '../components/EventCover';
import { EventGrid } from '../components/EventGrid';
import { FeaturedEventFrame } from '../components/FeaturedEventFrame';
import { FeaturedEventSkeleton } from '../components/FeaturedEventSkeleton';
import { Skeleton } from '../../../components/ui/Skeleton';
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
  const featuredRef = useRef<HTMLElement>(null);
  const featuredId = featured?.id;
  useLayoutEffect(() => {
    if (!featuredRef.current || !featuredId) return;
    return blurReveal([featuredRef.current], { duration: 0.9, blur: 8 });
  }, [featuredId]);
  const visibleEvents = sorted.filter((event) => !selectedCategory || event.category === selectedCategory);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim();
    navigate(query ? `/events?q=${encodeURIComponent(query)}` : '/events');
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-7 sm:px-6 sm:pt-9">
      <div className="mb-5 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Discover events</h1>
          <p className="mt-2 text-base text-ink-muted">Find upcoming events and book your tickets.</p>
        </div>
        <form onSubmit={handleSearch} className="flex w-full items-stretch gap-2 lg:max-w-md">
          <SearchInput
            value={searchQuery}
            onValueChange={setSearchQuery}
            placeholder="Search events or venues"
            ariaLabel="Search events"
            className="flex-1"
          />
          <Button type="submit" size="lg">Search</Button>
        </form>
      </div>

      {isLoading ? <FeaturedEventSkeleton /> : featured ? (
        <FeaturedEventFrame ref={featuredRef} media={<EventCover src={featured.cover_image_url} size="featured" eager className="absolute inset-0" />}>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-200 md:text-sm md:text-slate-300">Featured event</span>
            {isDemoEvent(featured) ? <Badge>Demo</Badge> : null}
          </div>
          <h2 className="text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{featured.title}</h2>
          <p className="line-clamp-1 max-w-lg text-sm leading-relaxed text-slate-200 md:line-clamp-2 md:text-slate-300">{featured.description}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-100 md:block md:space-y-2 md:text-sm md:text-slate-200">
            <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />{formatEventShortDateTime(featured.starts_at)}</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />{featured.venue_name}</p>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 md:gap-5">
            <Button asChild size="md"><Link to={`/events/${featured.slug}`}>
              View event <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link></Button>
            <span className="text-base font-semibold">{formatTicketPrice(featured.ticket_price, featured.currency)}</span>
          </div>
        </FeaturedEventFrame>
      ) : null}

      <section className="mt-7 sm:mt-9">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Upcoming events</h2>
          <Link to="/events" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
            Browse all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        {isLoading ? (
          <div aria-hidden="true" className="mb-4 flex gap-2">
            {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-8 w-20" />)}
          </div>
        ) : categories.length > 0 ? (
          <div className="mb-4 flex flex-wrap gap-2" aria-label="Filter by category">
            {['', ...categories].map((value) => (
              <Button key={value} size="sm" variant={selectedCategory === value ? 'primary' : 'ghost'} className={selectedCategory === value ? undefined : "bg-surface-low"} aria-pressed={selectedCategory === value} onClick={() => setCategory(value)}>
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
