import type { ApiResponse } from '@apis/base/api';
import { axiosInstance } from '@apis/instance';

/** TICKET: 등록 즉시 리포트 생성권이 지급되는 쿠폰 (discountValue = 지급 개수) */
export type CouponDiscountType = 'FIXED_RATE' | 'FIXED_AMOUNT' | 'TICKET';

export interface MemberCouponResult {
  memberCouponId: number;
  couponName: string;
  discountType: CouponDiscountType;
  discountValue: number;
  applicableTicketProductId: number | null;
  status: 'AVAILABLE' | 'USED' | 'EXPIRED';
  usedAt: string | null;
  issuedAt: string;
  validUntil: string;
  isUsable: boolean;
}

export async function registerCouponCode(code: string) {
  const { data } = await axiosInstance.post<ApiResponse<MemberCouponResult>>(
    '/api/v1/coupon/register',
    {
      code,
    },
  );
  return data.result;
}
