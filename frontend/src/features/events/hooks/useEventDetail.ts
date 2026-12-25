import { useQuery } from '@tanstack/react-query';

import type { ApiClientError } from '../../../lib/api/errors';
import { fetchEventBySlug } from '../api/eventsApi';
import { getDemoEventBySlug } from '../data/demoEvents';
import type { PublicEvent } from '../types';

export function getEventDetailQueryKey(slug: string | undefined) {
  return ['events', 'detail', slug] as const;
}

export function useEventDetail(slug: string | undefined) {
  return useQuery<PublicEvent, ApiClientError>({
    queryKey: getEventDetailQueryKey(slug),
    queryFn: async () => {
      if (!slug) {
        throw new Error('Event slug is required.');
      }
      try {
        return await fetchEventBySlug(slug);
      } catch (error) {
        const demoEvent = getDemoEventBySlug(slug);
        if (demoEvent) {
          return demoEvent;
        }
        throw error;
      }
    },
    enabled: Boolean(slug),
    retry: (failureCount, error) => {
      if (error.status === 404) {
        return false;
      }
      return failureCount < 1;
    },
  });
}
