import { formatTechstackLabel } from '@apis/techstacks';
import { ExploreTechIcon, getTechDisplayName } from '@components/cards/TechStackBadges';
import { Layers, X } from 'lucide-react';

type TechStackChipProps = { name: string; onRemove?: () => void; disabled?: boolean };

export default function TechStackChip({ name, onRemove, disabled = false }: TechStackChipProps) {
  const label = getTechDisplayName(formatTechstackLabel(name));
  return <li className="tech-stack-chip inline-flex min-h-[30px] items-center gap-[6px] rounded-[7px] border border-[var(--project-divider)] bg-[var(--surface-filter)] py-[2px] pr-[5px] pl-[8px] text-[12px] font-[550] text-[var(--text-main)]">
    <span className="tech-stack-chip-icon grid size-[14px] place-items-center text-[var(--text-secondary)] [&_img]:size-full [&_img]:object-contain [&:has(img)>svg]:hidden" aria-hidden="true"><ExploreTechIcon name={name} /><Layers size={13} /></span>
    <span>{label}</span>
    {onRemove && <button className="grid size-[24px] place-items-center rounded-[5px] bg-transparent text-[var(--text-secondary)] enabled:hover:text-[var(--project-accent)] disabled:opacity-50" type="button" aria-label={`${label} 삭제`} disabled={disabled} onClick={onRemove}><X size={13} aria-hidden="true" /></button>}
  </li>;
}
