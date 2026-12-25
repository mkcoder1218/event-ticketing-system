import { apiClient } from '../../../lib/api/client';
import type {
  CreatePurchaseInput,
  PaymentAttempt,
  ProcessPaymentInput,
  Purchase,
} from '../types';

export async function createPurchaseRequest(
  payload: CreatePurchaseInput,
): Promise<Purchase> {
  const { data } = await apiClient.post<Purchase>('/purchases/', payload);
  return data;
}

export async function processSimulatedPaymentRequest({
  purchaseId,
  outcome,
}: ProcessPaymentInput): Promise<PaymentAttempt> {
  const { data } = await apiClient.post<PaymentAttempt>(
    `/purchases/${purchaseId}/pay/`,
    { outcome },
  );
  return data;
}
