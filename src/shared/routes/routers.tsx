import { adminRoutes } from '@admin/routes/admin-router';
import { BookmarkAnimationContext } from '@components/common/bookmark-animation-context';
import ProtectedRoute from '@components/protected-route';
import RootLayout from '@layouts/root-layout';
import AppliedPage from '../../pages/matching/applied/applied-page';
import CompletedPage from '../../pages/matching/completed/completed-page';
import DeveloperSearchPage from '../../pages/search/developer/developer-search-page';
import DeveloperSuggestPage from '../../pages/developer-detail/developer-suggest-page';
import InProgressPage from '../../pages/matching/in-progress/in-progress-page';
import LoginPage from '../../pages/login/login-page';
import LegacyHomePage from '../../pages/main/legacy-home-page';
import MatchingPage from '../../pages/matching/matching-page';
import MyDeveloperPage from '../../pages/my-project/developer/my-developer-page';
import MyInfoBookMarkPage from '../../pages/my-info/my-info-bookmark';
import MyInfoPage from '../../pages/my-info/my-info-page';
import MyInfoSettingPage from '../../pages/my-info/my-info-setting';
import MyPMPage from '../../pages/my-project/pm/my-pm-page';
import MyProjectPage from '../../pages/my-project/my-project-page';
import PmPage from '../../pages/matching/pm/pm-page';
import ProjectSearchPage from '../../pages/search/project/project-search-page';
import ProposedPage from '../../pages/matching/proposed/proposed-page';
import ReportMainPage from '../../pages/report/report-main-page';
import SearchPage from '../../pages/search/search-page';
import ServicePage from '../../pages/landing/service-page';
import SignupPage from '../../pages/signup/signup-page';
import SsoCallbackPage from '../../pages/auth/sso-callback-page';
import TermsPage from '../../pages/terms/terms-page';
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import HomePage from '../../pages/home/home-page';
import AgreementList from '../../pages/signup/AgreementList';
import AuthLoadingScreen from '@components/common/AuthLoadingScreen';

function HomeEntry() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return null;
  return isSignedIn ? <HomePage /> : <Navigate to="/service" replace />;
}

export const router = createBrowserRouter([
  ...adminRoutes,
  ...(import.meta.env.DEV ? [{ path: '/auth-loading-preview', element: <AuthLoadingScreen message="로그인하고 있어요." /> }] : []),
  ...(import.meta.env.DEV ? [{
    path: '/signup-preview',
    element: <Outlet context={{ setNavLocked: () => {}, setLogoClickHandler: () => {}, onboardingIncomplete: false, openOnboardingModal: () => {} }} />,
    children: [{ index: true, element: <AgreementList preview loginProvider="github" onConfirm={() => {}} /> }],
  }] : []),
  {
    path: '/service',
    element: <ServicePage />,
  },
  {
    path: '/account/withdrawal-complete',
    lazy: async () => ({ Component: (await import('../../pages/my-info/member-withdrawal-complete-page')).default }),
  },
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomeEntry /> },
      { path: 'home', element: <HomePage /> },
      {
        path: 'home-original',
        element: (
          <BookmarkAnimationContext.Provider value={false}>
            <LegacyHomePage />
          </BookmarkAnimationContext.Provider>
        ),
      },
      { path: 'signup', element: <SignupPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'sso-callback', element: <SsoCallbackPage /> },
      { path: 'terms/:termsId', element: <TermsPage /> },
      { path: 'pay', lazy: async () => ({ Component: (await import('../../pages/pay/pay-page')).default }) },
      { path: 'project/:projectId', lazy: async () => ({ Component: (await import('../../pages/project-detail/project-detail-page')).default }) },
      { path: 'search/projects', lazy: async () => ({ Component: (await import('../../pages/search/project/project-explore-page')).default }) },
      { path: 'search/developers', lazy: async () => ({ Component: (await import('../../pages/search/developer/developer-explore-page')).default }) },
      {
        path: 'search',
        element: <SearchPage />,
        children: [
          { index: true, element: <Navigate to="project" replace /> },
          { path: 'project', element: <ProjectSearchPage /> },
          { path: 'developer', element: <DeveloperSearchPage /> },
        ],
      },

      {
        path: 'recommend',
        lazy: async () => ({ Component: (await import('../../pages/recommend/recommendation-layout')).default }),
        children: [
          { index: true, element: <Navigate to="project" replace /> },
          { path: 'project' },
          { path: 'developer' },
        ],
      },

      {
        path: 'my-project',
        element: <MyProjectPage />,
        children: [
          { index: true, element: <Navigate to="pm" replace /> },
          { path: 'pm', element: <MyPMPage /> },
          { path: 'dev', element: <MyDeveloperPage /> },
        ],
      },

      {
        path: 'report',
        element: <ReportMainPage />,
        children: [
          { index: true, lazy: async () => ({ Component: (await import('../../pages/report/report-page')).default }) },
          {
            path: 'create',
            lazy: async () => {
              const { default: ReportCreatePage } = await import('../../pages/report/report-create-page');
              return { Component: () => <ProtectedRoute><ReportCreatePage /></ProtectedRoute> };
            },
          },
          { path: 'loading', lazy: async () => ({ Component: (await import('../../pages/report/report-loading-page')).default }) },
          { path: 'result', lazy: async () => ({ Component: (await import('../../pages/report/report-result-page')).default }) },
          { path: 'detail/:reportId', lazy: async () => ({ Component: (await import('../../pages/report/report-detail-page')).default }) },
        ],
      },

      {
        element: <ProtectedRoute />,
        children: [
          {
            path: 'matching',
            element: <MatchingPage />,
            children: [
              { path: 'applied', element: <AppliedPage /> },
              { path: 'in-progress', element: <InProgressPage /> },
              { path: 'completed', element: <CompletedPage /> },
              { path: 'proposed', element: <ProposedPage /> },
              { path: 'pm', element: <PmPage /> },
            ],
          },

          { path: 'project/create', lazy: async () => ({ Component: (await import('../../pages/project-create/project-create-page')).default }) },
          { path: 'project/create/complete', lazy: async () => ({ Component: (await import('../../pages/project-create/project-create-complete-page')).default }) },

          { path: 'developer-detail/:memberNick', lazy: async () => ({ Component: (await import('../../pages/developer-detail/developer-detail-page')).default }) },
          { path: 'developer-detail/:memberNick/suggest', element: <DeveloperSuggestPage /> },
          {
            path: 'my-info',
            element: <MyInfoPage />,
            children: [
              { index: true, lazy: async () => ({ Component: (await import('../../pages/my-info/my-info-profile')).default }) },
              { path: 'setting', element: <MyInfoSettingPage /> },
              { path: 'bookmark', element: <MyInfoBookMarkPage embedded /> },
            ],
          },
          { path: 'profile-edit', lazy: async () => ({ Component: (await import('../../pages/my-info/my-info-profile-edit')).default }) },
          { path: 'bookmark', element: <MyInfoBookMarkPage /> },
        ],
      },
    ],
  },
]);
