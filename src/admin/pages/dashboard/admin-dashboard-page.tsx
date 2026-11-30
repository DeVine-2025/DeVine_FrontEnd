import { useQuery } from '@tanstack/react-query';
import { ADMIN_DASHBOARD_QUERY_KEY, getAdminDashboard } from '../../apis/dashboard';
import { AdminHighlightCard } from '../../components/common/admin-highlight-card';
import { AdminPageTitle } from '../../components/common/admin-page-title';

export default function AdminDashboardPage() {
  const { data, isError, isPending, refetch } = useQuery({
    queryKey: ADMIN_DASHBOARD_QUERY_KEY,
    queryFn: getAdminDashboard,
  });
  const cards = [
    { label: '신고 대기 건수', value: data?.pendingComplaintCount, unit: '건' },
    { label: '쿠폰 사용률', value: data?.couponUsageRate, unit: '%' },
    { label: '오늘 결제 건수', value: data?.todayPaymentCount, unit: '건' },
  ];

  return (
    <section>
      <AdminPageTitle description="운영 현황을 확인해보세요" title="대시보드" />
      <div className="mt-[40px] grid grid-cols-1 gap-[20px] lg:grid-cols-3">
        {cards.map(({ label, value, unit }) => (
          <AdminHighlightCard className="h-[155px] px-[24px] py-[28px]" key={label}>
            <h2 className="Headline1 font-semibold text-[var(--ui-1000)]">{label}</h2>
            <p className="Title1 mt-[17px] font-medium text-[var(--ui-1000)]">
              {isPending
                ? '조회 중…'
                : value == null
                  ? '조회 불가'
                  : value.toLocaleString('ko-KR') + unit}
            </p>
          </AdminHighlightCard>
        ))}
      </div>
      {(isError || (data && cards.some(({ value }) => value == null))) && (
        <button className="Body1 mt-[16px] underline" onClick={() => void refetch()} type="button">
          지표 다시 조회
        </button>
      )}
    </section>
  );
}
