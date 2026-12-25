import { ArrowUpDown, CalendarX2, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ErrorState } from '../../../components/ui/ErrorState';
import { PageHeader } from '../../../components/ui/PageHeader';
import { SearchInput } from '../../../components/ui/SearchInput';
import { Select } from '../../../components/ui/Select';
import { Sheet } from '../../../components/ui/Sheet';
import { EventFilters } from '../components/EventFilters';
import { EventGrid } from '../components/EventGrid';
import { usePublishedEvents } from '../hooks/usePublishedEvents';
import { countEventFilters, EMPTY_EVENT_FILTERS, EVENT_SORT_OPTIONS, filterAndSortEvents, readEventFilters, writeEventFilters, type EventBrowseFilters, type EventSort } from '../utils/eventBrowseFilters';

export function BrowseEventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const query = searchParams.get('q') ?? '';
  const requestedSort = searchParams.get('sort');
  const sortBy = EVENT_SORT_OPTIONS.some((option) => option.value === requestedSort) ? requestedSort as EventSort : 'soonest';
  const filters = useMemo(() => readEventFilters(searchParams), [searchParams]);
  const { data: events, isLoading, isError, error, refetch } = usePublishedEvents();

  const options = useMemo(() => {
    const sortedUnique = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
    return {
      categories: sortedUnique((events ?? []).map((event) => event.category ?? '')),
      venues: sortedUnique((events ?? []).map((event) => event.venue_name)),
      currencies: sortedUnique((events ?? []).map((event) => event.currency)),
    };
  }, [events]);

  const results = useMemo(() => filterAndSortEvents(events ?? [], query, filters, sortBy), [events, query, filters, sortBy]);
  const activeCount = countEventFilters(filters);
  const hasSearch = Boolean(query.trim());

  function updateParam(key: string, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value); else next.delete(key);
      return next;
    }, { replace: true });
  }

  function updateFilters(next: EventBrowseFilters) {
    setSearchParams((current) => writeEventFilters(current, next), { replace: true });
  }

  function clearSearchAndFilters() {
    setSearchParams((current) => {
      const next = writeEventFilters(current, EMPTY_EVENT_FILTERS);
      next.delete('q');
      return next;
    }, { replace: true });
  }

  const filterPanel = <EventFilters {...options} filters={filters} activeCount={activeCount} isLoading={isLoading} onChange={updateFilters} onClear={() => updateFilters(EMPTY_EVENT_FILTERS)} />;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-5 sm:px-6 sm:pt-8">
      <PageHeader variant="public" title="Browse events" description="Explore upcoming events by category, venue, date and ticket price." actions={
        <SearchInput value={query} onValueChange={(value) => updateParam('q', value)} placeholder="Search events, venues or categories" ariaLabel="Search events" />
      } />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[244px_minmax(0,1fr)] lg:gap-7">
        <aside aria-label="Event filters" className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain rounded-xl bg-surface-card p-5 shadow-xs">{filterPanel}</div>
        </aside>

        <section aria-label="Event results" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm font-medium text-ink-muted">{isLoading ? 'Loading events…' : `${results.length} ${results.length === 1 ? 'event' : 'events'} found`}</p>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen} title="Filter events" closeLabel="Close filters" desktopBreakpoint={1024} trigger={
                <Button variant="subtle" className="lg:hidden" leftIcon={<SlidersHorizontal className="size-4" aria-hidden="true" />}>Filters{activeCount ? ` (${activeCount})` : ''}</Button>
              }>
                {filterPanel}
                <Button className="mt-6 w-full shrink-0" onClick={() => setFiltersOpen(false)}>{isLoading ? 'Show events' : `Show ${results.length} ${results.length === 1 ? 'event' : 'events'}`}</Button>
              </Sheet>
              <Select ariaLabel="Sort events" value={sortBy} options={EVENT_SORT_OPTIONS} leftIcon={<ArrowUpDown className="size-4" aria-hidden="true" />} onChange={(value) => updateParam('sort', value === 'soonest' ? '' : value)} className="w-40 sm:w-48" />
            </div>
          </div>
          {!filters.currency && options.currencies.length > 1 && sortBy.startsWith('price_') && <p className="mb-3 text-xs text-ink-muted">Prices are sorted within each currency.</p>}
          {isLoading ? <EventGrid isLoading layout="sidebar" /> : isError ? (
            <ErrorState title="Unable to load events" message={error.message} onRetry={() => void refetch()} />
          ) : results.length === 0 ? (
            <EmptyState icon={<CalendarX2 className="size-5" aria-hidden="true" />} title={hasSearch || activeCount ? 'No matching events' : 'No published events'} description={hasSearch || activeCount ? 'Try changing your search or filters.' : 'Check back later for new events.'} action={hasSearch || activeCount ? <Button onClick={clearSearchAndFilters}>Clear search and filters</Button> : undefined} />
          ) : <EventGrid events={results} layout="sidebar" />}
        </section>
      </div>
    </main>
  );
}
