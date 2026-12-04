import type { ApiResponse } from '@apis/base/api';
import { axiosInstance } from '@apis/instance';

export type ComplaintTargetType = 'CHAT' | 'PROJECT' | 'DEVELOPER';
export type ComplaintStatus = 'PENDING' | 'IN_REVIEW' | 'COMPLETED';

export type AdminComplaintListItem = {
  complaintId: number;
  targetType: ComplaintTargetType;
  complainantNickname: string;
  respondentNickname: string;
  createdAt: string;
  status: ComplaintStatus;
  slaExceeded: boolean;
};

export type AdminComplaintPage = {
  content: AdminComplaintListItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

type GetAdminComplaintsParams = {
  targetType?: ComplaintTargetType;
  status?: ComplaintStatus;
  fromDate?: string;
  toDate?: string;
  page: number;
  size: number;
};

export async function getAdminComplaints(params: GetAdminComplaintsParams) {
  const { data } = await axiosInstance.get<ApiResponse<AdminComplaintPage>>(
    '/admin/v1/complaints',
    { params },
  );

  return data.result;
}

export type ComplaintAction = 'WARNING' | 'DELETE' | 'SUSPEND' | 'DISMISS' | 'WITHDRAWN';

export type AdminComplaintDetail = Pick<
  AdminComplaintListItem,
  | 'complaintId'
  | 'targetType'
  | 'complainantNickname'
  | 'respondentNickname'
  | 'createdAt'
  | 'status'
> & {
  reasonCode: string;
  detail: string | null;
  content: string | null;
  respondentWithdrawn: boolean;
  respondentComplaintCount: number;
  respondentHistory: (AdminComplaintListItem & { action: ComplaintAction | null })[];
  action: ComplaintAction | null;
  resolutionReason: string | null;
  notifySummary: string | null;
  resolvedAt: string | null;
};

export type UpdateComplaintStatusRequest =
  | { status: 'PENDING' | 'IN_REVIEW'; reason?: string }
  | { status: 'COMPLETED'; action: ComplaintAction; reason: string; notifySummary: string };

export async function getAdminComplaint(complaintId: number) {
  const { data } = await axiosInstance.get<ApiResponse<AdminComplaintDetail>>(
    `/admin/v1/complaints/${complaintId}`,
  );
  return data.result;
}

export async function updateAdminComplaintStatus(
  complaintId: number,
  body: UpdateComplaintStatusRequest,
) {
  await axiosInstance.patch(`/admin/v1/complaints/${complaintId}/status`, body);
}
