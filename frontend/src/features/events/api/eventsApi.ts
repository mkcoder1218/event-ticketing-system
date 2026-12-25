import { apiClient } from '../../../lib/api/client';
import type { PublicEvent } from '../types';

export async function fetchPublishedEvents(): Promise<PublicEvent[]> {
  const { data } = await apiClient.get<PublicEvent[]>('/events/');
  return data;
}

export async function fetchEventBySlug(slug: string): Promise<PublicEvent> {
  const { data } = await apiClient.get<PublicEvent>(
    `/events/${encodeURIComponent(slug)}/`,
  );
  return data;
}
