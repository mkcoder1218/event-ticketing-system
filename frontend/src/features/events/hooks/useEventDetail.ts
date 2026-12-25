import { useQuery } from '@tanstack/react-query';

import type { ApiClientError } from '../../../lib/api/errors';
import { fetchEventBySlug } from '../api/eventsApi';
import type { PublicEvent } from '../types';

export function getEventDetailQueryKey(slug: string | undefined) {
  return ['events', 'detail', slug] as const;
}

export function useEventDetail(slug: string | undefined) {
  return useQuery<PublicEvent, ApiClientError>({
    queryKey: getEventDetailQueryKey(slug),
    queryFn: () => {
      if (!slug) {
        throw new Error('Event slug is required.');
      }
      return fetchEventBySlug(slug);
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
