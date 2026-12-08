import { paymentQueryKeys } from '@apis/payment/payment-queries';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { registerCouponCode } from './coupon';

export function useRegisterCouponCode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => registerCouponCode(code),
    onSuccess: (result) => {
      if (result.discountType === 'TICKET') {
        void queryClient.invalidateQueries({ queryKey: paymentQueryKeys.myCredits });
      }
    },
  });
}
