import { ChartNoAxesCombined, ClipboardList } from 'lucide-react';
import type { getSummaryStatistics } from '@/features/facility/statistics/facility-statistics-data';
import { formatNumber } from '@/shared/format-number';

function StatisticCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="border-border/70 bg-card flex min-w-0 items-center gap-3 rounded-lg border p-3">
      <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-muted-foreground truncate text-xs">{title}</p>

        <p className="text-xl font-semibold tabular-nums">
          {formatNumber(value)}
        </p>

        <p className="text-muted-foreground truncate text-[11px]">
          {description}
        </p>
      </div>
    </div>
  );
}

export function FacilityStatisticsSummary({
  summaryStats,
  onOpenDetails,
}: {
  summaryStats: ReturnType<typeof getSummaryStatistics>;
  onOpenDetails: () => void;
}) {
  return (
    <section className="border-border bg-card rounded-xl border p-3">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ChartNoAxesCombined size={18} className="text-primary" />

          <h3 className="text-sm font-semibold">Thống kê cơ sở</h3>
        </div>

        <button
          type="button"
          onClick={onOpenDetails}
          className="border-border hover:bg-accent inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors hover:cursor-pointer"
        >
          <ClipboardList size={15} />
          Chi tiết thống kê
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        {summaryStats.map((item) => (
          <StatisticCard
            key={item.title}
            title={item.title}
            value={item.value}
            description={item.description}
            icon={item.icon}
          />
        ))}
      </div>
    </section>
  );
}
