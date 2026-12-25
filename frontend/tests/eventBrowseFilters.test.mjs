import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EMPTY_EVENT_FILTERS, countEventFilters, filterAndSortEvents, readEventFilters, writeEventFilters } from '../src/features/events/utils/eventBrowseFilters.ts';

const event = (id, overrides = {}) => ({
  id, title: 'Live show', venue_name: 'Main hall', venue_address: 'Central district',
  description: 'Live performance', category: 'Music', ticket_price: '100', currency: 'ETB',
  starts_at: '2027-01-16T12:00:00', created_at: '2026-12-01T12:00:00',
  ...overrides,
});
const events = [
  event(1),
  event(2, { category: 'Art', venue_name: 'Gallery', ticket_price: '0', starts_at: '2027-02-01T12:00:00' }),
  event(3, { ticket_price: '250', starts_at: '2027-01-20T12:00:00' }),
];
const filter = (next = {}, query = '', sort = 'soonest', source = events) =>
  filterAndSortEvents(source, query, { ...EMPTY_EVENT_FILTERS, ...next }, sort).map(({ id }) => id);

test('combines search, multi-category, venue, date and price filters', () => {
  assert.deepEqual(filter({ categories: ['Music', 'Art'], from: '2027-01-16', to: '2027-01-20', maxPrice: '200' }, 'central'), [1]);
  assert.deepEqual(filter({ venue: 'Gallery', ticketType: 'free' }), [2]);
  assert.deepEqual(filter({ categories: ['Music'], ticketType: 'paid', minPrice: '200' }), [3]);
  assert.deepEqual(filter({ from: '2027-01-16', to: '2027-01-16' }), [1]);
  assert.deepEqual(filter({ ticketType: 'free' }, 'unmatched'), []);
});

test('sorts without mutating the original events', () => {
  assert.deepEqual(filter({}, '', 'price_asc'), [2, 1, 3]);
  assert.deepEqual(filter({}, '', 'price_desc'), [3, 1, 2]);
  assert.deepEqual(events.map(({ id }) => id), [1, 2, 3]);
});

test('does not compare amounts from different currencies', () => {
  const mixed = [...events, event(4, { currency: 'USD', ticket_price: '10' })];
  assert.deepEqual(filter({ currency: 'USD', maxPrice: '20' }, '', 'soonest', mixed), [4]);
  assert.equal(filter({ maxPrice: '20' }, '', 'soonest', mixed).length, 4);
});

test('round trips URL filters, preserves search and sort, and rejects invalid values', () => {
  const initial = new URLSearchParams('q=show&sort=newest');
  const next = { ...EMPTY_EVENT_FILTERS, categories: ['Music', 'Art'], from: '2027-01-01', maxPrice: '100' };
  const params = writeEventFilters(initial, next);
  assert.deepEqual(readEventFilters(params), next);
  assert.equal(countEventFilters(next), 4);
  assert.equal(writeEventFilters(params, EMPTY_EVENT_FILTERS).toString(), initial.toString());
  assert.deepEqual(readEventFilters(new URLSearchParams('minPrice=-5&from=invalid&ticketType=wrong')), EMPTY_EVENT_FILTERS);
});
