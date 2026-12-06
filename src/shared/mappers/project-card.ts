import { mapApiProjectStatus, type ProjectCardData } from '@components/cards/card-types';
import { DOMAIN_OPTIONS, DOMAIN_REVERSE_MAP, type Domain } from '@constants/domain';
import defaultImage from '@assets/images/devine-symbol.png';
import type { ProjectItem } from '@t/project/api';

export type ExploreProject = ProjectCardData & { tags: string[]; recruiting: string; introduction: string };
export function mapApiProject(item: ProjectItem): ExploreProject {
  const positions = item.positions ?? item.recruitments ?? [];
  const domain = DOMAIN_REVERSE_MAP[item.category ?? ''] ?? item.categoryName;
  const status = mapApiProjectStatus(item.status);
  return { id: String(item.projectId), title: item.title, thumbnail: item.thumbnailUrl || item.imageUrls?.[0] || defaultImage,
    domain: DOMAIN_OPTIONS.find(option => option === domain) as Domain | undefined ?? null,
    memberCount: { current: positions.reduce((sum, position) => sum + (position.currentCount ?? 0), 0), total: positions.reduce((sum, position) => sum + (position.count ?? 0), 0) },
    deadline: { remaining: typeof item.daysUntilDeadline === 'number' ? item.daysUntilDeadline : null, date: item.recruitmentDeadline ?? '' }, status,
    description: item.summary?.trim() ?? '', introduction: '', tags: [], recruiting: positions.map(position => position.positionName).filter(Boolean).join(' · '),
    techStacks: positions.flatMap(position => (position.techStacks ?? []).map(stack => stack.techStackName ?? stack.techStack ?? '').filter(Boolean)),
    duration: item.durationRangeName ?? (item.durationMonths ? `${item.durationMonths}개월` : ''), workMode: item.modeName ?? '' };
}
