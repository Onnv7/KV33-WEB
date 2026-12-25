import type { FacilityStatisticsType } from '@/features/facility/types/facility.types';
import {
  formatNumber,
  getActivityItems,
  getItemTotal,
  type ChartItem,
} from '@/features/facility/statistics/statistics-chart-data';
import {
  ChartCard,
  DonutChart,
  HorizontalBar,
} from './statistics-chart-visuals';

export function FacilityOverviewCharts({
  totalFacilities,
  overviewItems,
}: {
  totalFacilities: FacilityStatisticsType['totalFacilities'] | undefined;
  overviewItems: ChartItem[];
}) {
  return (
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
          items={getActivityItems(totalFacilities)}
          total={totalFacilities?.total ?? 0}
        />
      </ChartCard>
    </div>
  );
}

export function FacilityAppendixCharts({
  totalFacilities,
  appendixItems,
  ownerItems,
}: {
  totalFacilities: FacilityStatisticsType['totalFacilities'] | undefined;
  appendixItems: ChartItem[];
  ownerItems: ChartItem[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard
        title="Phân loại cơ sở"
        description="Số lượng cơ sở theo từng phụ lục"
      >
        <div className="space-y-5 py-3">
          {appendixItems.map((item) => (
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
        <DonutChart items={ownerItems} total={getItemTotal(ownerItems)} />
      </ChartCard>
    </div>
  );
}

export function FacilityApprovalCharts({
  approvalItems,
}: {
  approvalItems: ChartItem[];
}) {
  const approvalTotal = getItemTotal(approvalItems);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard
        title="Tình trạng thẩm duyệt, nghiệm thu"
        description="Cơ cấu hồ sơ theo tình trạng PCCC"
      >
        <DonutChart items={approvalItems} total={approvalTotal} />
      </ChartCard>

      <ChartCard
        title="Chi tiết tình trạng PCCC"
        description="Số lượng cơ sở theo từng trạng thái"
      >
        <div className="space-y-5 py-3">
          {approvalItems.map((item) => (
            <HorizontalBar key={item.label} {...item} total={approvalTotal} />
          ))}
        </div>
      </ChartCard>
    </div>
  );
}
