export interface CheckInEventSummary {
  id: number;
  title: string;
  slug: string;
}

export interface CheckInAdmittedResponse {
  decision: 'admitted';
  message: string;
  ticket_code: string;
  event: CheckInEventSummary;
  checked_in_at: string;
}

export type AdmissionResult =
  | {
      kind: 'admitted';
      ticketCode: string;
      message: string;
      event: CheckInEventSummary;
      checkedInAt: string;
    }
  | {
      kind: 'already_checked_in';
      ticketCode: string;
      reason: string;
    }
  | {
      kind: 'invalid_ticket';
      ticketCode: string;
      reason: string;
    }
  | {
      kind: 'verification_error';
      ticketCode: string;
      status: number | null;
      message: string;
      canRetry: boolean;
    };
