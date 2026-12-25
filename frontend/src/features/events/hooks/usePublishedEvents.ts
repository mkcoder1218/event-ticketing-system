import { useQuery } from '@tanstack/react-query';

import type { ApiClientError } from '../../../lib/api/errors';
import { fetchPublishedEvents } from '../api/eventsApi';
import { DEMO_EVENTS } from '../data/demoEvents';
import type { PublicEvent } from '../types';

export const PUBLISHED_EVENTS_QUERY_KEY = ['events', 'published'] as const;

export function usePublishedEvents() {
  return useQuery<PublicEvent[], ApiClientError>({
    queryKey: PUBLISHED_EVENTS_QUERY_KEY,
    queryFn: async () => {
      try {
        const events = await fetchPublishedEvents();
        return events.length > 0 ? events : DEMO_EVENTS;
      } catch {
        return DEMO_EVENTS;
      }
    },
  });
}
