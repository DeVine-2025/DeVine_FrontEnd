import { useAuth } from '@clerk/clerk-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import MemberWithdrawalLayout, { withdrawalColumn, withdrawalPrimaryButton } from './member-withdrawal-layout';
import { WithdrawalCompleteStep } from './member-withdrawal-steps';

export default function MemberWithdrawalCompletePage() {
  const { state } = useLocation();
  const { signOut, isSignedIn, isLoaded } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const finish = useMutation({
    mutationFn: async () => {
      if (isSignedIn) await signOut();
    },
    onSuccess: () => {
      queryClient.clear();
      navigate('/', { replace: true });
    },
  });

  if (typeof state?.refundRequested !== 'boolean') return <Navigate to="/" replace />;

  const goHome = () => { if (isLoaded && !finish.isPending) finish.mutate(); };
  return (
    <main>
      <MemberWithdrawalLayout onClose={goHome} closeDisabled={!isLoaded || finish.isPending}>
        <div className={withdrawalColumn + ' pt-[clamp(48px,10svh,112px)] motion-safe:animate-[withdrawal-step-enter_350ms_ease-out_both]'}>
          <WithdrawalCompleteStep refundRequested={state.refundRequested}>
            {finish.isError && <p role="alert">로그인 세션을 종료하지 못했어요. 다시 시도해 주세요.</p>}
            <button type="button" className={withdrawalPrimaryButton + ' mt-[12px]'} disabled={!isLoaded || finish.isPending} onClick={goHome}>
              {finish.isPending ? '이동 중…' : '홈으로'}
            </button>
          </WithdrawalCompleteStep>
        </div>
      </MemberWithdrawalLayout>
    </main>
  );
}
