import { useQuery } from '@tanstack/react-query';

import type { ApiClientError } from '../../../lib/api/errors';
import { fetchPublishedEvents } from '../api/eventsApi';
import type { PublicEvent } from '../types';

export const PUBLISHED_EVENTS_QUERY_KEY = ['events', 'published'] as const;

export function usePublishedEvents() {
  return useQuery<PublicEvent[], ApiClientError>({
    queryKey: PUBLISHED_EVENTS_QUERY_KEY,
    queryFn: fetchPublishedEvents,
  });
}
