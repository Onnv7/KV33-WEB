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
  if (!totalFacilities?.total) return null;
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

export function FacilityColumnCharts({
  columns,
  total,
}: {
  columns: FacilityStatisticsType['columns'];
  total: number;
}) {
  const colors = ['#2563eb', '#8b5cf6', '#0d9488', '#f59e0b', '#64748b'];
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {columns
        .filter((column) => column.rows.some((row) => row.count > 0))
        .map((column) => {
          const items = column.rows.map((row, index) => ({
            label: row.name,
            value: row.count,
            color: colors[index % colors.length],
          }));
          const donut =
            items.length <= colors.length && getItemTotal(items) === total;
          return (
            <ChartCard key={column.id} title={column.label} description="">
              {!donut ? (
                <div className="space-y-5 py-3">
                  {items.map((item, index) => (
                    <HorizontalBar
                      key={`${item.label}-${index}`}
                      {...item}
                      total={total}
                    />
                  ))}
                </div>
              ) : (
                <DonutChart items={items} total={getItemTotal(items)} />
              )}
            </ChartCard>
          );
        })}
    </div>
  );
}
