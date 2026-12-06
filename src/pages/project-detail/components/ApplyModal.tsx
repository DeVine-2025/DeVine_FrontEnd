import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Send, X } from 'lucide-react';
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

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--project-accent)]';
const control = 'rounded-[10px] border border-[var(--project-control-border)] bg-[var(--surface-page)] text-[14px] text-[var(--text-main)]';
const action = 'flex min-h-[44px] cursor-pointer items-center justify-center gap-[8px] rounded-[10px] px-[16px] text-[14px] font-semibold motion-safe:transition-colors';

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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [message, setMessage] = useState('');
  const content = message.trim();
  const canSubmit = !!selectedRole && !isApplying && (hasApplied || (!!content && content.length <= 500));

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={id + '-title'}
      aria-describedby={id + '-description'}
      onCancel={(event) => { event.preventDefault(); if (!isApplying) onClose(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[460px] overflow-y-auto rounded-[18px] border border-[var(--project-control-border)] bg-[var(--surface-card)] p-0 text-left text-[var(--text-main)] shadow-2xl backdrop:bg-black/60"
    >
      <form onSubmit={(event) => { event.preventDefault(); if (canSubmit) onApply(content); }}>
        <header className="relative px-[24px] pt-[24px] pb-[20px] max-sm:px-[18px]">
          <span className="inline-flex size-[38px] items-center justify-center rounded-[10px] bg-[var(--surface-badge)] text-[var(--project-accent)]">
            <Send size={17} aria-hidden="true" />
          </span>
          <button type="button" onClick={onClose} disabled={isApplying} aria-label="닫기"
            className={cn(focus, 'absolute top-[18px] right-[18px] grid size-[38px] cursor-pointer place-items-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--surface-badge)] hover:text-[var(--text-main)] disabled:cursor-not-allowed')}>
            <X size={18} aria-hidden="true" />
          </button>
          <h2 id={id + '-title'} className="mt-[12px] text-[22px] leading-tight font-semibold tracking-tight">
            {hasApplied ? '지원 포지션 변경' : '프로젝트 지원'}
          </h2>
          <p className="mt-[6px] text-[15px] font-medium [overflow-wrap:anywhere]">{projectTitle}</p>
          <p id={id + '-description'} className="mt-[5px] text-[13px] leading-relaxed text-[var(--text-secondary)]">
            {hasApplied ? '변경할 포지션을 선택해 주세요.' : 'PM이 지원을 수락하면 팀원으로 합류하게 돼요.'}
          </p>
        </header>

        <div className="grid gap-[16px] border-t border-[var(--project-divider)] px-[24px] py-[20px] max-sm:px-[18px]">
          <div className="relative grid gap-[7px]">
            <span id={id + '-role-label'} className="text-[13px] font-semibold">지원 포지션</span>
            <button type="button" onClick={onToggleRoleMenu} disabled={isApplying}
              aria-expanded={isRoleMenuOpen} aria-controls={isRoleMenuOpen ? id + '-roles' : undefined}
              aria-labelledby={id + '-role-label ' + id + '-role-value'}
              className={cn(control, focus, 'flex min-h-[44px] w-full cursor-pointer items-center justify-between px-[12px] hover:border-[var(--project-border-hover)]')}>
              <span id={id + '-role-value'} className={selectedRole ? undefined : 'text-[var(--text-secondary)]'}>
                {selectedRole ? selectedRoleLabel : '포지션을 선택해 주세요'}
              </span>
              <ChevronDown size={16} aria-hidden="true" className={cn('motion-safe:transition-transform', isRoleMenuOpen && 'rotate-180')} />
            </button>
            {isRoleMenuOpen && (
              <div id={id + '-roles'} className="absolute inset-x-0 top-full z-10 mt-[5px] max-h-[176px] overflow-y-auto rounded-[10px] border border-[var(--project-control-border)] bg-[var(--surface-card)] p-[4px] shadow-xl">
                {roleOptions.map((option) => (
                  <button key={option.key} type="button" onClick={() => onSelectRole(option.key)} aria-pressed={selectedRole === option.key}
                    className={cn(focus, 'flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-[8px] rounded-[6px] px-[10px] text-left text-[14px] hover:bg-[var(--surface-badge)]', selectedRole === option.key && 'bg-[var(--surface-badge)] text-[var(--project-accent)]')}>
                    {option.label}
                    {selectedRole === option.key && <Check size={16} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!hasApplied && (
            <div className="grid gap-[7px]">
              <label htmlFor={id + '-message'} className="text-[13px] font-semibold">지원 메시지</label>
              <textarea id={id + '-message'} required maxLength={500} rows={4} value={message}
                onChange={(event) => setMessage(event.target.value)} readOnly={isApplying}
                aria-describedby={id + '-count'}
                className={cn(control, focus, 'w-full resize-y px-[12px] py-[10px] leading-relaxed placeholder:text-[var(--text-secondary)]')}
                placeholder="지원 동기나 함께하고 싶은 이유를 적어 주세요."
              />
              <span id={id + '-count'} className="text-right text-[12px] text-[var(--text-secondary)] tabular-nums">{message.length} / 500</span>
            </div>
          )}
        </div>

        <footer className="flex flex-wrap justify-end gap-[8px] border-t border-[var(--project-divider)] px-[24px] py-[16px] max-sm:px-[18px]">
          <button type="button" onClick={onClose} disabled={isApplying}
            className={cn(action, focus, 'border border-[var(--project-control-border)] hover:bg-[var(--surface-badge)] disabled:opacity-60')}>
            취소
          </button>
          <button type="submit" disabled={!canSubmit}
            className={cn(action, focus, 'flex-1 bg-[var(--project-accent)] text-[var(--surface-page)] hover:brightness-110 sm:flex-none disabled:cursor-not-allowed disabled:bg-[var(--surface-badge)] disabled:text-[var(--text-secondary)] disabled:brightness-100')}>
            {isApplying ? (hasApplied ? '변경 중…' : '지원 중…') : (hasApplied ? '변경하기' : '지원하기')}
            {!isApplying && <ArrowRight size={16} aria-hidden="true" />}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
