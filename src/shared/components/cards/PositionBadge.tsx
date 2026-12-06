const POSITION_LABELS: Record<string, string> = {
  'Frontend Developer': '프론트엔드',
  'Backend Developer': '백엔드',
  FRONTEND: '프론트엔드',
  BACKEND: '백엔드',
  INFRA: '인프라',
  '인프라': '인프라',
  '프론트엔드': '프론트엔드',
  '백엔드': '백엔드',
};

export default function PositionBadge({ position }: { position: string }) {
  const label = POSITION_LABELS[position];
  return label ? <span className="position-badge inline-flex min-h-[24px] items-center rounded-[6px] border border-[color:color-mix(in_srgb,var(--project-accent)_30%,transparent)] bg-[color-mix(in_srgb,var(--project-accent)_10%,var(--surface-filter))] px-[8px] py-[2px] text-[11px] leading-[1.4] font-semibold text-[var(--project-accent)]">{label}</span> : null;
}
