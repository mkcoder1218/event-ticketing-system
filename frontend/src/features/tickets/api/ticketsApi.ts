import { apiClient } from '../../../lib/api/client';
import type { IssuedTicket } from '../types';

export async function fetchMyTickets(): Promise<IssuedTicket[]> {
  const { data } = await apiClient.get<IssuedTicket[]>('/tickets/mine/');
  return data;
}
