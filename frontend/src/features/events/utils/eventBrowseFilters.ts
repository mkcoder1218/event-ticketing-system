import type { PublicEvent } from '../types';

export type EventSort = 'soonest' | 'newest' | 'price_asc' | 'price_desc';

export interface EventBrowseFilters {
  categories: string[];
  venue: string;
  from: string;
  to: string;
  ticketType: string;
  currency: string;
  minPrice: string;
  maxPrice: string;
}

export const EMPTY_EVENT_FILTERS: EventBrowseFilters = {
  categories: [], venue: '', from: '', to: '', ticketType: '', currency: '', minPrice: '', maxPrice: '',
};

export const EVENT_SORT_OPTIONS = [
  { value: 'soonest', label: 'Upcoming first' },
  { value: 'newest', label: 'Recently added' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
] as const;

function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) ? value : '';
}

function validPrice(value: string) {
  return value.trim() && Number.isFinite(Number(value)) && Number(value) >= 0 ? value : '';
}

export function readEventFilters(params: URLSearchParams): EventBrowseFilters {
  const ticketType = params.get('ticketType');
  return {
    categories: [...new Set(params.getAll('category').filter(Boolean))],
    venue: params.get('venue') ?? '',
    from: validDate(params.get('from') ?? ''),
    to: validDate(params.get('to') ?? ''),
    ticketType: ticketType === 'free' || ticketType === 'paid' ? ticketType : '',
    currency: params.get('currency') ?? '',
    minPrice: validPrice(params.get('minPrice') ?? ''),
    maxPrice: validPrice(params.get('maxPrice') ?? ''),
  };
}

export function writeEventFilters(params: URLSearchParams, filters: EventBrowseFilters) {
  const next = new URLSearchParams(params);
  next.delete('category');
  filters.categories.forEach((category) => next.append('category', category));
  for (const key of ['venue', 'from', 'to', 'ticketType', 'currency', 'minPrice', 'maxPrice'] as const) {
    if (filters[key]) next.set(key, filters[key]);
    else next.delete(key);
  }
  return next;
}

export function countEventFilters(filters: EventBrowseFilters) {
  return filters.categories.length + Number(Boolean(filters.venue)) + Number(Boolean(filters.from || filters.to)) +
    Number(Boolean(filters.ticketType)) + Number(Boolean(filters.currency)) + Number(Boolean(filters.minPrice || filters.maxPrice));
}

function localDate(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function filterAndSortEvents(events: readonly PublicEvent[], query: string, filters: EventBrowseFilters, sort: EventSort) {
  const search = query.trim().toLowerCase();
  const currencies = new Set(events.map((event) => event.currency));
  const usePriceRange = Boolean(filters.currency) || currencies.size <= 1;
  const filtered = events.filter((event) => {
    const price = Number(event.ticket_price);
    const date = localDate(event.starts_at);
    if (search && ![event.title, event.venue_name, event.venue_address, event.description, event.category ?? ''].some((value) => value.toLowerCase().includes(search))) return false;
    if (filters.categories.length && !filters.categories.includes(event.category ?? '')) return false;
    if (filters.venue && event.venue_name !== filters.venue) return false;
    if ((filters.from || filters.to) && !date) return false;
    if (filters.from && date < filters.from || filters.to && date > filters.to) return false;
    if (filters.currency && event.currency !== filters.currency) return false;
    if (filters.ticketType === 'free' && price !== 0) return false;
    if (filters.ticketType === 'paid' && !(price > 0)) return false;
    if (usePriceRange && filters.minPrice && !(price >= Number(filters.minPrice))) return false;
    if (usePriceRange && filters.maxPrice && !(price <= Number(filters.maxPrice))) return false;
    return true;
  });
  return filtered.sort((a, b) => {
    if (sort === 'newest') return Date.parse(b.created_at) - Date.parse(a.created_at);
    if (sort === 'price_asc' || sort === 'price_desc') {
      // Prices in different currencies aren't directly comparable.
      if (a.currency !== b.currency) return a.currency.localeCompare(b.currency);
      return sort === 'price_asc' ? Number(a.ticket_price) - Number(b.ticket_price) : Number(b.ticket_price) - Number(a.ticket_price);
    }
    return Date.parse(a.starts_at) - Date.parse(b.starts_at);
  });
}
