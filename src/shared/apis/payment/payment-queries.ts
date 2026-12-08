// src/shared/apis/payment/payment-queries.ts
import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { completeFreePayment, completePayment, getMyCredits, type FreePaymentRequest, type PaymentCompleteRequest } from './payment';

export const paymentQueryKeys = {
  myCredits: ['payment', 'my-credits'] as const,
};

export const myCreditsQuery = (enabled: boolean) =>
  queryOptions({
    queryKey: paymentQueryKeys.myCredits,
    queryFn: getMyCredits,
    enabled,
  });

export function useCompletePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: PaymentCompleteRequest | FreePaymentRequest) =>
      'originalAmount' in body ? completeFreePayment(body) : completePayment(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentQueryKeys.myCredits });
    },
  });
}
