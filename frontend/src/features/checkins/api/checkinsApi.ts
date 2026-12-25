import { apiClient } from '../../../lib/api/client';
import { ApiClientError } from '../../../lib/api/errors';
import type { AdmissionResult, CheckInAdmittedResponse } from '../types';

function extractRefusalReason(raw: unknown, fallback: string): string {
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'reason' in raw &&
    typeof (raw as { reason: unknown }).reason === 'string'
  ) {
    return (raw as { reason: string }).reason;
  }
  return fallback;
}

export async function checkInTicketRequest(
  ticketCode: string,
): Promise<AdmissionResult> {
  try {
    const { data } = await apiClient.post<CheckInAdmittedResponse>(
      '/checkins/',
      { ticket_code: ticketCode },
    );

    return {
      kind: 'admitted',
      ticketCode: data.ticket_code,
      message: data.message,
      event: data.event,
      checkedInAt: data.checked_in_at,
    };
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.status === 409) {
        return {
          kind: 'already_checked_in',
          ticketCode,
          reason: extractRefusalReason(
            error.raw,
            'Ticket has already been checked in.',
          ),
        };
      }

      if (error.status === 404) {
        return {
          kind: 'invalid_ticket',
          ticketCode,
          reason: extractRefusalReason(error.raw, 'Ticket not found.'),
        };
      }

      const isAuthOrValidation =
        error.status === 400 ||
        error.status === 401 ||
        error.status === 403;

      return {
        kind: 'verification_error',
        ticketCode,
        status: error.status,
        message: error.detail ?? error.message,
        canRetry: !isAuthOrValidation,
      };
    }

    return {
      kind: 'verification_error',
      ticketCode,
      status: null,
      message: 'Unable to reach verification server. Please retry.',
      canRetry: true,
    };
  }
}
