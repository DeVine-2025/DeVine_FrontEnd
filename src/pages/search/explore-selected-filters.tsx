import { X } from 'lucide-react';

type SelectedFilter = { id: string; label: string; group: string; onRemove: () => void };

export default function ExploreSelectedFilters({ items, onClear }: { items: SelectedFilter[]; onClear: () => void }) {
  if (!items.length) return null;
  return <div className="explore-selected-filters mt-[14px] flex flex-wrap items-center gap-[8px]" role="group" aria-label="적용된 필터">
    <span className="mr-[4px] text-[12px] text-[var(--text-secondary)]">선택한 조건</span>
    {items.map(item => <button key={item.id} className="explore-selected-chip inline-flex min-h-[30px] cursor-pointer items-center gap-[8px] rounded-[6px] border border-[color:color-mix(in_srgb,var(--project-accent)_24%,var(--surface-badge))] bg-[color-mix(in_srgb,var(--project-accent)_7%,var(--surface-filter))] px-[9px] py-[5px] text-[12px] leading-[1.4] text-[var(--text-main)] hover:border-[var(--project-accent)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--project-accent)]" type="button" aria-label={`${item.group}: ${item.label} 조건 해제`} onClick={item.onRemove}><span>{item.label}</span><X className="shrink-0 text-[var(--text-secondary)]" size={12} aria-hidden="true" /></button>)}
    <button className="explore-selected-clear min-h-[30px] cursor-pointer border-0 bg-transparent px-[8px] py-[5px] text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--project-accent)]" type="button" onClick={onClear}>조건 초기화</button>
  </div>;
}
