import { useQuery } from '@tanstack/react-query';

import type { ApiClientError } from '../../../lib/api/errors';
import { fetchMyTickets } from '../api/ticketsApi';
import type { IssuedTicket } from '../types';

export const MY_TICKETS_QUERY_KEY = ['tickets', 'mine'] as const;

export function useMyTickets() {
  return useQuery<IssuedTicket[], ApiClientError>({
    queryKey: MY_TICKETS_QUERY_KEY,
    queryFn: fetchMyTickets,
  });
}
