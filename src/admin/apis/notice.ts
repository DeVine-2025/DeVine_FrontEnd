import { axiosInstance } from '@apis/instance';

export const ADMIN_NOTICES_QUERY_KEY = ['admin', 'notices'] as const;

export type AdminNotice = {
  noticeId: number;
  title: string;
  content: string;
  displayStartAt: string | null;
  displayEndAt: string | null;
  isExposed: boolean;
  displayStatus: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminNoticePage = {
  content: AdminNotice[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

export type CreateAdminNoticeRequest = {
  title: string;
  content: string;
  displayStartAt?: string;
  displayEndAt?: string;
  isExposed: boolean;
};

type ApiResponse<T> = {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
};

export async function getAdminNotices({
  page,
  size,
}: {
  page: number;
  size: number;
}): Promise<AdminNoticePage> {
  const { data } = await axiosInstance.get<ApiResponse<AdminNoticePage>>('/admin/v1/notices', {
    params: { page, size },
  });

  return data.result;
}

export async function createAdminNotice(request: CreateAdminNoticeRequest): Promise<AdminNotice> {
  const { data } = await axiosInstance.post<ApiResponse<AdminNotice>>('/admin/v1/notices', request);

  return data.result;
}

export async function getAdminNotice(noticeId: number): Promise<AdminNotice> {
  const { data } = await axiosInstance.get<ApiResponse<AdminNotice>>(
    `/admin/v1/notices/${noticeId}`,
  );

  return data.result;
}
