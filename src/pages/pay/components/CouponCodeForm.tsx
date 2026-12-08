import { useRegisterCouponCode } from '@apis/coupon/coupon-queries';
import axios from 'axios';
import { type FormEvent, useId, useState } from 'react';

type Feedback = { type: 'success' | 'error'; message: string } | null;

const CouponCodeForm = () => {
  const titleId = useId();
  const inputId = useId();
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState<Feedback>(null);
  const { mutate, isPending } = useRegisterCouponCode();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed || isPending) return;

    setFeedback(null);
    mutate(trimmed, {
      onSuccess: (result) => {
        setCode('');
        setFeedback({
          type: 'success',
          message:
            result.discountType === 'TICKET'
              ? `리포트 생성권 ${result.discountValue}개가 지급됐어요.`
              : `'${result.couponName}' 쿠폰이 등록됐어요.`,
        });
      },
      onError: (error) => {
        const message = axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message
          : undefined;
        setFeedback({
          type: 'error',
          message: message ?? '쿠폰을 등록하지 못했어요. 다시 시도해 주세요.',
        });
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-[2rem] border-card-border border-t pt-[1.8rem] lg:max-2xl:mt-[14px]"
      aria-labelledby={titleId}
    >
      <label id={titleId} htmlFor={inputId} className="text-[1.4rem] text-[var(--ui-500)]">
        쿠폰 코드 등록
      </label>
      <div className="mt-[1rem] flex gap-[0.8rem]">
        <input
          id={inputId}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="쿠폰 코드를 입력해 주세요"
          maxLength={20}
          autoComplete="off"
          className="h-[4.4rem] min-w-0 flex-1 rounded-[1rem] border border-card-border bg-transparent px-[1.2rem] text-[1.4rem] text-card-title uppercase outline-none placeholder:text-[var(--ui-400)] placeholder:normal-case focus:border-[#B49AFF]"
        />
        <button
          type="submit"
          disabled={!code.trim() || isPending}
          className="h-[4.4rem] shrink-0 cursor-pointer rounded-[1rem] bg-[#6654F5] px-[1.6rem] font-semibold text-[1.4rem] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? '등록 중...' : '등록'}
        </button>
      </div>
      {feedback ? (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`mt-[0.8rem] text-[1.2rem] ${
            feedback.type === 'error' ? 'text-[var(--negative-text)]' : 'text-[#B49AFF]'
          }`}
        >
          {feedback.message}
        </p>
      ) : null}
    </form>
  );
};

export default CouponCodeForm;
