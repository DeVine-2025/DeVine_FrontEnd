import type { ApiResponse } from '@apis/base/api';
import { axiosInstance } from '@apis/instance';

export type MemberCoupon = {
  memberCouponId: number;
  couponName: string;
  discountType: 'FIXED_RATE' | 'FIXED_AMOUNT';
  discountValue: number;
  applicableTicketProductId: number | null;
  isUsable: boolean;
};

export type CouponDiscount = {
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
};

export async function getMyCoupons(signal: AbortSignal) {
  const { data } = await axiosInstance.get<ApiResponse<{ coupons: MemberCoupon[] }>>(
    '/api/v1/coupon/me',
    { signal },
  );
  if (!data.isSuccess || !Array.isArray(data.result?.coupons)) throw new Error(data.message);
  return data.result.coupons;
}

export async function registerCoupon(code: string) {
  const { data } = await axiosInstance.post<ApiResponse<MemberCoupon>>('/api/v1/coupon/register', { code });
  if (!data.isSuccess || !data.result?.memberCouponId) throw new Error(data.message);
  return data.result;
}

export async function getCouponDiscount(
  memberCouponId: number,
  ticketProductId: number,
  originalAmount: number,
  signal: AbortSignal,
) {
  const { data } = await axiosInstance.post<ApiResponse<CouponDiscount>>(
    '/api/v1/coupon/preview',
    { memberCouponId, originalAmount, ticketProductIds: [ticketProductId] },
    { signal },
  );
  const result = data.result;
  if (
    !data.isSuccess ||
    result?.originalAmount !== originalAmount ||
    !Number.isSafeInteger(result.discountAmount) ||
    result.discountAmount < 0 ||
    !Number.isSafeInteger(result.finalAmount) ||
    result.finalAmount < 0 ||
    result.finalAmount + result.discountAmount !== originalAmount
  ) {
    throw new Error('쿠폰 적용 금액을 확인하지 못했어요.');
  }
  return result;
}
