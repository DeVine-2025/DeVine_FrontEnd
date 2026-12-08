import { registerCoupon, type CouponDiscount, type MemberCoupon } from '@apis/payment/coupons';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Check, CircleAlert, Ticket, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import couponIllustration from './coupon-illustration.png';
import './coupon-registration-dialog.css';

const codePattern = '[A-Z0-9]{4,20}';
const validCode = new RegExp('^' + codePattern + '$');
const won = (amount: number) => amount.toLocaleString('ko-KR') + '원';

type Props = {
  signedIn: boolean;
  authReady: boolean;
  ticketProductId?: number;
  coupons: MemberCoupon[];
  couponsLoading: boolean;
  couponsFailed: boolean;
  selectedId?: number;
  discount?: CouponDiscount;
  discountFailed: boolean;
  onSelect: (id?: number) => void;
  onRegistered: (coupon: MemberCoupon) => void;
  onRetryCoupons: () => void;
  onClose: () => void;
};

export default function CouponRegistrationDialog({
  signedIn, authReady, ticketProductId, coupons, couponsLoading, couponsFailed,
  selectedId, discount, discountFailed, onSelect, onRegistered, onRetryCoupons, onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const [code, setCode] = useState('');
  const registration = useMutation({
    mutationFn: registerCoupon,
    onSuccess: onRegistered,
    onSettled: () => { submitting.current = false; },
  });

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const registered = registration.data;
  const applied = registered?.memberCouponId === selectedId ? discount : undefined;
  const calculating = Boolean(registered && registered.memberCouponId === selectedId && !applied && !discountFailed);
  const title = registration.isError
    ? '쿠폰을 등록하지 못했어요'
    : applied ? '쿠폰이 적용되었어요!' : registered ? '쿠폰을 등록했어요!' : '쿠폰 등록하기';
  const errorMessage = isAxiosError<{ message?: string }>(registration.error)
    ? registration.error.response?.data?.message
    : undefined;

  useLayoutEffect(() => {
    if (registration.isSuccess) resultRef.current?.focus();
  }, [registration.isSuccess]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signedIn || !validCode.test(code) || submitting.current) return;
    submitting.current = true;
    registration.mutate(code);
  };
  const close = () => { if (!submitting.current) onClose(); };

  return (
    <dialog
      id="pay-coupon-dialog"
      ref={dialogRef}
      aria-labelledby="pay-coupon-title"
      aria-describedby="pay-coupon-description"
      className="coupon-registration-dialog fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[420px] overflow-auto rounded-[20px] border p-[20px] shadow-2xl backdrop:bg-black/65 sm:p-[24px]"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="relative">
        <button type="button" aria-label="닫기" disabled={registration.isPending} onClick={close} className="coupon-dialog-close absolute -right-[9px] -top-[9px] grid size-[38px] place-items-center rounded-[8px] disabled:opacity-50">
          <X size={19} aria-hidden="true" />
        </button>
        <header className="grid justify-items-center text-center">
          {registered ? (
            <span className="coupon-dialog-success mb-[12px] grid size-[42px] place-items-center rounded-full"><Check size={22} strokeWidth={2.5} aria-hidden="true" /></span>
          ) : registration.isError ? (
            <CircleAlert size={40} className="coupon-dialog-error mb-[12px]" aria-hidden="true" />
          ) : (
            <img src={couponIllustration} alt="" className="coupon-dialog-illustration mb-[8px] h-[90px] w-[120px] object-contain" />
          )}
          <h2 id="pay-coupon-title" ref={resultRef} tabIndex={-1} className="text-[22px] leading-tight font-bold">{title}</h2>
          <p id="pay-coupon-description" className="coupon-dialog-secondary mt-[8px] text-[13px] leading-relaxed">
            {registration.isError
              ? '코드가 올바른지, 사용 가능한 쿠폰인지 확인해 주세요.'
              : applied ? '할인된 금액이 결제 금액에 반영됐어요.'
              : registered ? (calculating ? '할인 금액을 확인하고 있어요.' : '보유 쿠폰 목록에서 확인할 수 있어요.')
              : '보유한 쿠폰 코드를 입력해 할인 혜택을 받아보세요.'}
          </p>
        </header>

        {!signedIn ? (
          <p role="status" className="coupon-dialog-secondary mt-[20px] text-center text-[14px]">
            {authReady ? '쿠폰을 등록하려면 로그인해 주세요.' : '로그인 상태를 확인하고 있어요.'}
          </p>
        ) : registered ? (
          <div className="mt-[20px] grid gap-[14px] text-[14px]" aria-live="polite">
            <div className="coupon-dialog-summary flex flex-wrap items-center gap-[8px] rounded-[10px] p-[12px]">
              <Ticket size={18} className="coupon-dialog-accent shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 break-words font-semibold">{code}</span>
              <span className="coupon-dialog-badge rounded-full px-[9px] py-[4px] text-[12px] font-semibold">{applied ? '적용 완료' : '등록 완료'}</span>
            </div>
            {applied && (
              <div className="flex flex-wrap items-baseline justify-between gap-[6px]">
                <span className="font-semibold">총 결제 금액</span>
                <span className="flex flex-wrap items-baseline gap-[7px]">
                  <del className="coupon-dialog-secondary text-[12px]">{won(applied.originalAmount)}</del>
                  <strong className="coupon-dialog-accent text-[18px]">{won(applied.finalAmount)}</strong>
                  <span className="coupon-dialog-accent text-[12px]">{won(applied.discountAmount)} 할인</span>
                </span>
              </div>
            )}
            {discountFailed && registered.memberCouponId === selectedId && <p className="coupon-dialog-error" role="alert">쿠폰은 등록됐지만 이번 주문에 할인을 적용하지 못했어요.</p>}
            <button type="button" className="coupon-dialog-primary min-h-[46px] rounded-[10px] font-semibold" disabled={calculating} onClick={close}>확인</button>
          </div>
        ) : (
          <>
            <form className="mt-[22px] grid gap-[8px]" onSubmit={submit}>
              <label className="sr-only" htmlFor="pay-coupon-code">쿠폰 코드</label>
              <div className="coupon-dialog-field flex min-h-[46px] items-center gap-[10px] rounded-[10px] border px-[12px]" data-invalid={registration.isError}>
                <Ticket size={18} className="coupon-dialog-accent shrink-0" aria-hidden="true" />
                <input
                  id="pay-coupon-code"
                  aria-describedby={registration.isError ? 'pay-coupon-error' : 'pay-coupon-code-hint'}
                  aria-invalid={registration.isError}
                  className="min-w-0 flex-1 bg-transparent py-[10px] text-[14px] outline-none"
                  placeholder="쿠폰 코드를 입력하세요."
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 20));
                    if (registration.isError) registration.reset();
                  }}
                  autoFocus
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  pattern={codePattern}
                  minLength={4}
                  disabled={registration.isPending}
                  required
                />
              </div>
              {registration.isError
                ? <p id="pay-coupon-error" className="coupon-dialog-error text-[12px]" role="alert">{errorMessage || '쿠폰을 등록하지 못했어요. 잠시 후 다시 시도해 주세요.'}</p>
                : <p id="pay-coupon-code-hint" className="coupon-dialog-secondary text-[12px]">영문 대문자와 숫자 4~20자</p>}
              <button type="submit" className="coupon-dialog-primary mt-[6px] min-h-[48px] rounded-[10px] text-[14px] font-semibold" disabled={!validCode.test(code) || registration.isPending}>
                {registration.isPending ? '등록 중…' : '등록하기'}
              </button>
            </form>
            {couponsLoading && <p className="coupon-dialog-secondary mt-[12px] text-[12px]" role="status">보유 쿠폰을 불러오는 중이에요.</p>}
            {couponsFailed && <button type="button" className="coupon-dialog-accent mt-[12px] text-[13px] underline" onClick={onRetryCoupons}>보유 쿠폰 다시 불러오기</button>}
            {(coupons.length > 0 || selectedId) && (
              <label className="mt-[14px] grid gap-[6px] text-[13px] font-semibold">
                적용할 쿠폰
                <select className="coupon-dialog-field w-full rounded-[8px] border px-[10px] py-[8px]" value={selectedId ?? ''} disabled={registration.isPending} onChange={(event) => onSelect(event.target.value ? Number(event.target.value) : undefined)}>
                  <option value="">쿠폰 사용 안 함</option>
                  {coupons.map((coupon) => (
                    <option key={coupon.memberCouponId} value={coupon.memberCouponId} disabled={coupon.applicableTicketProductId != null && coupon.applicableTicketProductId !== ticketProductId}>
                      {coupon.couponName}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
