import type { WithdrawalPreview, WithdrawalReason } from '@apis/myInfo/member-withdrawal';
import { Check, CreditCard, FileText, Folder, Info, MessageCircle, ShieldCheck, Ticket, TriangleAlert, UserRound, UsersRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { withdrawalHeading } from './member-withdrawal-layout';

export type RefundChoice = 'refund' | 'skip';

const panel = 'rounded-[13px] border border-[var(--project-control-border)] bg-[var(--surface-card)]/35';
const muted = 'text-[var(--text-secondary)]';
const infoLine = 'flex items-start gap-[10px] text-[14px] leading-relaxed ' + muted;
const choiceRow = 'flex cursor-pointer items-center gap-[18px] rounded-[10px] border border-[var(--project-control-border)] px-[18px] transition-colors has-checked:border-[var(--project-accent)] has-checked:bg-[var(--project-accent)]/10 has-disabled:cursor-default';
const radio = 'size-[21px] shrink-0 accent-[var(--project-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--project-accent)]';
const reasons: { value: WithdrawalReason; label: string }[] = [
  { value: 'NO_USEFUL_FEATURE', label: '쓸 기능이 없어요' },
  { value: 'MATCHING_UNSATISFIED', label: '원하는 매칭이 안 돼요' },
  { value: 'REPORT_UNSATISFIED', label: '리포트가 기대와 달라요' },
  { value: 'USING_OTHER_SERVICE', label: '다른 서비스를 써요' },
  { value: 'OTHER', label: '기타' },
];
const deletedItems = [
  { label: '프로필', Icon: UserRound },
  { label: '프로젝트', Icon: Folder },
  { label: '리포트', Icon: FileText },
  { label: '보낸 채팅 메시지', Icon: MessageCircle },
  { label: '쿠폰', Icon: Ticket },
];

export function PendingWithdrawalStep({ data, notice, canceling, disabled, failed, onCancelAll }: {
  data: WithdrawalPreview;
  notice: string;
  canceling: boolean;
  disabled: boolean;
  failed: boolean;
  onCancelAll: () => void;
}) {
  return (
    <>
      <p className={muted}>대기 중인 지원·제안이 있어요. 탈퇴하려면 먼저 모두 취소해야 해요.</p>
      <section aria-label="대기 중인 지원·제안" className={panel + ' grid gap-[14px] p-[18px] sm:p-[22px]'}>
        <div className="flex flex-wrap items-center justify-between gap-[10px]">
          <h4 className="text-[17px] font-semibold">대기 중인 지원·제안 <span className="text-[var(--project-accent)]">{data.pendingCount}건</span></h4>
          <button type="button" className="min-h-[42px] rounded-[10px] border border-[var(--project-accent)] px-[14px] font-semibold text-[var(--project-accent)] hover:bg-white/5 disabled:opacity-50" disabled={disabled} onClick={onCancelAll}>
            {canceling ? '취소 중…' : '모두 취소'}
          </button>
        </div>
        <ul className="max-h-[280px] divide-y divide-[var(--project-divider)] overflow-y-auto border-y border-[var(--project-divider)]">
          {data.pendingMatchings.map((item) => {
            const action = (item.direction === 'SENT' ? '보낸 ' : '받은 ') + (item.matchingType === 'APPLY' ? '지원' : '제안');
            return (
              <li key={item.matchingId} className="flex items-center gap-[12px] py-[13px] sm:gap-[16px]">
                <span className="grid size-[46px] shrink-0 place-items-center rounded-[10px] bg-[var(--surface-badge)] text-[var(--project-accent)]"><UsersRound size={22} aria-hidden="true" /></span>
                <div className="min-w-0 flex-1 wrap-anywhere">
                  <p className="font-semibold">{item.projectName}</p>
                  <p className={'mt-[2px] text-[13px] ' + muted}>{item.counterpartNickname} · {action}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--surface-badge)] px-[8px] py-[4px] text-[12px] text-[var(--project-accent)]">처리 대기</span>
              </li>
            );
          })}
        </ul>
        <p className={infoLine + ' rounded-[9px] bg-[var(--surface-badge)]/70 p-[12px]'}><Info size={17} className="mt-[2px] shrink-0" aria-hidden="true" />취소하면 상대방에게 알림이 전송돼요.</p>
        {notice && <p role="status" className={muted}>{notice}</p>}
        {failed && <p role="alert" className="text-[var(--form-error)]">대기 중인 지원·제안을 취소하지 못했어요. 다시 시도해 주세요.</p>}
      </section>
    </>
  );
}

export function DeletedInformationStep({ reportCount, generatingReport }: Pick<WithdrawalPreview, 'reportCount' | 'generatingReport'>) {
  return (
    <>
      <p className={'leading-relaxed ' + muted}>
        탈퇴하면 프로필, 프로젝트, 리포트 {reportCount}개, 보낸 채팅 메시지와 쿠폰이 삭제되며 복구할 수 없어요.
        결제·환불 기록과 매칭 이력은 익명으로 보관됩니다.
      </p>
      <section aria-label="삭제되는 정보 목록" className={panel + ' px-[22px] py-[16px]'}>
        <h4 className="pb-[12px] text-[17px] font-semibold">삭제되는 정보</h4>
        <ul className="divide-y divide-[var(--project-divider)] border-t border-[var(--project-divider)]">
          {deletedItems.map(({ label, Icon }) => (
            <li key={label} className="flex min-h-[51px] items-center gap-[22px] px-[14px] font-semibold">
              <Icon size={22} strokeWidth={1.65} className="shrink-0" aria-hidden="true" />{label}
            </li>
          ))}
        </ul>
      </section>
      <div className="flex items-center gap-[16px] rounded-[12px] bg-[var(--project-accent)]/10 px-[20px] py-[16px] sm:gap-[22px] sm:px-[26px]">
        <ShieldCheck size={32} strokeWidth={1.7} className="shrink-0 text-[var(--project-accent)]" aria-hidden="true" />
        <div className="border-l border-white/20 pl-[16px] sm:pl-[22px]">
          <h4 className="font-semibold">보관되는 정보</h4>
          <p className={'mt-[3px] text-[14px] leading-relaxed ' + muted}>결제·환불 기록과 매칭 이력은 서비스 운영을 위해 익명으로 보관됩니다.</p>
        </div>
      </div>
      {generatingReport && (
        <p className={infoLine}><Info size={17} className="mt-[2px] shrink-0" aria-hidden="true" />생성 중인 리포트가 있어요. 탈퇴하면 결과를 받을 수 없고 사용한 생성권은 복구되지 않아요.</p>
      )}
    </>
  );
}

export function RemainingCreditsStep({ data, choice, email, emailError, disabled, onChoice, onEmail }: {
  data: WithdrawalPreview;
  choice?: RefundChoice;
  email: string;
  emailError: string;
  disabled: boolean;
  onChoice: (value: RefundChoice) => void;
  onEmail: (value: string) => void;
}) {
  const refundable = data.refundableCredits > 0;
  return (
    <>
      <p className={muted}>탈퇴하기 전에 남은 리포트 생성권을 확인해 주세요.</p>
      <dl className={panel + ' divide-y divide-[var(--project-divider)] px-[20px] py-[7px] sm:px-[26px]'}>
        <div className="flex justify-between gap-[12px] py-[13px]"><dt className={muted}>환불 가능</dt><dd className="font-semibold">{data.refundableCredits}개</dd></div>
        <div className="flex justify-between gap-[12px] py-[13px]"><dt className={muted}>환불 불가</dt><dd className="font-semibold">{data.nonRefundableCredits}개</dd></div>
        {refundable && <div className="flex justify-between gap-[12px] py-[13px]"><dt className={muted}>환불 예정 금액</dt><dd className="text-[19px] font-bold tabular-nums">{data.refundAmount.toLocaleString('ko-KR')}원</dd></div>}
      </dl>
      <p className={infoLine}><Info size={17} className="mt-[2px] shrink-0" aria-hidden="true" />유효기간이 지났거나 무상으로 받은 생성권은 환불되지 않아요.</p>
      {refundable ? (
        <fieldset className="grid gap-[10px]" disabled={disabled}>
          <legend className="sr-only">환불 방법</legend>
          <label className={choiceRow + ' min-h-[74px] py-[12px]'}>
            <input type="radio" className={radio} name="withdrawal-refund" checked={choice === 'refund'} onChange={() => onChoice('refund')} />
            <span><strong className="block">환불 신청</strong><span className={'text-[14px] ' + muted}>결제한 수단으로 3영업일 안에 돌려드려요.</span></span>
          </label>
          <label className={choiceRow + ' min-h-[74px] py-[12px]'}>
            <input type="radio" className={radio} name="withdrawal-refund" checked={choice === 'skip'} onChange={() => onChoice('skip')} />
            <span><strong className="block">환불 없이 탈퇴</strong><span className={'text-[14px] ' + muted}>남은 생성권은 사라지고 따로 보상되지 않아요.</span></span>
          </label>
        </fieldset>
      ) : (
        <div className="flex items-center gap-[14px] rounded-[11px] bg-[var(--surface-card)] px-[18px] py-[14px]">
          <Info size={23} className="shrink-0 text-[var(--project-accent)]" aria-hidden="true" />
          <div><p className="font-semibold">환불 가능한 생성권이 없어요.</p><p className={'mt-[2px] text-[14px] ' + muted}>탈퇴하면 남은 생성권은 삭제돼요.</p></div>
        </div>
      )}
      {refundable && choice === 'refund' && (
        <div className="grid gap-[7px] border-t border-[var(--project-divider)] pt-[16px]">
          <label htmlFor="withdrawal-refund-email" className="font-medium">환불 연락 이메일</label>
          <input
            id="withdrawal-refund-email"
            name="refundContactEmail"
            type="email"
            required
            maxLength={255}
            value={email}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? 'withdrawal-email-error withdrawal-email-hint' : 'withdrawal-email-hint'}
            className="min-h-[46px] w-full rounded-[9px] border border-[var(--project-control-border)] bg-[var(--surface-card)]/55 px-[16px] outline-none focus:border-[var(--project-accent)] aria-invalid:border-[var(--form-error)]"
            disabled={disabled}
            onChange={(event) => onEmail(event.target.value)}
          />
          {emailError && <p id="withdrawal-email-error" role="alert" className="text-[var(--form-error)]">{emailError}</p>}
          <p id="withdrawal-email-hint" className={infoLine}><Info size={17} className="mt-[2px] shrink-0" aria-hidden="true" />환불 관련 연락을 위해 환불이 끝날 때까지만 보관하고, 끝나면 지워요.</p>
        </div>
      )}
      {refundable && <p className={infoLine}><Info size={17} className="mt-[2px] shrink-0" aria-hidden="true" />환불을 신청해도 탈퇴는 바로 처리돼요.</p>}
    </>
  );
}

export function FinalConfirmationStep({ reason, confirmed, busy, failed, onReason, onConfirm }: {
  reason?: WithdrawalReason;
  confirmed: boolean;
  busy: boolean;
  failed: boolean;
  onReason: (value?: WithdrawalReason) => void;
  onConfirm: (checked: boolean) => void;
}) {
  return (
    <>
      <p className={muted}>아래 내용을 확인한 후 탈퇴를 진행해 주세요.</p>
      <div className="flex items-start gap-[16px] rounded-[12px] border border-[var(--project-accent)]/40 bg-[var(--project-accent)]/8 px-[18px] py-[15px]">
        <TriangleAlert size={26} className="mt-[2px] shrink-0 text-[var(--project-accent)]" aria-hidden="true" />
        <div><p className="font-semibold text-[var(--project-accent)]">탈퇴 후 삭제된 정보는 복구할 수 없어요.</p><p className={'mt-[4px] text-[14px] ' + muted}>프로필, 프로젝트, 리포트, 보낸 채팅 메시지와 쿠폰이 삭제됩니다.</p></div>
      </div>
      <fieldset className="grid gap-[6px]" disabled={busy}>
        <legend className="text-[19px] font-semibold">탈퇴 사유 <span className={'text-[15px] font-normal ' + muted}>(선택)</span></legend>
        <p className={'mb-[6px] ' + muted}>더 나은 DeVine을 만드는 데 참고할게요.</p>
        {reasons.map(({ value, label }) => (
          <label key={value} className={choiceRow + ' min-h-[46px]'}>
            <input type="radio" className={radio} name="withdrawal-reason" checked={reason === value} onChange={() => onReason(value)} />
            <span className="font-medium">{label}</span>
          </label>
        ))}
        {reason && <button type="button" className={'justify-self-end text-[13px] underline ' + muted} onClick={() => onReason()}>선택 해제</button>}
      </fieldset>
      <div className="border-t border-[var(--project-divider)] pt-[16px]">
        <label className="flex min-h-[55px] cursor-pointer items-center gap-[14px] rounded-[10px] border border-[var(--project-control-border)] bg-[var(--surface-card)] px-[18px] font-semibold">
          <input type="checkbox" className={radio + ' rounded'} checked={confirmed} disabled={busy} onChange={(event) => onConfirm(event.target.checked)} />
          <span>안내를 확인했고 탈퇴합니다. <span className="font-normal">(필수)</span></span>
        </label>
      </div>
      {failed && <p role="alert" className="text-[var(--form-error)]">탈퇴를 완료하지 못했어요. 다시 시도해 주세요.</p>}
    </>
  );
}

export function WithdrawalCompleteStep({ refundRequested, children }: { refundRequested: boolean; children: ReactNode }) {
  return (
    <section className="grid justify-items-center gap-[16px] text-center text-[16px]">
      <span className="mb-[10px] grid size-[88px] place-items-center rounded-full border border-[var(--project-accent)]/65 bg-[var(--project-accent)]/15 text-[var(--project-accent)]">
        <Check size={42} strokeWidth={2.6} aria-hidden="true" />
      </span>
      <h1 className={withdrawalHeading}>탈퇴가 완료됐어요.</h1>
      <p className={muted}>그동안 DeVine을 이용해 주셔서 감사합니다.</p>
      {refundRequested && (
        <div className={panel + ' mt-[12px] flex w-full items-center gap-[16px] px-[20px] py-[16px] text-left'}>
          <CreditCard size={24} className="shrink-0 text-[var(--project-accent)]" aria-hidden="true" />
          <div><p className="font-semibold">환불 안내</p><p className={'mt-[3px] text-[14px] ' + muted}>환불은 3영업일 안에 결제한 수단으로 처리돼요.</p></div>
        </div>
      )}
      <p className={'mt-[10px] text-[14px] ' + muted}>문의 <a className="break-all text-[var(--project-accent)] underline" href="mailto:projectdevine2025@gmail.com">projectdevine2025@gmail.com</a></p>
      {children}
    </section>
  );
}
