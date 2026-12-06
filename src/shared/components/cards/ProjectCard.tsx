import CalendarIcon from '@assets/icons/calendar-clock.svg?react';
import PersonIcon from '@assets/icons/person.svg?react';
import ProfileDefaultImage from '@assets/images/Profile_dark.svg';
import BookmarkButton from '@components/common/BookmarkButton';
import DomainBadge from '@components/common/DomainBadge';
import { Clock3, Monitor } from 'lucide-react';
import type { ProjectCardData } from './card-types';
import TechStackBadges from './TechStackBadges';
import ProjectStatusBadge from './ProjectStatusBadge';
import RecruitmentProgress from './RecruitmentProgress';
import './project-card.css';

type Props = { project: ProjectCardData; saved?: boolean; onOpen?: () => void; openLabel?: string; onBookmarkChange?: (next: boolean) => void; variant: 'list' | 'grid'; showTechStacks?: boolean; showProfiles?: boolean; wideImage?: boolean; lazyImage?: boolean };
export default function ProjectCard({ project, saved = false, onOpen, openLabel, onBookmarkChange, variant, showTechStacks = true, showProfiles = false, wideImage = false, lazyImage = false }: Props) {
  const CardBody = onOpen ? 'button' : 'div';
  const actionProps = onOpen ? { type: 'button' as const, onClick: onOpen, 'aria-label': openLabel ?? project.title + ' 프로젝트 미리보기' } : {};
  return <article className={`explore-card project-card--${variant}${showProfiles ? ' project-card--profiles' : ''}${wideImage ? ' project-card--wide-image' : ''}`} data-project-id={project.id}>
          <CardBody className="explore-card-main grid [grid-template-columns:23%_minmax(0,_1fr)_19%_100px] items-center w-[100%] min-h-[145px] [padding:0_38px_0_0] text-left" {...actionProps}>
            <div className="explore-art [position:relative] grid [place-items:center] [align-self:stretch] min-h-[145px]">{project.status && <ProjectStatusBadge status={project.status} />}<img src={project.thumbnail} alt="" loading={lazyImage ? 'lazy' : undefined} decoding="async" /></div>
            <div className="explore-card-info min-w-0">{project.domain && <DomainBadge className="explore-domain" domain={project.domain} />}<div className="explore-card-heading mt-[23px] mb-[8px] flex min-w-0 flex-col items-start gap-[5px]"><h2 className="m-0 max-w-full truncate text-[16px] leading-[1.4] font-bold tracking-[-0.025em]">{project.title}</h2>{project.description && <p className="m-0 max-w-full truncate text-[13px] leading-[1.5] text-[var(--text-secondary)]">{project.description}</p>}</div></div>
            <div className="explore-members min-w-0 text-[var(--text-secondary)]">
              <div className="explore-member-line">
                <div className="explore-member-avatars hidden" aria-hidden="true">
                  {Array.from({ length: Math.min(project.memberCount.current, 2) }, (_, i) => <img key={i} src={ProfileDefaultImage} alt="" />)}
                  {project.memberCount.current > 2 && <span className="explore-member-extra">+{project.memberCount.current - 2}</span>}
                </div>
                <span><PersonIcon aria-hidden="true" />{project.memberCount.total > 0 ? `${project.memberCount.current}/${project.memberCount.total}명 모집` : '모집 인원 확인'}</span>
              </div>
              {project.memberCount.total > 0 && <RecruitmentProgress current={project.memberCount.current} total={project.memberCount.total} className="explore-progress grid gap-[3px] max-w-[165px] h-[6px] mt-[8px]" filledClassName="filled" />}
            </div>
            <div className="explore-project-footer flex items-center justify-between flex-wrap [gap:10px_18px] min-w-[0] [padding:10px_0]">{showTechStacks && <TechStackBadges stacks={project.techStacks} />}<div className="explore-project-meta flex items-center justify-end flex-wrap [gap:8px_20px] min-w-[0] [margin-left:auto] [color:var(--text-secondary)] text-[12px]" aria-label="프로젝트 진행 정보">{project.workMode && <span><Monitor aria-hidden="true" />{project.workMode}</span>}{project.duration && <span><Clock3 aria-hidden="true" />예상 {project.duration}</span>}{project.deadline.remaining !== null && <span><CalendarIcon aria-hidden="true" />{project.status === 'inProgress' ? '진행 중' : project.status === 'completed' ? '완료' : project.deadline.remaining > 0 ? `D-${project.deadline.remaining}` : project.deadline.remaining === 0 ? 'D-DAY' : '마감'}</span>}</div></div>
          </CardBody>
          {onBookmarkChange && <BookmarkButton className="explore-bookmark" aria-label={project.title} bookmarked={saved} onBookmarkChange={onBookmarkChange} />}
        </article>;
}
