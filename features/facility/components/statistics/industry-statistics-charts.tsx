import { BarChart3, Building2 } from 'lucide-react';
import {
  formatNumber,
  getMaxQuantity,
  type getFieldData,
  type getTopIndustries,
  type TopOption,
} from '@/features/facility/statistics/statistics-chart-data';
import {
  ChartCard,
  EmptyChart,
  HorizontalBar,
  SummaryCard,
} from './statistics-chart-visuals';

export function IndustryStatisticsCharts({
  fieldCount,
  totalIndustryFacilities,
  fieldData,
  topIndustries,
  search,
  setSearch,
  topOption,
  setTopOption,
  sortDesc,
  toggleSortOrder,
}: {
  fieldCount: number;
  totalIndustryFacilities: number;
  fieldData: ReturnType<typeof getFieldData>;
  topIndustries: ReturnType<typeof getTopIndustries>;
  search: string;
  setSearch: (value: string) => void;
  topOption: TopOption;
  setTopOption: (value: TopOption) => void;
  sortDesc: boolean;
  toggleSortOrder: () => void;
}) {
  const maxFieldQuantity = getMaxQuantity(fieldData);

  return (
    <div className="space-y-4">
      {/* INDUSTRY SUMMARY */}
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard
          label="Số lĩnh vực"
          value={fieldCount}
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
          onChange={(e) => setTopOption(Number(e.target.value) as TopOption)}
          className="border-border bg-background focus:border-primary h-10 rounded-lg border px-3 text-sm outline-none"
        >
          <option value={5}>Top 5</option>
          <option value={10}>Top 10</option>
          <option value={20}>Top 20</option>
          <option value={999}>Tất cả</option>
        </select>

        <button
          type="button"
          onClick={toggleSortOrder}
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
                total={maxFieldQuantity}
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
                      width: `${item.barWidth}%`,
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
  );
}
