import {
  ArrowRight,
  Check,
  ChevronRight,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../../auth/hooks/useAuth';
import { getRoleHomeRoute } from '../../auth/utils/roles';
import { EventCard } from '../components/EventCard';
import { EventCardSkeleton } from '../components/EventCardSkeleton';
import { isDemoEvent } from '../data/demoEvents';
import { usePublishedEvents } from '../hooks/usePublishedEvents';
import { formatEventShortDateTime, formatTicketPrice } from '../utils/formatters';

const CATEGORIES = ['All experiences', 'Music', 'Conference', 'Art', 'Film'];

export function EventDiscoveryPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const { data: events, isLoading, isError, refetch } = usePublishedEvents();

  const isPreview = Boolean(events?.length && events.every(isDemoEvent));
  const visibleEvents = useMemo(() => {
    if (!events) return [];
    if (activeCategory === CATEGORIES[0]) return events;
    return events.filter((event) => event.category === activeCategory);
  }, [activeCategory, events]);

  const featuredEvent = visibleEvents[0] ?? events?.[0] ?? null;
  const upcomingEvents = visibleEvents.filter(
    (event) => event.id !== featuredEvent?.id,
  );

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/events?q=${encodeURIComponent(trimmed)}` : '/events');
  }

  return (
    <main className="flex-1 overflow-hidden">
      <section className="relative isolate bg-[#0d1020] text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_20%,rgba(102,76,255,0.36),transparent_31%),radial-gradient(circle_at_15%_80%,rgba(236,72,153,0.18),transparent_30%)]" />
        <div className="absolute inset-0 -z-10 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />

        <div className="mx-auto grid max-w-7xl gap-14 px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pt-28">
          <div className="animate-float-in lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold tracking-wide text-violet-100 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
              <span>Make tonight worth remembering</span>
            </div>
            <h1 className="max-w-4xl text-5xl font-semibold leading-[0.94] tracking-[-0.065em] text-white sm:text-7xl lg:text-[6.8rem]">
              Find the room where it happens.
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Discover the concerts, conversations, screenings, and gatherings
              giving Addis its next great stories.
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-2 shadow-2xl backdrop-blur-xl sm:flex-row"
            >
              <div className="relative flex min-h-12 flex-1 items-center">
                <Search className="pointer-events-none absolute left-4 h-4 w-4 text-slate-300" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search events, venues, or experiences"
                  aria-label="Search events"
                  className="w-full bg-transparent py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#17152e] transition hover:bg-violet-100"
              >
                Explore events
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-violet-300" aria-hidden="true" />Instant digital tickets</span>
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-violet-300" aria-hidden="true" />Secure gate check-in</span>
            </div>
          </div>

          <div className="animate-float-in [animation-delay:120ms] lg:col-span-5">
            {featuredEvent ? (
              <Link to={`/events/${featuredEvent.slug}`} className="group relative block min-h-[440px] overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#26213f] shadow-[0_30px_90px_rgba(0,0,0,0.35)]">
                {featuredEvent.cover_image_url ? <img src={featuredEvent.cover_image_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-105" /> : null}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,16,32,0.08),rgba(13,16,32,0.9))]" />
                <div className="relative flex min-h-[440px] flex-col justify-between p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#17152e]">Featured experience</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/15 text-white backdrop-blur-md transition group-hover:bg-brand"><ArrowRight className="h-4 w-4 -rotate-45" aria-hidden="true" /></span>
                  </div>
                  <div>
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-violet-200">{formatEventShortDateTime(featuredEvent.starts_at)}</p>
                    <h2 className="max-w-md text-4xl font-semibold leading-[0.98] tracking-[-0.045em] text-white sm:text-5xl">{featuredEvent.title}</h2>
                    <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/15 pt-5 text-sm">
                      <span className="flex min-w-0 items-center gap-2 truncate text-slate-200"><MapPin className="h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" /><span className="truncate">{featuredEvent.venue_name}</span></span>
                      <span className="shrink-0 font-semibold text-white">{formatTicketPrice(featuredEvent.ticket_price, featuredEvent.currency)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ) : <div className="h-[440px] animate-pulse rounded-[1.75rem] bg-white/10" />}
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-4 sm:px-6">
          {CATEGORIES.map((category) => <button key={category} type="button" onClick={() => setActiveCategory(category)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${activeCategory === category ? 'bg-[#17152e] text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}>{category}</button>)}
        </div>
      </section>

      {isPreview ? <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6"><div className="flex items-center gap-3 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-900"><Sparkles className="h-4 w-4 shrink-0 text-violet-600" aria-hidden="true" /><span>Preview mode is on while the API is offline. These event cards will automatically be replaced by backend data.</span></div></div> : null}

      {isLoading ? (
        <section className="mx-auto max-w-7xl space-y-6 px-4 py-16 sm:px-6"><div className="h-8 w-64 animate-pulse rounded bg-slate-200" /><div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, index) => <EventCardSkeleton key={index} />)}</div></section>
      ) : isError ? (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">Unable to load events. <button type="button" onClick={() => void refetch()} className="font-semibold underline">Try again</button></div></section>
      ) : (
        <>
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-brand">The calendar</p><h2 className="text-4xl font-semibold tracking-[-0.05em] text-[#101426] sm:text-5xl">What’s happening next.</h2></div><Link to="/events" className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-all hover:gap-3">See all events <ChevronRight className="h-4 w-4" aria-hidden="true" /></Link></div>
            {upcomingEvents.length > 0 ? <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{upcomingEvents.slice(0, 6).map((event) => <EventCard key={event.id} event={event} />)}</div> : <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">No other events in this category yet.</div>}
          </section>

          <section className="bg-[#eef0ff]"><div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24"><div className="lg:col-span-5"><p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-brand">One simple flow</p><h2 className="text-4xl font-semibold leading-[0.98] tracking-[-0.05em] text-[#101426] sm:text-5xl">From first click to front row.</h2><p className="mt-5 max-w-md text-base leading-7 text-slate-600">Event SHU keeps the experience clear for guests and gives organisers the tools to make every entrance feel effortless.</p></div><div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">{[['01', 'Discover', 'Find a room, a date, and a reason to go.'], ['02', 'Get your ticket', 'Reserve your place with a clean digital flow.'], ['03', 'Walk in', 'One ticket. One scan. You are inside.']].map(([number, title, copy]) => <div key={number} className="rounded-2xl border border-white/80 bg-white/70 p-5 shadow-sm backdrop-blur-sm"><span className="text-sm font-bold text-brand">{number}</span><h3 className="mt-12 text-lg font-semibold text-[#101426]">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{copy}</p></div>)}</div></div></section>

          <section className="bg-[#101426] text-white"><div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-20"><div><p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-violet-300">For organisers</p><h2 className="max-w-2xl text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Build the event people talk about tomorrow.</h2></div><Link to={isAuthenticated && user ? getRoleHomeRoute(user.role) : '/register'} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#101426] transition hover:bg-violet-100">{isAuthenticated && user ? 'Open your workspace' : 'Create an account'}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div></section>
        </>
      )}
    </main>
  );
}
