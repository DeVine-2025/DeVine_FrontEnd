import type { ReactNode } from 'react';
import type { MyProfile } from '@apis/myInfo/myInfo';
import GithubIcon from '@assets/icons/github.svg?react';
import TechStackChip from '@components/common/TechStackChip';
import ImagePreview from '@components/profileDetail/ImagePreview';
import { DOMAIN_REVERSE_MAP } from '@constants/domain';
import { ArrowRight, ExternalLink, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

type Props = {
  member?: Partial<MyProfile['member']>;
  domains: string[];
  techStacks: string[];
  githubUrl?: string;
  profileLoading?: boolean;
  skillsLoading?: boolean;
  fallbackName: string;
  actions?: ReactNode;
  showGithubConnect?: boolean;
  onRetryGithub?: () => void;
};

export default function ProfileSidebar({
  member, domains, techStacks, githubUrl, profileLoading, skillsLoading, fallbackName, actions, showGithubConnect, onRetryGithub,
}: Props) {
  return (
      <aside className="my-info-hero" aria-label="프로필 정보">
        {profileLoading ? <div role="status" aria-label="프로필 정보를 불러오는 중" className="my-info-skeleton-side flex flex-col gap-[15px]"><span className="my-info-skeleton my-info-skeleton-avatar" /><span className="my-info-skeleton h-[22px] w-[110px]" /><span className="my-info-skeleton h-[14px] w-[150px]" /><span className="my-info-skeleton h-[40px] w-full rounded-full" /><span className="my-info-skeleton h-[15px] w-[90px]" /></div> : <>
        <ImagePreview isExist={Boolean(member?.imageUrl)} imageUrl={member?.imageUrl} className="my-info-avatar" alt={fallbackName + " 사진"} />
        <div className="my-info-identity">
          <h1>{member?.nickname || member?.name || fallbackName}</h1>
          {member?.body && <p className="my-info-bio">{member.body}</p>}
        </div>
        {actions}

        <div className="my-info-side-section my-info-contacts">
          {member?.address && <p><MapPin size={19} aria-hidden="true" /> {member.address}</p>}
          {githubUrl ? (
            <a href={githubUrl} target="_blank" rel="noreferrer">
              <GithubIcon aria-hidden="true" /> GitHub <ExternalLink size={15} aria-hidden="true" />
            </a>
          ) : showGithubConnect ? (
            <Link to="/my-info/setting">
              <GithubIcon aria-hidden="true" /> GitHub 연결 <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ) : onRetryGithub ? (
            <button type="button" className="my-info-control" onClick={onRetryGithub}>GitHub 연결 상태 다시 확인</button>
          ) : null}
        </div>
        </>}
        <section className="my-info-side-section">
          <h2>기술 스택</h2>
          {skillsLoading ? <div role="status" aria-label="기술 스택을 불러오는 중" className="mt-[10px] flex flex-wrap gap-[6px]"><span className="my-info-skeleton h-[30px] w-[78px]" /><span className="my-info-skeleton h-[30px] w-[88px]" /><span className="my-info-skeleton h-[30px] w-[66px]" /></div> : techStacks.length ? (
            <ul className="my-info-shared-stack-list flex flex-wrap gap-[6px] list-none">
              {techStacks.map(stack => (
                <TechStackChip key={stack} name={stack} />
              ))}
            </ul>
          ) : <p className="my-info-muted text-[15px]">등록한 기술 스택이 없어요.</p>}
        </section>
        <section className="my-info-side-section">
          <h2>관심 분야</h2>
          {profileLoading ? <div className="mt-[10px] flex gap-[6px]" aria-hidden="true"><span className="my-info-skeleton h-[26px] w-[65px]" /><span className="my-info-skeleton h-[26px] w-[80px]" /></div> : domains.length ? (
            <ul className="my-info-badges my-info-interest-list">
              {domains.map(domain => <li key={domain}>{DOMAIN_REVERSE_MAP[domain] ?? domain}</li>)}
            </ul>
          ) : <p className="my-info-muted text-[15px]">등록한 관심 분야가 없어요.</p>}
        </section>
      </aside>
  );
}
