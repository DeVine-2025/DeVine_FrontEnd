import { useEffect, useId, useRef, useState } from 'react';
import ChevronIcon from '@assets/icons/chevron-down.svg?react';
import './sort-menu.css';

type SortOption = { value: string; label: string };
type SortMenuProps = { value: string; onChange: (value: string) => void; options: readonly SortOption[]; label?: string };

export default function SortMenu({ value, onChange, options, label = '정렬' }: SortMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const selectedLabel = options.find(option => option.value === value)?.label ?? '';

  useEffect(() => {
    if (!open) return;
    const onOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); triggerRef.current?.focus(); }
    };
    document.addEventListener('pointerdown', onOutsideClick);
    document.addEventListener('keydown', onEscape);
    return () => { document.removeEventListener('pointerdown', onOutsideClick); document.removeEventListener('keydown', onEscape); };
  }, [open]);

  return <div ref={containerRef} className="shared-sort relative">
    <button ref={triggerRef} type="button" className="shared-sort-trigger flex min-w-[98px] h-[var(--project-control-height)] cursor-pointer items-center justify-between gap-[12px] rounded-[8px] border border-[var(--project-divider)] bg-[color-mix(in_srgb,var(--surface-input)_50%,var(--surface-page))] px-[12px] text-[12px] text-[var(--text-main)] [&_svg]:size-[14px]" aria-label={`${label}: ${selectedLabel}`} aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(current => !current)}>
      {selectedLabel}<ChevronIcon aria-hidden="true" />
    </button>
    {open && <div id={menuId} className="shared-sort-menu absolute top-[calc(100%+7px)] right-0 z-[20] min-w-[170px] rounded-[10px] border border-[var(--project-divider)] bg-[color-mix(in_srgb,var(--surface-card)_85%,var(--surface-page))] p-[5px]" role="group" aria-label={`${label} 방식`}>
      {options.map(option => <button className="flex w-full cursor-pointer items-center justify-between gap-[16px] rounded-[6px] border-0 bg-transparent px-[12px] py-[10px] text-left text-[12px] text-[var(--text-secondary)]" type="button" key={option.value} aria-pressed={option.value === value} onClick={() => { onChange(option.value); setOpen(false); triggerRef.current?.focus(); }}>{option.label}{option.value === value && <span aria-hidden="true">✓</span>}</button>)}
    </div>}
  </div>;
}
