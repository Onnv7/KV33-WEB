'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  TrendingUp,
  ClipboardList,
  ShieldCheck,
  RefreshCw,
  BarChart3,
} from 'lucide-react';

import { facilityService } from '@/lib/features/facility/facility.service';
import { industryService } from '@/lib/features/industry/industry.service';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../../../../../lib/hooks/useContext/auth/use-auth';
import type { FacilityStatisticsType } from '@/lib/features/facility/types/facility.type';
import type { IndustryStatisticType } from '@/lib/features/industry/types/industry.types';
import {
  getAppendixItems,
  getApprovalItems,
  getFieldData,
  getOverviewItems,
  getOwnerItems,
  getPercent,
  getTopIndustries,
  getTotalIndustryFacilities,
  type TopOption,
} from './statistics-chart-data';
import { SummaryCard } from './statistics-chart-visuals';
import {
  FacilityAppendixCharts,
  FacilityApprovalCharts,
  FacilityOverviewCharts,
} from './facility-statistics-charts';
import { IndustryStatisticsCharts } from './industry-statistics-charts';

interface StatisticsChartTabProps {
  batchId: string;
}

type ChartSection = 'overview' | 'appendix' | 'approval' | 'industry';

export function StatisticsChartTab({ batchId }: StatisticsChartTabProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [facilityStats, setFacilityStats] =
    useState<FacilityStatisticsType | null>(null);

  const [industryStats, setIndustryStats] = useState<IndustryStatisticType[]>(
    [],
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [section, setSection] = useState<ChartSection>('overview');
  const [topOption, setTopOption] = useState<TopOption>(10);
  const [sortDesc, setSortDesc] = useState(true);
  const [search, setSearch] = useState('');

  // ======================================================
  // FETCH DATA
  // ======================================================

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        const isMyFacilityPage = pathname === '/dashboard/facility/my-facility';
        const accountId = isMyFacilityPage ? user?.accountId : undefined;
        const [facilityResponse, industryResponse] = await Promise.all([
          facilityService.getFacilityStatistics(batchId, accountId),
          industryService.getFieldStatistic(batchId, accountId),
        ]);

        if (!mounted) return;

        setFacilityStats(facilityResponse);
        setIndustryStats(industryResponse ?? []);
      } catch (err) {
        console.error('Lỗi lấy dữ liệu biểu đồ:', err);

        if (mounted) {
          setError('Không thể tải dữ liệu thống kê. Vui lòng thử lại.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [batchId]);

  // ======================================================
  // DERIVED DATA
  // ======================================================

  const totalFacilities = facilityStats?.totalFacilities;

  const fieldData = useMemo(
    () => getFieldData(industryStats, search, sortDesc, topOption),
    [industryStats, search, sortDesc, topOption],
  );

  const topIndustries = useMemo(
    () => getTopIndustries(industryStats, search, sortDesc, topOption),
    [industryStats, search, sortDesc, topOption],
  );

  const totalIndustryFacilities = getTotalIndustryFacilities(industryStats);

  // ======================================================
  // LOADING / ERROR
  // ======================================================

  if (loading) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
        <RefreshCw className="text-primary h-8 w-8 animate-spin" />
        <p className="text-muted-foreground text-sm">
          Đang tổng hợp dữ liệu biểu đồ...
        </p>
      </div>
    );
  }

  if (error || !facilityStats) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-3">
        <BarChart3 className="text-muted-foreground h-10 w-10" />
        <p className="text-muted-foreground text-sm">
          {error || 'Không có dữ liệu thống kê'}
        </p>
      </div>
    );
  }

  // ======================================================
  // RENDER
  // ======================================================

  const sections = [
    { key: 'overview', label: 'Tổng quan', icon: Building2 },
    { key: 'appendix', label: 'Phân loại', icon: ClipboardList },
    { key: 'approval', label: 'Tình trạng PCCC', icon: ShieldCheck },
    { key: 'industry', label: 'Lĩnh vực & ngành nghề', icon: BarChart3 },
  ] as const;

  const overviewItems = getOverviewItems(totalFacilities);
  const appendixItems = getAppendixItems(facilityStats);
  const approvalItems = getApprovalItems(facilityStats);
  const ownerItems = getOwnerItems(facilityStats);

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-foreground text-base font-semibold">
            Tổng quan dữ liệu thống kê
          </h3>
          <p className="text-muted-foreground mt-1 text-xs">
            Trực quan hóa tình hình quản lý cơ sở và lĩnh vực hoạt động
          </p>
        </div>

        <div className="bg-primary/5 flex items-center gap-2 rounded-xl px-3 py-2">
          <TrendingUp className="text-primary h-4 w-4" />
          <span className="text-primary text-xs font-medium">
            Báo cáo thống kê
          </span>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard
          label="Tổng số cơ sở"
          value={totalFacilities?.total ?? 0}
          icon={Building2}
          color="blue"
        />

        <SummaryCard
          label="Đang hiệu lực"
          value={totalFacilities?.active ?? 0}
          icon={CheckCircle2}
          color="green"
          description={`${getPercent(
            totalFacilities?.active ?? 0,
            totalFacilities?.total ?? 0,
          )}% tổng số cơ sở`}
        />

        <SummaryCard
          label="Cơ sở mới"
          value={totalFacilities?.new ?? 0}
          icon={TrendingUp}
          color="violet"
        />

        <SummaryCard
          label="Đã kết thúc"
          value={totalFacilities?.ended ?? 0}
          icon={ClipboardList}
          color="orange"
        />
      </div>

      {/* SECTION NAVIGATION */}
      <div className="border-border flex gap-2 overflow-x-auto border-b pb-2">
        {sections.map((item) => {
          const Icon = item.icon;
          const active = section === item.key;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSection(item.key)}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
                active
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {section === 'overview' && (
        <FacilityOverviewCharts
          totalFacilities={totalFacilities}
          overviewItems={overviewItems}
        />
      )}

      {section === 'appendix' && (
        <FacilityAppendixCharts
          totalFacilities={totalFacilities}
          appendixItems={appendixItems}
          ownerItems={ownerItems}
        />
      )}

      {section === 'approval' && (
        <FacilityApprovalCharts approvalItems={approvalItems} />
      )}

      {section === 'industry' && (
        <IndustryStatisticsCharts
          fieldCount={industryStats.length}
          totalIndustryFacilities={totalIndustryFacilities}
          fieldData={fieldData}
          topIndustries={topIndustries}
          search={search}
          setSearch={setSearch}
          topOption={topOption}
          setTopOption={setTopOption}
          sortDesc={sortDesc}
          toggleSortOrder={() => setSortDesc((prev) => !prev)}
        />
      )}
    </div>
  );
}
