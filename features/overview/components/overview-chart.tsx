import { ChartCanvas } from '@/features/daily-report/components/chart-canvas';
import { percent } from '@/features/daily-report/summary-charts';
import type { ChartDataset } from '@/features/daily-report/types/chart.types';
import { hasChartData } from '../overview-charts';

const hidden = new Set<string>();

function pointSum(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0);
}

function chartHeight(dataset: ChartDataset) {
  if (dataset.kinds[0] !== 'bar') return 200;
  return Math.max(120, Math.min(12, dataset.points.length) * 26 + 24);
}

function chartFigure(dataset: ChartDataset) {
  const total = dataset.points.reduce(
    (sum, point) => sum + pointSum(point.values),
    0,
  );
  if (dataset.grouped)
    return dataset.series
      .map(
        (series, index) =>
          `${series.label}: ${dataset.points
            .reduce((sum, point) => sum + (point.values[index] ?? 0), 0)
            .toLocaleString('vi-VN')}`,
      )
      .join(' · ');
  if (dataset.kinds[0] === 'donut') {
    const first = dataset.points[0];
    return first
      ? `${first.fullLabel} · ${percent(pointSum(first.values), dataset.shareTotal ?? total)}%`
      : '';
  }
  return `${total.toLocaleString('vi-VN')} ${dataset.unit ?? ''}`.trim();
}

export function OverviewChart({ dataset }: { dataset: ChartDataset }) {
  const empty = !hasChartData(dataset);
  const points =
    dataset.kinds[0] === 'bar'
      ? [...dataset.points].sort(
          (a, b) => pointSum(b.values) - pointSum(a.values),
        )
      : dataset.points;
  return (
    <article className="border-border bg-card min-w-0 rounded-xl border p-3 shadow-sm">
      <h3 className="text-sm font-semibold">{dataset.title}</h3>
      <p className="text-muted-foreground truncate text-xs">
        {empty ? 'Chưa có số liệu' : chartFigure(dataset)}
      </p>
      {dataset.kinds[0] !== 'donut' && dataset.series.length > 1 && (
        <ul className="text-muted-foreground mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {dataset.series.map((series) => (
            <li key={series.id} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: series.color }}
              />
              {series.label}
            </li>
          ))}
        </ul>
      )}
      {empty ? (
        <div
          className="text-muted-foreground mt-2 flex items-center justify-center rounded-lg border border-dashed text-sm"
          style={{ height: 200 }}
        >
          Chưa có dữ liệu
        </div>
      ) : (
        <div className="mt-2" style={{ height: chartHeight(dataset) }}>
          <ChartCanvas
            dataset={dataset}
            kind={dataset.kinds[0]}
            points={points}
            hidden={hidden}
            compact
          />
        </div>
      )}
    </article>
  );
}

export function ChartPair({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">{children}</div>
  );
}
