import { isTechnologySkill } from '@apis/techstacks';
import { myInfoQueries } from '@apis/myInfo/my-info.queries';
import { useAuth } from '@clerk/clerk-react';
import { getTechDisplayName } from '@components/cards/TechStackBadges';
import { useElasticUnderline } from '@hooks/useElasticUnderline';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, Folder, Pencil, Settings, UserRound } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import ProfileSidebar from './profile-sidebar';
import './my-info-workspace.css';

const tabs = [
  { to: '/my-info', label: '프로필', icon: UserRound },
  { to: '/my-info?tab=my-projects', label: '내 프로젝트', icon: Folder },
  { to: '/my-info/bookmark', label: '북마크', icon: Bookmark },
  { to: '/my-info/setting', label: '설정', icon: Settings },
];

export default function MyInfoPage() {
  const { pathname, search } = useLocation();
  const { userId } = useAuth();
  const github = useQuery(myInfoQueries.githubConnection(userId));
  const { data, isPending: profileLoading } = useQuery(myInfoQueries.profile());
  const { data: skills, isPending: skillsLoading } = useQuery(myInfoQueries.getMyTechStacks());
  const profile = data?.result;
  const member = profile?.member;
  const githubUsername = github.data?.githubLinked ? github.data.githubUsername : null;
  const githubUrl = githubUsername ? 'https://github.com/' + encodeURIComponent(githubUsername) : undefined;
  const domains = profile?.domains ?? [];
  const techStacks = [...new Set(
    (skills?.result?.techstacks ?? [])
      .filter(isTechnologySkill)
      .map(stack => getTechDisplayName(stack.name)),
  )];
  const tab = new URLSearchParams(search).get('tab');
  const activePath = pathname === '/my-info' && (tab === 'reports' || tab === 'my-projects')
    ? '/my-info?tab=' + tab
    : pathname;
  const { navRef, indicatorRef } = useElasticUnderline(activePath);

  return (
    <section className="my-info-workspace desktop-content" aria-label="내 프로필">
      <ProfileSidebar
        member={member} domains={domains} techStacks={techStacks} githubUrl={githubUrl}
        profileLoading={profileLoading} skillsLoading={skillsLoading} fallbackName="내 프로필"
        showGithubConnect={github.isSuccess && github.data.githubLinked === false}
        onRetryGithub={github.isError ? () => void github.refetch() : undefined}
        actions={<Link className="my-info-control my-info-edit" to="/profile-edit">
          <Pencil size={16} aria-hidden="true" /> 프로필 편집
        </Link>}
      />

      <div className="my-info-main">
        <div className="my-info-tabs-scroll">
          <nav ref={navRef} className="my-info-tabs" aria-label="내 프로필 메뉴">
            {tabs.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} aria-current={activePath === to ? 'page' : undefined}>
                <Icon size={16} aria-hidden="true" />
                {label}
              </Link>
            ))}
            <span ref={indicatorRef} className="my-info-tabs-indicator" aria-hidden="true" />
          </nav>
        </div>
        <div key={pathname + (tab ? '?tab=' + tab : '')} className="my-info-page-content">
          <Outlet />
        </div>
      </div>
    </section>
  );
}
