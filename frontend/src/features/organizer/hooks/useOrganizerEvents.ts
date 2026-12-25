import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ApiClientError } from '../../../lib/api/errors';
import { getEventDetailQueryKey } from '../../events/hooks/useEventDetail';
import { PUBLISHED_EVENTS_QUERY_KEY } from '../../events/hooks/usePublishedEvents';
import type { PublicEvent } from '../../events/types';
import {
  createEventRequest,
  fetchMyEvents,
  fetchOrganizerEventBySlug,
  publishEventRequest,
  updateEventRequest,
} from '../api/organizerEventsApi';
import type {
  EventWritePayload,
  OrganizerEvent,
  UpdateEventVariables,
} from '../types';

export const MY_EVENTS_QUERY_KEY = ['events', 'mine'] as const;

export function useMyEvents() {
  return useQuery<OrganizerEvent[], ApiClientError>({
    queryKey: MY_EVENTS_QUERY_KEY,
    queryFn: fetchMyEvents,
  });
}

export function useOrganizerEvent(slug: string | undefined) {
  return useQuery<PublicEvent, ApiClientError>({
    queryKey: getEventDetailQueryKey(slug),
    queryFn: () => {
      if (!slug) {
        throw new Error('Event slug is required.');
      }
      return fetchOrganizerEventBySlug(slug);
    },
    enabled: Boolean(slug),
    retry: (failureCount, error) => {
      if (error.status === 404 || error.status === 403) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation<PublicEvent, ApiClientError, EventWritePayload>({
    mutationFn: createEventRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_EVENTS_QUERY_KEY });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation<PublicEvent, ApiClientError, UpdateEventVariables>({
    mutationFn: updateEventRequest,
    onSuccess: (updated, variables) => {
      void queryClient.invalidateQueries({ queryKey: MY_EVENTS_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: PUBLISHED_EVENTS_QUERY_KEY,
      });
      void queryClient.invalidateQueries({
        queryKey: getEventDetailQueryKey(variables.slug),
      });
      if (updated.slug !== variables.slug) {
        void queryClient.invalidateQueries({
          queryKey: getEventDetailQueryKey(updated.slug),
        });
      }
    },
  });
}

export function usePublishEvent() {
  const queryClient = useQueryClient();

  return useMutation<PublicEvent, ApiClientError, string>({
    mutationFn: publishEventRequest,
    onSuccess: (published) => {
      void queryClient.invalidateQueries({ queryKey: MY_EVENTS_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: PUBLISHED_EVENTS_QUERY_KEY,
      });
      void queryClient.invalidateQueries({
        queryKey: getEventDetailQueryKey(published.slug),
      });
    },
  });
}
