import type { ApiResponse } from '@apis/base/api';
import { axiosInstance } from '@apis/instance';

const memberPath = '/api/v1/members/me';

export type WithdrawalReason =
  | 'NO_USEFUL_FEATURE'
  | 'MATCHING_UNSATISFIED'
  | 'REPORT_UNSATISFIED'
  | 'USING_OTHER_SERVICE'
  | 'OTHER';

type PendingMatching = {
  matchingId: number;
  projectName: string;
  counterpartNickname: string;
  matchingType: 'APPLY' | 'PROPOSE';
  direction: 'SENT' | 'RECEIVED';
};

export type WithdrawalPreview = {
  pendingMatchings: PendingMatching[];
  pendingCount: number;
  reportCount: number;
  generatingReport: boolean;
  remainingCredits: number;
  refundableCredits: number;
  nonRefundableCredits: number;
  refundAmount: number;
  refundContactEmail: string | null;
};

export async function getWithdrawalPreview(signal: AbortSignal) {
  const { data } = await axiosInstance.get<ApiResponse<WithdrawalPreview>>(
    memberPath + '/withdrawal-preview',
    { signal },
  );
  const preview = data.result;
  if (
    !data.isSuccess ||
    !preview ||
    !Array.isArray(preview.pendingMatchings) ||
    typeof preview.generatingReport !== 'boolean' ||
    ![
      preview.pendingCount,
      preview.reportCount,
      preview.remainingCredits,
      preview.refundableCredits,
      preview.nonRefundableCredits,
      preview.refundAmount,
    ].every((value) => Number.isSafeInteger(value) && value >= 0)
  ) {
    throw new Error('탈퇴 안내를 확인할 수 없어요.');
  }
  return preview;
}

export async function cancelPendingMatchings() {
  const { data } = await axiosInstance.post<ApiResponse<{ canceledCount: number }>>(
    memberPath + '/matchings/cancel-pending',
  );
  if (!data.isSuccess) throw new Error(data.message);
}

export async function withdrawMembership({ refundContactEmail, reason }: {
  refundContactEmail: string | null;
  reason?: WithdrawalReason;
}) {
  const { data } = await axiosInstance.post<ApiResponse<{ withdrawn: boolean; refundRequested: boolean }>>(
    memberPath + '/withdrawal',
    {
      confirmed: true,
      refundRequested: refundContactEmail !== null,
      ...(refundContactEmail !== null && { refundContactEmail }),
      ...(reason && { reason }),
    },
  );
  if (!data.isSuccess || !data.result?.withdrawn) throw new Error(data.message);
  return data.result;
}
