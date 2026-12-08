import { cancelPendingMatchings, getWithdrawalPreview, withdrawMembership, type WithdrawalReason } from '@apis/myInfo/member-withdrawal';
import { useAuth } from '@clerk/clerk-react';
import { useAuthStore } from '@store/auth';
import { useMutation, useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import MemberWithdrawalLayout, { withdrawalColumn, withdrawalHeading, withdrawalPrimaryButton } from './member-withdrawal-layout';
import { DeletedInformationStep, FinalConfirmationStep, PendingWithdrawalStep, RemainingCreditsStep, type RefundChoice } from './member-withdrawal-steps';

type Step = 'pending' | 'notice' | 'refund' | 'confirm';
const headings: Record<Step, string> = {
  pending: '대기 건을 확인해 주세요.',
  notice: '02 삭제되는 정보',
  refund: '남은 생성권',
  confirm: '최종 확인',
};
const previousButton = 'h-[52px] rounded-[10px] border border-white/45 text-[16px] font-semibold hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--project-accent)] disabled:opacity-50';

export default function MemberWithdrawalDialog({ onClose }: { onClose: () => void }) {
  const { userId } = useAuth();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const submittingRef = useRef(false);
  const titleId = useId();
  const [step, setStep] = useState<Exclude<Step, 'pending'>>('notice');
  const [passedPending, setPassedPending] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [refundChoice, setRefundChoice] = useState<RefundChoice>();
  const [refundEmail, setRefundEmail] = useState<string>();
  const [emailError, setEmailError] = useState('');
  const [reason, setReason] = useState<WithdrawalReason>();
  const [pendingNotice, setPendingNotice] = useState('');
  const preview = useQuery({
    queryKey: ['withdrawal-preview', userId],
    queryFn: ({ signal }) => getWithdrawalPreview(signal),
    enabled: Boolean(userId),
    gcTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    retry: false,
  });
  const cancelPending = useMutation({
    mutationFn: cancelPendingMatchings,
    onSuccess: async () => {
      setPassedPending(true);
      setStep('notice');
      await preview.refetch();
    },
  });
  const withdrawal = useMutation({
    mutationFn: withdrawMembership,
    onSuccess: ({ refundRequested }) => {
      useAuthStore.getState().clearRole();
      navigate('/account/withdrawal-complete', { replace: true, state: { refundRequested } });
    },
    onError: async (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        setStep('notice');
        setConfirmed(false);
        setRefundChoice(undefined);
        setRefundEmail(undefined);
        setEmailError('');
        setPendingNotice('대기 중인 지원·제안이 생겼어요. 목록을 확인해 주세요.');
        await preview.refetch();
      }
    },
    onSettled: () => { submittingRef.current = false; },
  });

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const data = preview.isSuccess ? preview.data : undefined;
  const hasPending = Boolean(data && (data.pendingCount > 0 || data.pendingMatchings.length > 0));
  const hasCredits = (data?.remainingCredits ?? 0) > 0;
  const steps: Step[] = [];
  if (hasPending || passedPending) steps.push('pending');
  steps.push('notice');
  if (hasCredits) steps.push('refund');
  steps.push('confirm');
  const activeStep = hasPending ? 'pending' : step === 'refund' && !hasCredits ? 'confirm' : step;
  const currentIndex = steps.indexOf(activeStep);
  const busy = cancelPending.isPending || withdrawal.isPending || withdrawal.isSuccess;
  const blocked = busy || preview.isFetching;
  const email = refundEmail ?? data?.refundContactEmail ?? '';
  const canRequestRefund = (data?.refundableCredits ?? 0) > 0;
  const wantsRefund = canRequestRefund && refundChoice === 'refund';
  const canSubmit = Boolean(data && confirmed && !blocked);

  useLayoutEffect(() => {
    stepHeadingRef.current?.focus({ preventScroll: true });
    if (dialogRef.current) dialogRef.current.scrollTop = 0;
  }, [activeStep, Boolean(data)]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!data || blocked || hasPending || submittingRef.current) return;

    if (activeStep === 'notice') {
      setStep(hasCredits ? 'refund' : 'confirm');
      return;
    }
    if (activeStep === 'refund') {
      if (canRequestRefund && !refundChoice) return;
      if (wantsRefund) {
        const input = event.currentTarget.elements.namedItem('refundContactEmail');
        if (!(input instanceof HTMLInputElement) || !input.validity.valid) {
          setEmailError(email.trim() ? '올바른 이메일 주소를 입력해 주세요.' : '환불 연락 이메일을 입력해 주세요.');
          if (input instanceof HTMLInputElement) input.focus();
          return;
        }
      }
      setEmailError('');
      setStep('confirm');
      return;
    }
    if (activeStep === 'confirm' && canSubmit) {
      submittingRef.current = true;
      withdrawal.mutate({ refundContactEmail: wantsRefund ? email.trim() : null, reason });
    }
  };

  const goBack = () => {
    setConfirmed(false);
    withdrawal.reset();
    setStep(activeStep === 'confirm' && hasCredits ? 'refund' : 'notice');
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto border-0 bg-[#101116] p-0 text-[var(--text-main)]"
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}
    >
      <MemberWithdrawalLayout onClose={onClose} closeDisabled={busy}>
        <section className={withdrawalColumn}>
          <header className="mb-[26px] grid gap-[14px] sm:mb-[30px]">
            <div className="flex items-center justify-between gap-[8px]">
              <h2 id={titleId} className="text-[16px] font-semibold text-[var(--project-accent)]">회원탈퇴</h2>
              {data && <span className="text-[16px] text-[var(--text-secondary)] tabular-nums">{String(currentIndex + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span>}
            </div>
            {data && (
              <ol className="flex gap-[6px]" aria-label="회원탈퇴 진행 단계">
                {steps.map((item, index) => (
                  <li key={item} aria-current={index === currentIndex ? 'step' : undefined} className="relative h-[7px] flex-1 overflow-hidden rounded-full bg-white/15">
                    <span aria-hidden="true" className={'absolute inset-0 origin-left rounded-full bg-[var(--project-accent)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out ' + (index <= currentIndex ? 'scale-x-100' : 'scale-x-0')} />
                    <span className="sr-only">{headings[item]}</span>
                  </li>
                ))}
              </ol>
            )}
          </header>
          {preview.isPending && <p role="status" className="text-[16px]">탈퇴 안내를 불러오고 있어요.</p>}
          {preview.isError && (
            <div className="flex flex-wrap items-center gap-[12px] text-[16px]">
              <p role="alert">탈퇴 안내를 불러오지 못했어요.</p>
              <button type="button" className="my-info-control" disabled={preview.isFetching} onClick={() => void preview.refetch()}>다시 시도</button>
            </div>
          )}
          {data && (
            <form noValidate className="grid gap-[26px] text-[16px]" onSubmit={submit}>
              <div key={activeStep} className="grid gap-[18px] motion-safe:animate-[withdrawal-step-enter_350ms_ease-out_both]">
                <h3 ref={stepHeadingRef} tabIndex={-1} className={withdrawalHeading}>
                  {activeStep === 'refund' ? '남은 생성권이 ' + data.remainingCredits + '개 있어요.' : headings[activeStep]}
                </h3>
                {activeStep === 'pending' && (
                  <PendingWithdrawalStep data={data} notice={pendingNotice} canceling={cancelPending.isPending} disabled={blocked} failed={cancelPending.isError} onCancelAll={() => { if (!blocked) cancelPending.mutate(); }} />
                )}
                {activeStep === 'notice' && <DeletedInformationStep reportCount={data.reportCount} generatingReport={data.generatingReport} />}
                {activeStep === 'refund' && (
                  <RemainingCreditsStep data={data} choice={refundChoice} email={email} emailError={emailError} disabled={blocked}
                    onChoice={(value) => { setRefundChoice(value); setEmailError(''); }}
                    onEmail={(value) => { setRefundEmail(value); setEmailError(''); }} />
                )}
                {activeStep === 'confirm' && (
                  <FinalConfirmationStep reason={reason} confirmed={confirmed} busy={busy} failed={withdrawal.isError} onReason={setReason} onConfirm={setConfirmed} />
                )}
              </div>
              <div className={'grid gap-[14px] ' + (activeStep === 'refund' || activeStep === 'confirm' ? 'grid-cols-2' : '')}>
                {(activeStep === 'refund' || activeStep === 'confirm') && <button type="button" className={previousButton} disabled={blocked} onClick={goBack}>이전</button>}
                {activeStep === 'confirm' ? (
                  <button type="submit" className={withdrawalPrimaryButton} disabled={!canSubmit}>{withdrawal.isPending ? '탈퇴 처리 중…' : '탈퇴하기'}</button>
                ) : activeStep === 'pending' ? (
                  <button type="button" className={previousButton} disabled={busy} onClick={onClose}>나중에 하기</button>
                ) : (
                  <button type="submit" className={withdrawalPrimaryButton} disabled={blocked || (activeStep === 'refund' && canRequestRefund && !refundChoice)}>다음</button>
                )}
              </div>
            </form>
          )}
        </section>
      </MemberWithdrawalLayout>
    </dialog>
  );
}
