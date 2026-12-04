import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import ProfileDefaultDark from '@assets/images/Profile_dark.svg';
import BookmarkButton from '@components/common/BookmarkButton';
import type { DeveloperSearchContentDto } from '@t/profileCard.types';
import { ROLE_LABEL, ROLE_PRIORITY } from '@t/member';
import TechStackChip from '@components/common/TechStackChip';
import PositionBadge from './PositionBadge';
import './developer-card.css';

type Props = {
  developer: DeveloperSearchContentDto;
  bookmarked: boolean;
  pending: boolean;
  onBookmarkChange?: (next: boolean) => void;
  onOpen?: () => void;
  roleLabel?: string;
  showProfileLink?: boolean;
  variant: 'list' | 'grid';
};

export default function DeveloperCard({ developer, bookmarked, pending, onBookmarkChange, onOpen, roleLabel, showProfileLink = true, variant }: Props) {
  const { member } = developer;
  const techstacks = developer.techstacks ?? [];
  const [skillsOpen, setSkillsOpen] = useState(false);
  const skillsId = useId();
  const roleCodes = techstacks.filter(stack => stack.genre == null).map(stack => stack.name);
  const role = developer.positions?.[0] ?? (developer.positions === undefined ? ROLE_PRIORITY.find(code => roleCodes.includes(code)) : undefined) ?? 'DEVELOPER';
  const skills = [...new Set(techstacks.filter(stack => stack.genre != null).map(stack => stack.name))];

  return <article className={`developer-explore-card developer-card--${variant}`} data-nickname={member.nickname}>
    <div className="developer-card-identity">
      <img className="developer-explore-avatar" src={member.imageUrl || ProfileDefaultDark} alt="" width="80" height="80" />
      <div className="developer-card-person min-w-0 pt-[4px]">
        <PositionBadge position={roleLabel ?? ROLE_LABEL[role]} />
        <h2>{showProfileLink ? <Link className="developer-card-profile-link" to={`/developer-detail/${encodeURIComponent(member.nickname)}`} onClick={onOpen ? event => { event.preventDefault(); onOpen(); } : undefined} aria-label={`${member.nickname} 프로필 보기`}>{member.nickname}</Link> : member.nickname}</h2>
        <div className="developer-card-introduction"><p>{member.body?.trim() || '아직 작성된 소개가 없어요.'}</p></div>
      </div>
    </div>
    {onBookmarkChange && <BookmarkButton className="developer-explore-bookmark" aria-label={member.nickname} bookmarked={bookmarked} pending={pending} onBookmarkChange={onBookmarkChange} />}

    <div className="developer-card-footer">
      <div className="developer-card-skills" aria-label="보유 기술 스택">
        {skills.length ? <>
          <ul id={skillsId} className="m-0 flex min-w-0 list-none flex-wrap gap-[8px] p-0">{(skillsOpen ? skills : skills.slice(0, 3)).map(name => <TechStackChip key={name} name={name} />)}</ul>
          {skills.length > 3 && <button type="button" className="developer-card-skills-more" aria-expanded={skillsOpen} aria-controls={skillsId} aria-label={skillsOpen ? '추가 기술 스택 접기' : `추가 기술 스택 ${skills.length - 3}개 보기`} onClick={() => setSkillsOpen(open => !open)}>{skillsOpen ? '접기' : `+${skills.length - 3}`}</button>}
        </> : <p className="developer-card-skills-empty">등록된 기술 스택이 없어요.</p>}
      </div>
    </div>
  </article>;
}
