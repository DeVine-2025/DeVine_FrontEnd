import { Navigate, type RouteObject } from 'react-router-dom';

export const adminRoutes: RouteObject[] = [
  {
    path: 'admin',
    lazy: async () => ({ Component: (await import('../app/admin-app')).AdminApp }),
    children: [
      { path: 'login', element: <Navigate to="/login" replace /> },
      {
        lazy: async () => {
          const [{ AdminLayout }, { AdminRouteGuard }] = await Promise.all([
            import('../layouts/admin-layout'),
            import('./admin-route-guard'),
          ]);
          return { Component: () => <AdminRouteGuard><AdminLayout /></AdminRouteGuard> };
        },
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', lazy: async () => ({ Component: (await import('../pages/dashboard/admin-dashboard-page')).default }) },
          { path: 'reports', lazy: async () => ({ Component: (await import('../pages/reports/report-list-page')).default }) },
          { path: 'reports/:reportId', lazy: async () => ({ Component: (await import('../pages/reports/report-detail-page')).default }) },
          { path: 'coupons', lazy: async () => ({ Component: (await import('../pages/coupons/coupon-list-page')).default }) },
          { path: 'coupons/new', lazy: async () => ({ Component: (await import('../pages/coupons/coupon-create-page')).default }) },
          { path: 'coupons/:couponId/edit', lazy: async () => ({ Component: (await import('../pages/coupons/coupon-create-page')).default }) },
          { path: 'users', lazy: async () => ({ Component: (await import('../pages/users/user-list-page')).default }) },
          { path: 'users/:nickname', lazy: async () => ({ Component: (await import('../pages/users/user-detail-page')).default }) },
          { path: 'payments', lazy: async () => ({ Component: (await import('../pages/payments/payment-list-page')).default }) },
          { path: 'payments/:paymentId', lazy: async () => ({ Component: (await import('../pages/payments/payment-detail-page')).default }) },
          { path: 'notices', lazy: async () => ({ Component: (await import('../pages/notices/notice-list-page')).default }) },
          { path: 'notices/new', lazy: async () => ({ Component: (await import('../pages/notices/notice-create-page')).default }) },
          { path: 'notices/:noticeId', lazy: async () => ({ Component: (await import('../pages/contents/notice-detail-page')).default }) },
          { path: 'contents', lazy: async () => ({ Component: (await import('../pages/contents/content-list-page')).default }) },
          { path: 'contents/notices/:noticeId', lazy: async () => ({ Component: (await import('../pages/contents/notice-detail-page')).default }) },
          { path: 'settings', lazy: async () => ({ Component: (await import('../pages/settings/system-setting-page')).default }) },
        ],
      },
    ],
  },
];
