import { type ReactNode } from 'react';
import { Button } from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Skeleton } from '../../../components/ui/Skeleton';
import { type EventBrowseFilters } from '../utils/eventBrowseFilters';

interface EventFiltersProps {
  filters: EventBrowseFilters;
  categories: readonly string[];
  venues: readonly string[];
  currencies: readonly string[];
  isLoading: boolean;
  onChange: (filters: EventBrowseFilters) => void;
  onClear: () => void;
  activeCount: number;
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="mb-2 text-sm font-semibold text-ink">{title}</legend>
      {children}
    </fieldset>
  );
}

export function EventFilters({ filters, categories, venues, currencies, isLoading, onChange, onClear, activeCount }: EventFiltersProps) {
  const priceCurrency = filters.currency || (currencies.length === 1 ? currencies[0] : '');
  const priceDisabled = isLoading || !priceCurrency;
  function set<K extends keyof EventBrowseFilters>(key: K, value: EventBrowseFilters[K]) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">Filters{activeCount > 0 && <span className="ml-1.5 text-xs text-brand">({activeCount})</span>}</h2>
        <Button variant="link" size="sm" className="h-auto px-0 py-1" disabled={!activeCount} onClick={onClear}>Clear all</Button>
      </div>
      <FilterGroup title="Category">
        {isLoading ? <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-4 w-28" />)}</div> : categories.length ? (
          <div className="max-h-52 space-y-3 overflow-y-auto pr-1">
            {categories.map((category) => (
              <Checkbox key={category} label={category} checked={filters.categories.includes(category)} onCheckedChange={(checked) => set('categories', checked === true ? [...filters.categories, category] : filters.categories.filter((item) => item !== category))} />
            ))}
          </div>
        ) : <p className="text-xs text-ink-muted">No categories available</p>}
      </FilterGroup>
      <FilterGroup title="Location">
        <Select ariaLabel="Venue" value={filters.venue} disabled={isLoading} options={[{ value: '', label: 'All venues' }, ...venues.map((venue) => ({ value: venue, label: venue }))]} onChange={(value) => set('venue', value)} />
      </FilterGroup>
      <FilterGroup title="Event date">
        <Input label="From" type="date" value={filters.from} max={filters.to || undefined} onChange={(event) => set('from', event.target.value)} />
        <Input label="To" type="date" value={filters.to} min={filters.from || undefined} onChange={(event) => set('to', event.target.value)} />
      </FilterGroup>
      <FilterGroup title="Ticket price">
        <Select ariaLabel="Ticket type" value={filters.ticketType} options={[{ value: '', label: 'All tickets' }, { value: 'free', label: 'Free' }, { value: 'paid', label: 'Paid' }]} onChange={(value) => set('ticketType', value)} />
        {currencies.length > 1 && (
          <Select ariaLabel="Currency" value={filters.currency} options={[{ value: '', label: 'All currencies' }, ...currencies.map((currency) => ({ value: currency, label: currency }))]} onChange={(currency) => onChange({ ...filters, currency, minPrice: '', maxPrice: '' })} />
        )}
        {currencies.length > 1 && !priceCurrency && <p className="text-xs text-ink-muted">Choose a currency to filter by amount.</p>}
        <div className="grid grid-cols-2 gap-2">
          <Input label={priceCurrency ? `Min (${priceCurrency})` : 'Min'} type="number" min={0} step="any" placeholder="0" value={filters.minPrice} disabled={priceDisabled} onChange={(event) => set('minPrice', event.target.value)} />
          <Input label={priceCurrency ? `Max (${priceCurrency})` : 'Max'} type="number" min={0} step="any" placeholder="Any" value={filters.maxPrice} disabled={priceDisabled} onChange={(event) => set('maxPrice', event.target.value)} />
        </div>
      </FilterGroup>
    </div>
  );
}
