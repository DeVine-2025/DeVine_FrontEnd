import type { ApiResponse } from '@apis/base/api';
import { axiosInstance } from '@apis/instance';

export const ADMIN_DASHBOARD_QUERY_KEY = ['admin', 'dashboard'] as const;

type AdminDashboard = {
  pendingComplaintCount: number | null;
  couponUsageRate: number | null;
  todayPaymentCount: number | null;
};

export async function getAdminDashboard() {
  const { data } = await axiosInstance.get<ApiResponse<AdminDashboard>>('/admin/v1/dashboard');
  return data.result;
}
