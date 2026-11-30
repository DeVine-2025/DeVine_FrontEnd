import ArrowLeftAdminIcon from '@assets/icons/arrow-left-admin.svg?react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import dayjs from 'dayjs';
import { type FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  type AdminComplaintDetail,
  type ComplaintAction,
  type ComplaintStatus,
  getAdminComplaint,
  type UpdateComplaintStatusRequest,
  updateAdminComplaintStatus,
} from '../../apis/complaint';
import { ADMIN_DASHBOARD_QUERY_KEY } from '../../apis/dashboard';
import { ADMIN_PROJECTS_QUERY_KEY } from '../../apis/project';
import { AdminPageTitle } from '../../components/common/admin-page-title';

const STATUS = { PENDING: '대기', IN_REVIEW: '검토 중', COMPLETED: '처리 완료' };
const TARGET = { CHAT: '채팅', PROJECT: '프로젝트', DEVELOPER: '개발자' };
const ACTION: Record<ComplaintAction, string> = {
  WARNING: '경고',
  DELETE: '삭제',
  SUSPEND: '정지',
  DISMISS: '기각',
  WITHDRAWN: '대상 탈퇴로 종료',
};
const REASON: Record<string, string> = {
  ABUSE: '욕설·비방',
  SPAM: '스팸',
  FRAUD: '사기',
  SEXUAL_HARASSMENT: '성희롱',
  FALSE_INFORMATION: '허위 정보',
  PRIVACY_VIOLATION: '개인정보 침해',
  ETC: '기타',
};
const CARD = 'rounded-[10px] border border-[var(--ui-200)] bg-[var(--ui-bg)] p-[24px]';
const FIELD =
  'Body1 mt-[8px] block w-full rounded-[5px] border border-[var(--ui-200)] bg-[var(--ui-bg)] p-[12px] font-normal';
const TITLE = 'Headline1 mb-[16px] font-semibold';

function ComplaintForm({ report }: { report: AdminComplaintDetail }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [status, setStatus] = useState(report.status);
  const [action, setAction] = useState<ComplaintAction | ''>(
    report.respondentWithdrawn ? 'WITHDRAWN' : (report.action ?? ''),
  );
  const [reason, setReason] = useState(report.resolutionReason ?? '');
  const [summary, setSummary] = useState(report.notifySummary ?? '');
  const save = useMutation({
    mutationFn: (body: UpdateComplaintStatusRequest) =>
      updateAdminComplaintStatus(report.complaintId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'complaints'] });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'members'] });
      void queryClient.invalidateQueries({ queryKey: ADMIN_PROJECTS_QUERY_KEY });
      navigate('/admin/reports');
    },
  });
  const complete = status === 'COMPLETED';
  const actions = (Object.keys(ACTION) as ComplaintAction[]).filter((item) =>
    report.respondentWithdrawn
      ? item === 'WITHDRAWN'
      : item !== 'WITHDRAWN' && (item !== 'DELETE' || report.targetType !== 'DEVELOPER'),
  );
  const changed =
    status !== report.status ||
    reason.trim() !== (report.resolutionReason ?? '') ||
    (complete && (action !== report.action || summary.trim() !== (report.notifySummary ?? '')));
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.isPending || !changed) return;
    let body: UpdateComplaintStatusRequest;
    if (status === 'COMPLETED') {
      if (!action || !actions.includes(action) || !reason.trim() || !summary.trim()) return;
      body = { status, action, reason: reason.trim(), notifySummary: summary.trim() };
    } else {
      body = { status, reason: reason.trim() || undefined };
    }
    if (
      report.status === 'COMPLETED' &&
      !window.confirm('이미 처리한 신고입니다. 변경 사항을 저장할까요?')
    )
      return;
    save.mutate(body);
  }
  return (
    <form className={CARD} onSubmit={submit}>
      <fieldset className="flex flex-col gap-[20px]" disabled={save.isPending}>
        <label className="Headline1 font-semibold">
          처리 상태
          <select
            className={FIELD}
            value={status}
            onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
          >
            {Object.entries(STATUS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {complete && (
          <label className="Headline1 font-semibold">
            세부 액션
            <select
              required
              className={FIELD}
              value={action}
              onChange={(e) => setAction(e.target.value as ComplaintAction)}
            >
              <option value="">선택해주세요</option>
              {actions.map((item) => (
                <option key={item} value={item}>
                  {ACTION[item]}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="Headline1 font-semibold">
          내부 처리 사유
          <textarea
            className={FIELD}
            rows={4}
            required={complete}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        {complete && (
          <label className="Headline1 font-semibold">
            통보용 사유 요약
            <textarea
              className={FIELD}
              rows={3}
              required
              maxLength={500}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="신고자와 피신고자에게 전달됩니다. 신고자를 식별할 정보와 제재 내용은 제외해주세요."
            />
          </label>
        )}
        {save.isError && (
          <p role="alert" className="Body1 text-[var(--negative-text)]">
            {(axios.isAxiosError(save.error) && save.error.response?.data?.message) ||
              '신고 처리 상태를 저장하지 못했습니다.'}
          </p>
        )}
        <button
          className="Heading2 h-[52px] rounded-[12px] bg-[#4e49ff] text-white disabled:opacity-50"
          type="submit"
          disabled={!changed || (complete && (!action || !reason.trim() || !summary.trim()))}
        >
          {save.isPending ? '저장 중…' : '저장'}
        </button>
      </fieldset>
    </form>
  );
}

export default function ReportDetailPage() {
  const { reportId } = useParams();
  const id = Number(reportId);
  const validId = Number.isSafeInteger(id) && id > 0;
  const { data, isError, isPending, refetch } = useQuery({
    queryKey: ['admin', 'complaints', 'detail', id],
    queryFn: () => getAdminComplaint(id),
    enabled: validId,
  });
  return (
    <section>
      <Link
        className="Body1 inline-flex items-center gap-[6px] text-[var(--ui-700)]"
        to="/admin/reports"
      >
        <ArrowLeftAdminIcon aria-hidden="true" className="size-[18px]" /> 신고 목록으로
      </Link>
      <AdminPageTitle className="mt-[8px]" title="신고 상세/처리" />
      {!validId ? (
        <p>올바르지 않은 신고 ID입니다.</p>
      ) : isError ? (
        <p role="alert">
          신고를 불러오지 못했습니다.{' '}
          <button type="button" className="underline" onClick={() => void refetch()}>
            다시 조회
          </button>
        </p>
      ) : isPending ? (
        <p>신고를 불러오는 중입니다.</p>
      ) : (
        <div className="mt-[28px] grid items-start gap-[24px] lg:grid-cols-2">
          <div className="grid gap-[24px]">
            <div className={CARD}>
              <h2 className={TITLE}>신고 정보</h2>
              <dl className="Body1 grid grid-cols-[auto_1fr] gap-x-[16px] gap-y-[8px]">
                <dt>신고 ID</dt>
                <dd>{data.complaintId}</dd>
                <dt>유형</dt>
                <dd>{TARGET[data.targetType]}</dd>
                <dt>신고자</dt>
                <dd>{data.complainantNickname}</dd>
                <dt>피신고자</dt>
                <dd>
                  {data.respondentNickname}
                  {data.respondentWithdrawn && ' (탈퇴)'}
                </dd>
                <dt>접수일시</dt>
                <dd>{dayjs(data.createdAt).format('YYYY-MM-DD HH:mm')}</dd>
                <dt>신고 사유</dt>
                <dd>{REASON[data.reasonCode] ?? data.reasonCode}</dd>
                <dt>상세 내용</dt>
                <dd className="whitespace-pre-wrap break-words">{data.detail || '미작성'}</dd>
                {data.resolvedAt && (
                  <>
                    <dt>처리일시</dt>
                    <dd>{dayjs(data.resolvedAt).format('YYYY-MM-DD HH:mm')}</dd>
                  </>
                )}
              </dl>
            </div>
            <div className={CARD}>
              <h2 className={TITLE}>관련 콘텐츠 원문</h2>
              <p className="Body1 whitespace-pre-wrap break-words">
                {data.content || '표시할 콘텐츠가 없습니다.'}
              </p>
            </div>
            <div className={CARD}>
              <h2 className={TITLE}>피신고자 신고·제재 이력</h2>
              <p>누적 신고 {data.respondentComplaintCount.toLocaleString('ko-KR')}건</p>
              <ul className="Body1 mt-[12px] grid gap-[8px]">
                {data.respondentHistory.map((entry) => (
                  <li key={entry.complaintId}>
                    <Link className="underline" to={`/admin/reports/${entry.complaintId}`}>
                      #{entry.complaintId} · {TARGET[entry.targetType]} · {STATUS[entry.status]}
                      {entry.action && ` · ${ACTION[entry.action]}`}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <ComplaintForm key={data.complaintId} report={data} />
        </div>
      )}
    </section>
  );
}
