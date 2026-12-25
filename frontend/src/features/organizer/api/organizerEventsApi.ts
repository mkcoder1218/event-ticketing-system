import { apiClient } from '../../../lib/api/client';
import type { PublicEvent } from '../../events/types';
import type {
  EventWritePayload,
  OrganizerEvent,
  UpdateEventVariables,
} from '../types';

export async function fetchMyEvents(): Promise<OrganizerEvent[]> {
  const { data } = await apiClient.get<OrganizerEvent[]>('/events/mine/');
  return data;
}

export async function fetchOrganizerEventBySlug(
  slug: string,
): Promise<PublicEvent> {
  const { data } = await apiClient.get<PublicEvent>(
    `/events/${encodeURIComponent(slug)}/`,
  );
  return data;
}

export async function createEventRequest(
  payload: EventWritePayload,
): Promise<PublicEvent> {
  const { data } = await apiClient.post<PublicEvent>('/events/', payload);
  return data;
}

export async function updateEventRequest({
  slug,
  payload,
}: UpdateEventVariables): Promise<PublicEvent> {
  const { data } = await apiClient.patch<PublicEvent>(
    `/events/${encodeURIComponent(slug)}/`,
    payload,
  );
  return data;
}

export async function publishEventRequest(slug: string): Promise<PublicEvent> {
  const { data } = await apiClient.post<PublicEvent>(
    `/events/${encodeURIComponent(slug)}/publish/`,
  );
  return data;
}
