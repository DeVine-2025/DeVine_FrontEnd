import Pagination from '@components/common/Pagination';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ADMIN_NOTICES_QUERY_KEY, type AdminNotice, getAdminNotices } from '../../apis/notice';
import { AdminListLayout } from '../../components/common/admin-list-layout';
import { AdminStatusBadge } from '../../components/common/admin-status-badge';
import { AdminTable, type AdminTableColumn } from '../../components/common/admin-table';

const PAGE_SIZE = 10;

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

export default function NoticeListPage() {
  const [page, setPage] = useState(1);
  const {
    data: noticePage,
    isError: isNoticesError,
    isPending: isNoticesPending,
    refetch: refetchNotices,
  } = useQuery({
    queryKey: [...ADMIN_NOTICES_QUERY_KEY, page, PAGE_SIZE],
    queryFn: () => getAdminNotices({ page, size: PAGE_SIZE }),
  });

  const columns: AdminTableColumn<AdminNotice>[] = [
    {
      id: 'noticeId',
      header: '공지 ID',
      width: '10%',
      cell: (notice) => notice.noticeId,
    },
    {
      id: 'title',
      header: '제목',
      width: '30%',
      align: 'left',
      cell: (notice) => notice.title,
    },
    {
      id: 'displayPeriod',
      header: '게시 기간',
      width: '28%',
      cell: (notice) =>
        notice.displayStartAt || notice.displayEndAt
          ? `${formatDateTime(notice.displayStartAt)} ~ ${formatDateTime(notice.displayEndAt)}`
          : '상시 노출',
    },
    {
      id: 'createdAt',
      header: '등록일',
      width: '17%',
      cell: (notice) => <time dateTime={notice.createdAt}>{formatDateTime(notice.createdAt)}</time>,
    },
    {
      id: 'displayStatus',
      header: '노출 상태',
      width: '15%',
      cell: (notice) => (
        <AdminStatusBadge
          status={notice.isExposed ? '노출' : '비노출'}
          tone={notice.isExposed ? 'positive' : 'neutral'}
        />
      ),
    },
  ];

  const notices = noticePage?.content ?? [];
  const emptyMessage = isNoticesPending
    ? '공지사항을 불러오는 중입니다.'
    : isNoticesError
      ? '공지사항을 불러오지 못했습니다.'
      : undefined;

  return (
    <AdminListLayout
      actions={
        <Link
          className="Body1 inline-flex items-center justify-center rounded-[8px] bg-[#4e49ff] px-[12px] py-[8px] font-normal text-white no-underline transition-opacity hover:opacity-90"
          to="/admin/notices/new"
        >
          공지사항 등록
        </Link>
      }
      footer={
        <Pagination
          maxButtons={5}
          onChange={setPage}
          page={page}
          totalPages={noticePage?.totalPages ?? 0}
        />
      }
      title="공지사항 관리"
    >
      <AdminTable
        ariaLabel="공지사항 목록"
        columns={columns}
        data={notices}
        emptyMessage={
          isNoticesError ? (
            <button
              className="cursor-pointer font-semibold text-[#4e49ff] underline"
              onClick={() => void refetchNotices()}
              type="button"
            >
              {emptyMessage} 다시 시도
            </button>
          ) : (
            emptyMessage
          )
        }
        getRowHref={(notice) => `/admin/notices/${notice.noticeId}`}
        getRowKey={(notice) => notice.noticeId}
      />
    </AdminListLayout>
  );
}
