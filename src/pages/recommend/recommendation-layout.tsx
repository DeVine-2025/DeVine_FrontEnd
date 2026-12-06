import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import RecommendationProjects from './recommendation-projects';
import ExploreTabs from '../search/explore-tabs';
import RecommendationDevelopers from './recommendation-developers';
import './recommendation.css';
import './recommendation-explore.css';

export default function RecommendationLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === '/recommend/project' || pathname === '/recommend/developer') {
      sessionStorage.setItem('recommend-last-tab', pathname);
    }
  }, [pathname]);

  if (pathname === '/recommend' || pathname === '/recommend/') {
    const lastTab = sessionStorage.getItem('recommend-last-tab');
    return <Navigate to={lastTab === '/recommend/developer' ? lastTab : '/recommend/project'} replace />;
  }
  const isDeveloperTab = pathname.endsWith('/developer');
  return (
    <section className="recommendation-page desktop-content">
      <header className="mt-[4px] mb-[18px]">
        <h1 className="m-0 mb-[3px] text-[26px] leading-[1.3] font-[750] tracking-[-0.04em]">추천</h1>
        <p className="m-0 text-[var(--text-secondary)]">{isDeveloperTab ? '내 프로젝트에 함께할 개발자를 찾아보세요.' : '나에게 맞는 프로젝트를 찾아보세요.'}</p>
      </header>
      <ExploreTabs mode="recommend" />
      {isDeveloperTab ? <RecommendationDevelopers /> : <RecommendationProjects />}
    </section>
  );
}
