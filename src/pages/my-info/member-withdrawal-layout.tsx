import BrandLogo from '@assets/images/devine-symbol.png';
import HorizonBackground from '@pages/landing/launch-ui/components/ui/horizon-background';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import './member-withdrawal-layout.css';

export const withdrawalPrimaryButton = 'h-[52px] w-full rounded-[10px] border border-transparent bg-[var(--project-accent)] text-[15px] font-semibold text-[#191824] transition-colors hover:bg-[color-mix(in_srgb,var(--project-accent)_85%,white)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--project-accent)] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/[0.035] disabled:text-[#8f92a3]';
export const withdrawalHeading = 'text-[clamp(26px,3vw,36px)] leading-[1.3] font-bold tracking-[-.04em] lg:max-2xl:text-[30px]';
export const withdrawalColumn = 'w-full max-w-[574px]';

export default function MemberWithdrawalLayout({ children, onClose, closeDisabled }: {
  children: ReactNode;
  onClose: () => void;
  closeDisabled?: boolean;
}) {
  return (
    <div className="relative isolate flex min-h-svh items-start justify-center overflow-hidden bg-[#101116] px-[20px] pb-[64px] pt-[clamp(78px,10.3svh,114px)] text-[var(--text-main)] sm:px-[24px] sm:pb-[90px]">
      <div aria-hidden="true" className="withdrawal-horizon pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-60">
        <HorizonBackground />
      </div>
      <div className="absolute inset-x-0 top-0 mx-auto flex h-[60px] max-w-[1440px] items-center px-[24px] md:px-[clamp(32px,8vw,120px)]">
        <img src={BrandLogo} alt="DeVine" className="size-[44px] object-contain" />
      </div>
      <button type="button" autoFocus aria-label="닫기" className="absolute right-[18px] top-[12px] grid size-[44px] place-items-center rounded-[10px] text-[var(--text-secondary)] hover:bg-white/5 hover:text-white disabled:opacity-50 md:right-[clamp(24px,8vw,120px)]" disabled={closeDisabled} onClick={onClose}>
        <X size={22} aria-hidden="true" />
      </button>
      {children}
    </div>
  );
}
