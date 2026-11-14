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

// ======================================================
// TYPES
// ======================================================

interface FacilityStatisticsType {
  totalFacilities: {
    total: number;
    active: number;
    new: number;
    ended: number;
  };
  facilityClassificationStatistics: {
    appendix2Group1: number;
    appendix2Group2: number;
    appendix3: number;
    appendix4: number;
  };
  fireSafetyApprovalStatistics: {
    notSubjectToApproval: number;
    approvedAndAccepted: number;
    approvedNotAccepted: number;
    notApprovedNotAccepted: number;
  };
  insuranceStatistics: {
    subjectToInsurance: number;
    notSubjectToInsurance: number;
  };
  ownerTypeStatistics: {
    individual: number;
    organization: number;
  };
}

interface IndustryItem {
  id: string;
  name: string;
  quantity: number;
}

interface IndustryStatisticType {
  id: string;
  name: string;
  quantity: number;
  industryList: IndustryItem[];
}

interface StatisticsChartTabProps {
  batchId: string;
}

type ChartSection = 'overview' | 'classification' | 'approval' | 'industry';
type TopOption = 5 | 10 | 20 | 999;

// ======================================================
// HELPERS
// ======================================================

const formatNumber = (value: number) =>
  new Intl.NumberFormat('vi-VN').format(value || 0);

const getPercent = (value: number, total: number) =>
  total > 0 ? Math.round((value / total) * 100) : 0;

// ======================================================
// COMPONENT
// ======================================================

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

  const fieldData = useMemo(() => {
    const filtered = [...industryStats]
      .map((item) => ({
        name: item.name,
        quantity: item.quantity ?? 0,
      }))
      .filter((item) => item.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortDesc) {
          return b.quantity - a.quantity || a.name.localeCompare(b.name, 'vi');
        }

        return a.quantity - b.quantity || a.name.localeCompare(b.name, 'vi');
      });

    return filtered.slice(0, topOption);
  }, [industryStats, search, sortDesc, topOption]);

  const topIndustries = useMemo(() => {
    return industryStats
      .flatMap((field) =>
        (field.industryList ?? []).map((industry) => ({
          ...industry,
          fieldName: field.name,
        })),
      )
      .sort((a, b) =>
        sortDesc ? b.quantity - a.quantity : a.quantity - b.quantity,
      )
      .filter(
        (item) =>
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.fieldName.toLowerCase().includes(search.toLowerCase()),
      )
      .slice(0, topOption);
  }, [industryStats, search, sortDesc, topOption]);

  const totalIndustryFacilities = industryStats.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0,
  );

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
    { key: 'classification', label: 'Phân loại', icon: ClipboardList },
    { key: 'approval', label: 'Tình trạng PCCC', icon: ShieldCheck },
    { key: 'industry', label: 'Lĩnh vực & ngành nghề', icon: BarChart3 },
  ] as const;

  const overviewItems = [
    {
      label: 'Đang hiệu lực',
      value: totalFacilities?.active ?? 0,
      color: '#16a34a',
    },
    {
      label: 'Cơ sở mới',
      value: totalFacilities?.new ?? 0,
      color: '#3b82f6',
    },
    {
      label: 'Đã kết thúc',
      value: totalFacilities?.ended ?? 0,
      color: '#f97316',
    },
  ];

  const classificationItems = [
    {
      label: 'Phụ lục II - Nhóm 1',
      value: facilityStats.facilityClassificationStatistics.appendix2Group1,
      color: '#2563eb',
    },
    {
      label: 'Phụ lục II - Nhóm 2',
      value: facilityStats.facilityClassificationStatistics.appendix2Group2,
      color: '#8b5cf6',
    },
    {
      label: 'Phụ lục III',
      value: facilityStats.facilityClassificationStatistics.appendix3,
      color: '#0d9488',
    },
    {
      label: 'Phụ lục IV',
      value: facilityStats.facilityClassificationStatistics.appendix4,
      color: '#f59e0b',
    },
  ];

  const approvalItems = [
    {
      label: 'Không thuộc diện thẩm duyệt',
      value: facilityStats.fireSafetyApprovalStatistics.notSubjectToApproval,
      color: '#64748b',
    },
    {
      label: 'Đã thẩm duyệt, nghiệm thu',
      value: facilityStats.fireSafetyApprovalStatistics.approvedAndAccepted,
      color: '#16a34a',
    },
    {
      label: 'Đã thẩm duyệt, chưa nghiệm thu',
      value: facilityStats.fireSafetyApprovalStatistics.approvedNotAccepted,
      color: '#f59e0b',
    },
    {
      label: 'Chưa thẩm duyệt, chưa nghiệm thu',
      value: facilityStats.fireSafetyApprovalStatistics.notApprovedNotAccepted,
      color: '#ef4444',
    },
  ];

  const ownerItems = [
    {
      label: 'Cá nhân',
      value: facilityStats.ownerTypeStatistics.individual,
      color: '#3b82f6',
    },
    {
      label: 'Tổ chức',
      value: facilityStats.ownerTypeStatistics.organization,
      color: '#8b5cf6',
    },
  ];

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
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard
            title="Tình hình hoạt động cơ sở"
            description="Cơ cấu cơ sở theo trạng thái quản lý"
          >
            <div className="space-y-5 py-3">
              {overviewItems.map((item) => (
                <HorizontalBar
                  key={item.label}
                  label={item.label}
                  value={item.value}
                  total={totalFacilities?.total ?? 0}
                  color={item.color}
                />
              ))}

              <div className="border-border border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tổng số cơ sở</span>
                  <strong>{formatNumber(totalFacilities?.total ?? 0)}</strong>
                </div>
              </div>
            </div>
          </ChartCard>

          <ChartCard
            title="Tỷ lệ cơ sở đang hoạt động"
            description="Tỷ lệ cơ sở đang hoạt động trên tổng số cơ sở"
          >
            <DonutChart
              items={[
                {
                  label: 'Đang hiệu lực',
                  value: totalFacilities?.active ?? 0,
                  color: '#16a34a',
                },
                {
                  label: 'Còn lại',
                  value: Math.max(
                    0,
                    (totalFacilities?.total ?? 0) -
                      (totalFacilities?.active ?? 0),
                  ),
                  color: '#e2e8f0',
                },
              ]}
              total={totalFacilities?.total ?? 0}
            />
          </ChartCard>
        </div>
      )}

      {/* CLASSIFICATION */}
      {section === 'classification' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard
            title="Phân loại cơ sở"
            description="Số lượng cơ sở theo từng phụ lục"
          >
            <div className="space-y-5 py-3">
              {classificationItems.map((item) => (
                <HorizontalBar
                  key={item.label}
                  {...item}
                  total={totalFacilities?.total ?? 0}
                />
              ))}
            </div>
          </ChartCard>

          <ChartCard
            title="Cơ cấu loại hình chủ thể"
            description="Phân loại theo cá nhân và tổ chức"
          >
            <DonutChart
              items={ownerItems}
              total={ownerItems.reduce((sum, item) => sum + item.value, 0)}
            />
          </ChartCard>

          <ChartCard
            title="Tình hình tham gia bảo hiểm"
            description="Số lượng cơ sở thuộc diện và không thuộc diện bảo hiểm"
            className="lg:col-span-2"
          >
            <DonutChart
              items={[
                {
                  label: 'Thuộc diện bảo hiểm',
                  value: facilityStats.insuranceStatistics.subjectToInsurance,
                  color: '#2563eb',
                },
                {
                  label: 'Không thuộc diện bảo hiểm',
                  value:
                    facilityStats.insuranceStatistics.notSubjectToInsurance,
                  color: '#cbd5e1',
                },
              ]}
              total={
                facilityStats.insuranceStatistics.subjectToInsurance +
                facilityStats.insuranceStatistics.notSubjectToInsurance
              }
            />
          </ChartCard>
        </div>
      )}

      {/* FIRE SAFETY APPROVAL */}
      {section === 'approval' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard
            title="Tình trạng thẩm duyệt, nghiệm thu"
            description="Cơ cấu hồ sơ theo tình trạng PCCC"
          >
            <DonutChart
              items={approvalItems}
              total={approvalItems.reduce((sum, item) => sum + item.value, 0)}
            />
          </ChartCard>

          <ChartCard
            title="Chi tiết tình trạng PCCC"
            description="Số lượng cơ sở theo từng trạng thái"
          >
            <div className="space-y-5 py-3">
              {approvalItems.map((item) => (
                <HorizontalBar
                  key={item.label}
                  {...item}
                  total={approvalItems.reduce(
                    (sum, current) => sum + current.value,
                    0,
                  )}
                />
              ))}
            </div>
          </ChartCard>
        </div>
      )}

      {/* INDUSTRY */}
      {section === 'industry' && (
        <div className="space-y-4">
          {/* INDUSTRY SUMMARY */}
          <div className="grid grid-cols-2 gap-3">
            <SummaryCard
              label="Số lĩnh vực"
              value={industryStats.length}
              icon={BarChart3}
              color="blue"
            />
            <SummaryCard
              label="Tổng số cơ sở theo lĩnh vực"
              value={totalIndustryFacilities}
              icon={Building2}
              color="green"
            />
          </div>

          {/* FILTER */}
          <div className="border-border bg-muted/20 flex flex-wrap items-center gap-3 rounded-xl border p-3">
            <div className="min-w-[180px] flex-1">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm lĩnh vực, ngành nghề..."
                className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm transition outline-none focus:ring-2"
              />
            </div>

            <select
              value={topOption}
              onChange={(e) =>
                setTopOption(Number(e.target.value) as TopOption)
              }
              className="border-border bg-background focus:border-primary h-10 rounded-lg border px-3 text-sm outline-none"
            >
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
              <option value={20}>Top 20</option>
              <option value={999}>Tất cả</option>
            </select>

            <button
              type="button"
              onClick={() => setSortDesc((prev) => !prev)}
              className="border-border bg-background hover:bg-muted h-10 rounded-lg border px-3 text-sm font-medium transition"
            >
              {sortDesc ? 'Cao → thấp' : 'Thấp → cao'}
            </button>
          </div>

          {/* FIELD CHART */}
          <ChartCard
            title="Thống kê theo lĩnh vực"
            description="So sánh số lượng cơ sở thuộc từng lĩnh vực"
          >
            {fieldData.length ? (
              <div className="space-y-5 py-3">
                {fieldData.map((item, index) => (
                  <HorizontalBar
                    key={item.name}
                    label={item.name}
                    value={item.quantity}
                    total={Math.max(
                      ...fieldData.map((field) => field.quantity),
                      1,
                    )}
                    color="#3b82f6"
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>

          {/* TOP INDUSTRY */}
          <ChartCard
            title="Top ngành nghề"
            description="Các ngành nghề có số lượng cơ sở lớn nhất"
          >
            {topIndustries.length ? (
              <div className="space-y-5 py-3">
                {topIndustries.map((item, index) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 gap-2">
                        <span className="bg-primary/10 text-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-foreground text-sm font-medium">
                            {item.name}
                          </p>
                          <p className="text-muted-foreground mt-0.5 text-xs">
                            {item.fieldName}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 text-sm font-semibold tabular-nums">
                        {formatNumber(item.quantity)}
                      </span>
                    </div>

                    <div className="bg-muted ml-8 h-2 overflow-hidden rounded-full">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-500"
                        style={{
                          width: `${
                            (item.quantity /
                              Math.max(
                                ...topIndustries.map((i) => i.quantity),
                                1,
                              )) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>
        </div>
      )}
    </div>
  );
}

// ======================================================
// SUMMARY CARD
// ======================================================

function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
  description,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'violet' | 'orange';
  description?: string;
}) {
  const colors = {
    blue: 'bg-blue-500/10 text-blue-600',
    green: 'bg-green-500/10 text-green-600',
    violet: 'bg-violet-500/10 text-violet-600',
    orange: 'bg-orange-500/10 text-orange-600',
  };

  return (
    <div className="border-border bg-card rounded-xl border p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <p className="text-muted-foreground text-xs font-medium">{label}</p>
        <div className={`rounded-lg p-2 ${colors[color]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <p className="text-foreground mt-3 text-2xl font-bold tracking-tight">
        {formatNumber(value)}
      </p>

      {description && (
        <p className="text-muted-foreground mt-1 text-xs">{description}</p>
      )}
    </div>
  );
}

// ======================================================
// CHART CARD
// ======================================================

function ChartCard({
  title,
  description,
  children,
  className = '',
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`border-border bg-card rounded-xl border p-4 shadow-sm ${className}`}
    >
      <div className="mb-4">
        <h4 className="text-foreground text-sm font-semibold">{title}</h4>
        <p className="text-muted-foreground mt-1 text-xs">{description}</p>
      </div>

      {children}
    </div>
  );
}

// ======================================================
// HORIZONTAL BAR
// ======================================================

function HorizontalBar({
  label,
  value,
  total,
  color,
  index,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
  index?: number;
}) {
  const percent = getPercent(value, total);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {index !== undefined && (
            <span className="bg-muted text-muted-foreground flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold">
              {index + 1}
            </span>
          )}
          <span className="text-foreground truncate text-sm">{label}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="text-sm font-semibold tabular-nums">
            {formatNumber(value)}
          </span>
          <span className="text-muted-foreground w-10 text-right text-xs">
            {percent}%
          </span>
        </div>
      </div>

      <div className="bg-muted h-2.5 overflow-hidden rounded-full">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${percent}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}

// ======================================================
// DONUT CHART
// ======================================================

function DonutChart({
  items,
  total,
}: {
  items: {
    label: string;
    value: number;
    color: string;
  }[];
  total: number;
}) {
  const gradient = useMemo(() => {
    if (!total) return '#e2e8f0 0% 100%';

    let current = 0;

    return items
      .map((item) => {
        const start = current;
        current += (item.value / total) * 100;

        return `${item.color} ${start}% ${current}%`;
      })
      .join(', ');
  }, [items, total]);

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-4 sm:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <div
          className="h-full w-full rounded-full"
          style={{
            background: `conic-gradient(${gradient})`,
          }}
        />

        <div className="bg-card absolute inset-7 flex flex-col items-center justify-center rounded-full">
          <span className="text-muted-foreground text-xs">Tổng cộng</span>
          <strong className="mt-1 text-2xl font-bold tabular-nums">
            {formatNumber(total)}
          </strong>
          <span className="text-muted-foreground text-[11px]">Cơ sở</span>
        </div>
      </div>

      <div className="w-full space-y-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-start justify-between gap-3"
          >
            <div className="flex min-w-0 items-start gap-2">
              <span
                className="mt-1 h-3 w-3 shrink-0 rounded-sm"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-muted-foreground text-sm">
                {item.label}
              </span>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold tabular-nums">
                {formatNumber(item.value)}
              </p>
              <p className="text-muted-foreground text-xs">
                {getPercent(item.value, total)}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ======================================================
// EMPTY
// ======================================================

function EmptyChart() {
  return (
    <div className="text-muted-foreground flex min-h-36 flex-col items-center justify-center gap-2">
      <BarChart3 className="h-8 w-8 opacity-40" />
      <p className="text-sm">Không có dữ liệu để hiển thị</p>
    </div>
  );
}
