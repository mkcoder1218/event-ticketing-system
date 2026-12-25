export type PurchaseStatus = 'pending' | 'succeeded' | 'failed';
export type PaymentOutcome = 'succeeded' | 'failed';

export interface PurchaseEventSummary {
  id: number;
  title: string;
  slug: string;
  venue_name: string;
  venue_address: string;
  starts_at: string;
  ends_at: string;
  currency: string;
}

export interface Purchase {
  id: number;
  event: PurchaseEventSummary;
  quantity: number;
  unit_price: string;
  total_amount: string;
  status: PurchaseStatus;
  created_at: string;
  updated_at: string;
}

export interface CreatePurchaseInput {
  event_id: number;
  quantity: number;
}

export interface ProcessPaymentInput {
  purchaseId: number;
  outcome: PaymentOutcome;
}

export interface PaymentAttempt {
  id: number;
  purchase_id: number;
  purchase_status: PurchaseStatus;
  status: PurchaseStatus;
  provider: string;
  transaction_reference: string;
  created_at: string;
  completed_at: string | null;
}
