// src/shared/apis/payment/requestPayment.ts
import * as PortOne from '@portone/browser-sdk/v2';

export type PgProvider = 'NHN_KCP' | 'KG_INICIS' | 'KAKAOPAY' | 'TOSS_PAYMENTS';

interface RequestPaymentParams {
  channelKey: string;
  paymentId: string;
  orderName: string;
  totalAmount: number;
  pgProvider: PgProvider;
  clerkId: string;
  items: Array<{ ticketProductId: number; quantity: number }>;
  memberCouponId?: number;
}

const EASY_PAY_PROVIDERS: readonly string[] = Object.values(PortOne.EasyPayProvider);

/** 환경변수 값이 포트원 간편결제 수단이면 그대로, 비었거나 모르는 값이면 undefined */
function toEasyPayProvider(value: string | undefined): PortOne.EasyPayProvider | undefined {
  const provider = value?.trim();
  return provider && EASY_PAY_PROVIDERS.includes(provider)
    ? (provider as PortOne.EasyPayProvider)
    : undefined;
}

export async function requestPayment(params: RequestPaymentParams) {
  const { channelKey, paymentId, orderName, totalAmount, pgProvider, clerkId, items, memberCouponId } =
    params;

  const storeId = import.meta.env.VITE_PORTONE_STORE_ID;
  if (!storeId) throw new Error('VITE_PORTONE_STORE_ID가 설정되지 않았습니다.');

  // 토스페이먼츠는 EASY_PAY일 때 간편결제 수단(easyPayProvider)이 필수다.
  // 환경변수로 수단을 지정하면 그 간편결제를 바로 호출하고, 없으면 일반 결제창(CARD)을 띄운다.
  const easyPayProvider = toEasyPayProvider(import.meta.env.VITE_PORTONE_EASY_PAY_PROVIDER);
  const useTossEasyPay = pgProvider === 'TOSS_PAYMENTS' && easyPayProvider !== undefined;
  const payMethod = pgProvider === 'KAKAOPAY' || useTossEasyPay ? 'EASY_PAY' : 'CARD';

  const response = await PortOne.requestPayment({
    storeId,
    channelKey,
    paymentId,
    orderName,
    totalAmount,
    currency: 'CURRENCY_KRW',
    payMethod,
    ...(useTossEasyPay && {
      easyPay: { easyPayProvider },
    }),
    customData: {
      clerkId,
      orderName,
      items,
      ...(memberCouponId !== undefined && { memberCouponId }),
    },
  });

  // response.code가 있으면 결제 실패 또는 사용자 취소
  if (response?.code !== undefined) {
    const error = new Error(response.message ?? '결제에 실패했습니다.');
    (error as any).code = response.code;
    throw error;
  }

  return response;
}
