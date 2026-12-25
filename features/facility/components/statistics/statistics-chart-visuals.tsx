import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  formatNumber,
  getDonutGradient,
  getPercent,
  type ChartItem,
} from '@/features/facility/statistics/statistics-chart-data';

export function SummaryCard({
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

export function ChartCard({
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

export function HorizontalBar({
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

export function DonutChart({
  items,
  total,
}: {
  items: ChartItem[];
  total: number;
}) {
  const gradient = useMemo(
    () => getDonutGradient(items, total),
    [items, total],
  );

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

export function EmptyChart() {
  return (
    <div className="text-muted-foreground flex min-h-36 flex-col items-center justify-center gap-2">
      <BarChart3 className="h-8 w-8 opacity-40" />
      <p className="text-sm">Không có dữ liệu để hiển thị</p>
    </div>
  );
}
