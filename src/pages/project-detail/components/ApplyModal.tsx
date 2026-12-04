import { useState } from 'react';
import { cn } from '@libs/cn';

type RoleOption = { key: string; label: string };

type ApplyModalProps = {
  projectTitle: string;
  hasApplied: boolean;
  selectedRole: string | null;
  selectedRoleLabel: string;
  isRoleMenuOpen: boolean;
  isApplying: boolean;
  roleOptions: RoleOption[];
  onSelectRole: (key: string) => void;
  onToggleRoleMenu: () => void;
  onApply: (message: string) => void;
  onClose: () => void;
};

export default function ApplyModal({
  projectTitle,
  hasApplied,
  selectedRole,
  selectedRoleLabel,
  isRoleMenuOpen,
  isApplying,
  roleOptions,
  onSelectRole,
  onToggleRoleMenu,
  onApply,
  onClose,
}: ApplyModalProps) {
  const [message, setMessage] = useState('');
  const canSubmit = !!selectedRole && !isApplying && (hasApplied || (!!message.trim() && message.trim().length <= 500));
  const baseButtonStyle =
    'cursor-pointer h-[44px] w-full rounded-[12px] text-[14px] font-semibold transition-colors duration-200';

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/30 p-4">
      <div
        role="dialog" aria-modal="true" aria-labelledby="apply-project-title"
        className="relative w-full max-w-[360px] rounded-[24px] px-10 py-12 text-center shadow-[0_20px_60px_rgba(0,0,0,0.2)]"
        style={{ backgroundColor: '#212328' }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-6 right-8 cursor-pointer text-[var(--ui-400)] text-xl"
          aria-label="닫기"
        >
          ✕
        </button>
        <div className="flex flex-col gap-2 pt-3">
          <h2 id="apply-project-title"
            className="font-semibold text-[18px] leading-[24px]"
            style={{ color: '#F8F9FB' }}
          >
            [{projectTitle}]
            <br />
            {hasApplied ? '지원 역할을 변경하시겠어요?' : '에 지원하시겠어요?'}
          </h2>
          <p className="text-[13px]" style={{ color: '#9EA6BA' }}>
            {hasApplied
              ? '변경할 포지션을 선택해 주세요.'
              : '지원 후 PM이 수락 시 팀원으로 합류하게 됩니다.'}
          </p>
        </div>

        <div className="mt-6 flex flex-col items-center gap-4">
          <div className="relative w-[240px]">
            <button
              type="button"
              onClick={onToggleRoleMenu}
              className="flex h-[40px] w-full cursor-pointer items-center justify-between rounded-[12px] px-4 text-[14px]"
              style={{
                backgroundColor: '#191B1E',
                border: `1px solid ${'#41444D'}`,
                color: '#F8F9FB',
              }}
            >
              <span
                className={selectedRole ? '' : 'text-[var(--ui-400)]'}
                style={{
                  color: selectedRole ? ('#F8F9FB') : undefined,
                }}
              >
                {selectedRoleLabel}
              </span>
              <svg
                className={`h-6 w-6 transition-transform ${isRoleMenuOpen ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {isRoleMenuOpen && (
              <div
                className="absolute z-10 mt-2 w-full rounded-[12px] py-3 shadow-[0_12px_30px_rgba(0,0,0,0.12)]"
                style={{
                  backgroundColor: '#191B1E',
                  border: `1px solid ${'#41444D'}`,
                }}
              >
                {roleOptions.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => onSelectRole(option.key)}
                    className="w-full cursor-pointer px-4 py-2 text-left text-[14px]"
                    style={{
                      color: '#F8F9FB',
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!hasApplied && <label className="grid w-full gap-2 text-left text-[13px]">
            지원 메시지
            <textarea required maxLength={500} rows={4} value={message}
              onChange={event => setMessage(event.target.value)}
              className="w-full resize-y rounded-lg border border-[var(--project-control-border)] bg-[var(--surface-page)] p-3 text-[14px]"
              placeholder="지원 동기나 함께하고 싶은 이유를 적어 주세요."
            />
            <span className="text-right text-[var(--text-secondary)]">{message.length}/500</span>
          </label>}

          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => onApply(message.trim())}
            className={cn(
              baseButtonStyle,
              canSubmit
                ? 'bg-[#6654F5] text-white hover:opacity-90'
                : 'cursor-not-allowed bg-[var(--ui-100)] text-[var(--ui-400)]',
            )}
          >
            {isApplying
              ? hasApplied
                ? '수정 중...'
                : '지원 중...'
              : hasApplied
                ? '수정하기'
                : '지원하기'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className={cn(
              baseButtonStyle,
              'bg-my-tab-inactive text-[var(--ui-400)] hover:opacity-70',
            )}
          >
            나중에 하기
          </button>
        </div>
      </div>
    </div>
  );
}
