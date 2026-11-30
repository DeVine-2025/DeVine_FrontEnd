import ArrowLeftAdminIcon from '@assets/icons/arrow-left-admin.svg?react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ADMIN_NOTICES_QUERY_KEY, getAdminNotice } from '../../apis/notice';
import { AdminPageTitle } from '../../components/common/admin-page-title';
import { AdminStatusBadge } from '../../components/common/admin-status-badge';

function formatDateTime(value: string | null) {
  if (!value) return '상시';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="border-[var(--ui-200)] border-b py-[14px] last:border-b-0">
      <dt className="Body2 text-[var(--ui-500)]">{label}</dt>
      <dd className="Body1 mt-[4px] whitespace-pre-wrap font-medium text-[var(--ui-1000)]">
        {value ?? '-'}
      </dd>
    </div>
  );
}

export default function NoticeDetailPage() {
  const { noticeId } = useParams();
  const parsedNoticeId = Number(noticeId);
  const isValidNoticeId = Number.isSafeInteger(parsedNoticeId) && parsedNoticeId > 0;
  const {
    data: notice,
    isError,
    isPending,
    refetch,
  } = useQuery({
    enabled: isValidNoticeId,
    queryKey: [...ADMIN_NOTICES_QUERY_KEY, 'detail', parsedNoticeId],
    queryFn: () => getAdminNotice(parsedNoticeId),
  });

  return (
    <section>
      <Link
        className="Body1 inline-flex cursor-pointer items-center gap-[6px] font-medium text-[1.5rem] text-[var(--ui-700)] no-underline hover:text-[var(--ui-1000)]"
        to="/admin/notices"
      >
        <ArrowLeftAdminIcon
          aria-hidden="true"
          className="[&_path]:!fill-current h-[18px] w-[18px] shrink-0"
        />
        공지사항 목록으로
      </Link>

      <AdminPageTitle className="mt-[8px]" title="공지사항 상세" />

      {!isValidNoticeId ? (
        <p className="Body1 mt-[28px] text-[var(--negative-text)]">
          올바른 공지사항 ID가 아닙니다.
        </p>
      ) : isPending ? (
        <p className="Body1 mt-[28px] text-[var(--ui-500)]">공지사항을 불러오는 중입니다.</p>
      ) : isError ? (
        <button
          className="Body1 mt-[28px] cursor-pointer font-semibold text-[#4e49ff] underline"
          onClick={() => void refetch()}
          type="button"
        >
          공지사항을 불러오지 못했습니다. 다시 시도
        </button>
      ) : notice ? (
        <div className="mt-[28px] rounded-[10px] border border-[var(--ui-200)] bg-[var(--ui-bg)] p-[24px]">
          <div className="flex flex-wrap items-center justify-between gap-[12px]">
            <h2 className="Heading3 text-[var(--ui-1000)]">{notice.title}</h2>
            <AdminStatusBadge
              status={notice.isExposed ? '노출' : '비노출'}
              tone={notice.isExposed ? 'positive' : 'neutral'}
            />
          </div>

          <dl className="mt-[20px] grid gap-x-[32px] md:grid-cols-2">
            <DetailItem label="공지 ID" value={notice.noticeId} />
            <DetailItem label="노출 상태" value={notice.displayStatus} />
            <DetailItem label="게시 시작일" value={formatDateTime(notice.displayStartAt)} />
            <DetailItem label="게시 종료일" value={formatDateTime(notice.displayEndAt)} />
            <DetailItem label="등록일" value={formatDateTime(notice.createdAt)} />
            <DetailItem label="수정일" value={formatDateTime(notice.updatedAt)} />
          </dl>

          <div className="mt-[28px] border-[var(--ui-200)] border-t pt-[24px]">
            <h3 className="Headline1 font-semibold text-[var(--ui-1000)]">내용</h3>
            <p className="Body1 mt-[12px] whitespace-pre-wrap break-words text-[var(--ui-1000)]">
              {notice.content}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
