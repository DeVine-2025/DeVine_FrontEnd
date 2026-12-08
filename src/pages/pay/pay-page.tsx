import ReportPreview from './components/report-preview';
import { usePassPayment } from './use-pass-payment';
import { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, Ticket } from 'lucide-react';
import { getCouponDiscount, getMyCoupons, type MemberCoupon } from '@apis/payment/coupons';
import { ticketProductsQuery } from '@apis/payment/payment-queries';
import TossPayLogoDark from '@assets/icons/tosspay-logo-dark.png';
import PassProductButton from './components/PassProductButton';
import QuantityStepper from './components/QuantityStepper';
import CouponRegistrationDialog from './components/coupon-registration-dialog';
import './pay-page.css';

const formatWon = (value: number) => `${Math.max(0, value).toLocaleString('ko-KR')}원`;
const MIN_PASS_ORDER_QUANTITY = 1;
const MAX_PASS_ORDER_QUANTITY = 99;
const PayPage = () => {
  const [selectedUnitCount, setSelectedUnitCount] = useState<1 | 3>(1);
  const [orderQuantity, setOrderQuantity] = useState<number>(MIN_PASS_ORDER_QUANTITY);
  const [couponOpen, setCouponOpen] = useState(false);
  const [selection, setSelection] = useState<{ userId: string; couponId: number }>();
  const { userId, isLoaded } = useAuth();
  const queryClient = useQueryClient();
  // 상품 ID와 가격은 백엔드 DB 기준. 제공 생성권 수(1, 3)로 상품을 고른다.
  const products = useQuery(ticketProductsQuery(isLoaded && Boolean(userId)));
  const findProduct = (unitCount: 1 | 3) => products.data?.find((product) => product.creditAmount === unitCount);
  const singleProduct = findProduct(1);
  const tripleProduct = findProduct(3);
  const selectedProduct = selectedUnitCount === 1 ? singleProduct : tripleProduct;
  const ticketProductId = selectedProduct?.id;
  const originalAmount = (selectedProduct?.price ?? 0) * orderQuantity;
  const productsLoading = Boolean(userId) && products.isPending;
  const productUnavailable = Boolean(userId) && !productsLoading && !selectedProduct;
  const selectedCouponId = selection?.userId === userId ? selection?.couponId : undefined;
  const couponListKey = ['payment', 'coupons', userId] as const;
  const coupons = useQuery({
    queryKey: couponListKey,
    queryFn: ({ signal }) => getMyCoupons(signal),
    enabled: couponOpen && Boolean(userId),
    retry: false,
  });
  const usableCoupons = coupons.data?.filter((coupon) => coupon.isUsable) ?? [];
  const discount = useQuery({
    queryKey: ['payment', 'coupon-discount', userId, selectedCouponId, ticketProductId, originalAmount],
    queryFn: selectedCouponId && ticketProductId !== undefined
      ? ({ signal }) => getCouponDiscount(selectedCouponId, ticketProductId, originalAmount, signal)
      : skipToken,
    retry: false,
  });
  const finalAmount = discount.isSuccess ? discount.data.finalAmount : originalAmount;
  const { handleProceedPayment, isProcessing, isPending, paymentError } = usePassPayment(
    selectedUnitCount, ticketProductId, orderQuantity, originalAmount,
  );
  const paymentBusy = isProcessing || isPending;
  const freeCheckout = selectedCouponId !== undefined && discount.isSuccess && finalAmount === 0;
  const checkingCoupon = Boolean(selectedCouponId && (discount.isFetching || !discount.isSuccess));
  const selectCoupon = (couponId?: number) => {
    setSelection(userId && couponId ? { userId, couponId } : undefined);
  };

  const handleCouponRegistered = (coupon: MemberCoupon) => {
    queryClient.setQueryData<MemberCoupon[]>(couponListKey, (list) => [
      coupon,
      ...(list ?? []).filter((item) => item.memberCouponId !== coupon.memberCouponId),
    ]);
    void queryClient.invalidateQueries({ queryKey: couponListKey });
    if (coupon.isUsable && (coupon.applicableTicketProductId == null || coupon.applicableTicketProductId === ticketProductId)) {
      selectCoupon(coupon.memberCouponId);
    }
  };


  const checkout = async () => {
    if (paymentBusy || couponOpen || checkingCoupon || productsLoading || productUnavailable) return;
    const appliedCoupon = selectedCouponId && discount.isSuccess
      ? { memberCouponId: selectedCouponId, finalAmount: discount.data.finalAmount }
      : undefined;
    if (await handleProceedPayment(appliedCoupon) && appliedCoupon) {
      setSelection(undefined);
      await queryClient.invalidateQueries({ queryKey: couponListKey });
    }
  };

  return (
    <section className="mx-auto desktop-content w-[var(--desktop-content-width,100%)] max-w-[136rem] px-[2.4rem] pt-[4.8rem] pb-[8rem] lg:max-2xl:pt-[clamp(30px,4svh,44px)] lg:max-2xl:pb-[64px] max-[743px]:px-[1.6rem] max-[743px]:pt-[3.2rem]">
      <header className="mb-[3.2rem] max-w-[82rem]">
        <p className="mb-[1.2rem] text-[1.4rem] font-semibold tracking-[0.08em] text-[#B49AFF]">
          리포트 이용권
        </p>
        <h1 className="text-[5.2rem] leading-[1.16] font-bold tracking-[-0.045em] text-card-title max-[743px]:text-[3.6rem]">
          프로젝트의 경험을,
          <br />
          한눈에 읽히는 리포트로.
        </h1>
        <p className="mt-[1.6rem] text-[1.8rem] leading-[1.65] text-[var(--ui-500)] max-[743px]:text-[1.5rem]">
          프로젝트 개요부터 기술 분석까지, 핵심 내용을 리포트로 정리해 보세요.
        </p>
      </header>

      <div className="grid items-start gap-[3.2rem] lg:items-stretch lg:max-2xl:gap-[24px] lg:grid-cols-[minmax(0,1.9fr)_minmax(32rem,0.8fr)]">
        <ReportPreview />

        <aside
          aria-labelledby="pass-purchase-title"
          className={`flex flex-col rounded-[1.8rem] border p-[2.4rem] max-[743px]:p-[1.8rem] lg:max-2xl:p-[18px] ${
            'border-[rgba(127,133,150,0.2)] bg-[rgba(28,30,35,0.82)]'
          }`}
        >
          <h2 id="pass-purchase-title" className="mb-[1.8rem] text-[2.2rem] font-bold text-card-title">
            이용권 구매
          </h2>
          <div className="flex flex-col gap-[1.2rem] lg:max-2xl:mt-[14px]" role="radiogroup" aria-label="이용권 선택">
            <PassProductButton
              unitCount={1}
              unitPrice={singleProduct?.price}
              singleUnitPrice={singleProduct?.price}
              selected={selectedUnitCount === 1}
              disabled={Boolean(userId) && !productsLoading && !singleProduct}
              onClick={setSelectedUnitCount}
            />
            <PassProductButton
              unitCount={3}
              unitPrice={tripleProduct?.price}
              singleUnitPrice={singleProduct?.price}
              selected={selectedUnitCount === 3}
              disabled={Boolean(userId) && !productsLoading && !tripleProduct}
              onClick={setSelectedUnitCount}
            />
          </div>

          <div className="mt-[2.4rem] lg:max-2xl:mt-[14px] border-t border-card-border pt-[1.8rem]">
            <div className="flex items-center justify-between gap-[1.2rem] text-[1.4rem]">
              <span className="text-[var(--ui-500)]">제공 이용권</span>
              <span className="font-semibold text-card-title">총 {selectedUnitCount * orderQuantity}개</span>
            </div>
            <div className="mt-[1.6rem] flex items-center justify-between gap-[1.2rem]">
              <span className="text-[1.4rem] text-[var(--ui-500)]">수량</span>
              <QuantityStepper
                value={orderQuantity}
                min={MIN_PASS_ORDER_QUANTITY}
                max={MAX_PASS_ORDER_QUANTITY}
                onDecrease={() => setOrderQuantity((prev) => Math.max(MIN_PASS_ORDER_QUANTITY, prev - 1))}
                onIncrease={() => setOrderQuantity((prev) => Math.min(MAX_PASS_ORDER_QUANTITY, prev + 1))}
              />
            </div>
            <div className="mt-[1.4rem] border-y border-card-border pt-[8px] pb-[12px]">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={couponOpen}
                aria-controls={couponOpen ? 'pay-coupon-dialog' : undefined}
                disabled={paymentBusy}
                onClick={() => setCouponOpen(true)}
                className="flex min-h-[4.4rem] w-full items-center gap-[1.2rem] rounded-[8px] bg-[color-mix(in_srgb,var(--project-accent)_14%,transparent)] px-[14px] text-left text-[1.4rem] font-semibold text-card-title transition-colors hover:bg-[color-mix(in_srgb,var(--project-accent)_21%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--project-accent)] disabled:opacity-50"
              >
                <Ticket size={20} className="shrink-0 text-[var(--project-accent)]" aria-hidden="true" />
                쿠폰 등록하기
                <ChevronRight size={16} className="ml-auto shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
              </button>
            </div>
            {selectedCouponId && discount.isError && (
              <p role="alert" className="mt-[8px] text-[1.3rem] text-[var(--negative-text)]">
                이 주문에 쿠폰을 적용하지 못했어요.{' '}
                <button type="button" className="underline" onClick={() => setSelection(undefined)}>쿠폰 해제</button>
              </p>
            )}
            {discount.isSuccess && selectedCouponId && (
              <div className="mt-[1.2rem] flex justify-between gap-[1.2rem] text-[1.4rem] text-[var(--project-accent)]">
                <span>쿠폰 할인</span><span>−{formatWon(discount.data.discountAmount)}</span>
              </div>
            )}
            <div className="mt-[1.8rem] flex items-center justify-between gap-[1.2rem]">
              <span className="text-[1.4rem] text-card-title">총 결제 금액</span>
              <span className="text-[2.8rem] font-bold tracking-[-0.03em] text-card-title">
                {productsLoading || (checkingCoupon && !discount.isError)
                  ? '확인 중…'
                  : selectedProduct
                    ? formatWon(finalAmount)
                    : '-'}
              </span>
            </div>
          </div>

          {products.isError || productUnavailable ? (
            <p role="alert" className="mt-[1.2rem] text-[1.3rem] text-[var(--negative-text)]">
              이용권 상품 정보를 불러오지 못했어요.{' '}
              <button type="button" className="underline" onClick={() => void products.refetch()}>다시 시도</button>
            </p>
          ) : null}

          {paymentError ? (
            <div
              className={`mt-[1.6rem] lg:max-2xl:mt-[14px] rounded-[1rem] border px-[1.2rem] py-[1rem] text-[1.2rem] ${
                paymentError.isCancel
                  ? 'border-[var(--ui-200)] bg-[var(--ui-50)] text-[var(--ui-600)]'
                  : 'border-[var(--negative-text)]/20 bg-[var(--negative-bg)] text-[var(--negative-text)]'
              }`}
              role="alert"
            >
              {paymentError.message}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => void checkout()}
            disabled={paymentBusy || checkingCoupon || couponOpen || productsLoading || productUnavailable}
            aria-label={paymentBusy ? '결제 처리 중' : freeCheckout ? '0원으로 이용권 받기' : '토스페이로 결제하기'}
            className={`mt-[1.8rem] flex h-[6rem] lg:max-2xl:h-[52px] w-full cursor-pointer items-center justify-center rounded-[1.2rem] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${
              'bg-white'
            }`}
          >
            {paymentBusy || freeCheckout ? (
              <span className="text-[1.5rem] font-semibold text-[#17191f]">{paymentBusy ? '처리 중…' : '0원으로 이용권 받기'}</span>
            ) : (
              <img
                src={TossPayLogoDark}
                alt="토스페이로 결제하기"
                className="h-full max-w-full object-contain"
              />
            )}
          </button>
          <p className="mt-[1rem] text-center text-[1.2rem] text-[var(--ui-500)]">
            {freeCheckout ? '쿠폰을 사용해 이용권을 받을 수 있어요.' : '토스페이로 결제할 수 있어요.'}
          </p>

          <div className="mt-[2rem] border-t border-card-border pt-[1.4rem] text-center lg:mt-auto lg:border-t-0 lg:pt-[2rem]">
            <p className="text-[1.2rem] font-medium text-[var(--ui-500)] lg:border-t lg:border-card-border lg:pt-[1.4rem]">이용 및 환불 안내</p>
          </div>
        </aside>
      </div>
      {couponOpen && (
        <CouponRegistrationDialog
          key={userId ?? 'guest'}
          signedIn={Boolean(userId)}
          authReady={isLoaded}
          ticketProductId={ticketProductId}
          coupons={usableCoupons}
          couponsLoading={coupons.isPending}
          couponsFailed={coupons.isError}
          selectedId={selectedCouponId}
          discount={discount.isSuccess ? discount.data : undefined}
          discountFailed={discount.isError}
          onSelect={selectCoupon}
          onRegistered={handleCouponRegistered}
          onRetryCoupons={() => void coupons.refetch()}
          onClose={() => setCouponOpen(false)}
        />
      )}
    </section>
  );
};

export default PayPage;
