import { useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { getChannelKey } from '@apis/payment/payment';
import { useCompletePayment } from '@apis/payment/payment-queries';
import { requestPayment } from '@apis/payment/requestPayment';

export function usePassPayment(
  selectedUnitCount: 1 | 3,
  ticketProductId: number | undefined,
  orderQuantity: number,
  originalAmount: number,
) {
  const { mutateAsync: completePayment, isPending } = useCompletePayment();
  const { user, isLoaded: isUserLoaded } = useUser();
  const [paymentError, setPaymentError] = useState<{ message: string; isCancel?: boolean } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProceedPayment = async (coupon?: { memberCouponId: number; finalAmount: number }) => {
    if (isProcessing) return false;
    if (!isUserLoaded || !user?.id) {
      setPaymentError({ message: isUserLoaded ? '결제를 진행하려면 로그인이 필요합니다.' : '사용자 정보를 확인 중입니다. 잠시 후 다시 시도해 주세요.' });
      return false;
    }
    if (ticketProductId === undefined) {
      setPaymentError({ message: '이용권 상품 정보를 불러오지 못했어요. 새로고침 후 다시 시도해 주세요.' });
      return false;
    }

    setIsProcessing(true);
    setPaymentError(null);

    try {
      const orderName = `이용권 ${selectedUnitCount}개 x${orderQuantity}`;
      const items = [{ ticketProductId, quantity: orderQuantity }];
      const amount = coupon?.finalAmount ?? originalAmount;
      const memberCouponId = coupon?.memberCouponId;

      if (coupon && amount === 0) {
        await completePayment({ orderName, items, originalAmount, memberCouponId: coupon.memberCouponId });
      } else {
        const { channelKey, pgProvider } = await getChannelKey('TOSS_PAYMENTS');
        const paymentId = `payment_${Date.now()}`;
        await requestPayment({ channelKey, pgProvider, paymentId, orderName, totalAmount: amount, clerkId: user.id, items, memberCouponId });
        await completePayment({ paymentId, orderName, amount, items, memberCouponId });
      }

      window.alert('결제가 완료되었습니다.');
      return true;
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? error.code : undefined;
      const message = error instanceof Error ? error.message : '';
      const isCancel = code === 'FAILURE_TYPE.PAYMENT_CANCELED' || message.includes('취소');
      setPaymentError({ message: isCancel ? '결제가 취소되었습니다.' : message || '결제 중 오류가 발생했습니다.', isCancel });
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  return { handleProceedPayment, isProcessing, isPending, paymentError };
}
