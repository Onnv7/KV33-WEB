import { useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import {
  categoryDatasets,
  defaultGrouping,
  mergeSeries,
  pointTotal,
  trendDataset,
} from '../chart-datasets';
import type { DateRange, ReportSummary } from '../types/report.types';
import { percent } from '../summary-charts';
import { ChartCanvas } from './chart-canvas';
import { ChartDialog } from './chart-dialog';

export function ChartGrid({
  data,
  range,
}: {
  data: ReportSummary;
  range: DateRange;
}) {
  const [opened, setOpened] = useState<string | null>(null);
  const cards = useRef<Record<string, HTMLButtonElement | null>>({});
  const today = todayInVietnam();
  const datasets = [
    trendDataset(
      data,
      range,
      today,
      defaultGrouping(range.from, range.to, today),
    ),
    ...categoryDatasets(data),
  ];
  const overview = datasets.map(mergeSeries);
  const selected = datasets.find((dataset) => dataset.id === opened);
  const hidden = new Set<string>();
  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {overview.map((dataset, index) => {
          const sorted = [...dataset.points].sort(
            (a, b) =>
              pointTotal(b, hidden, dataset.series) -
              pointTotal(a, hidden, dataset.series),
          );
          const total = sorted.reduce(
            (sum, point) => sum + pointTotal(point, hidden, dataset.series),
            0,
          );
          const first = sorted[0];
          const days = data.byDay.filter((day) => day.visits > 0).length;
          const figure =
            index === 0
              ? `${data.visits.toLocaleString('vi-VN')} lượt · ${days ? (data.visits / days).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) : 0} lượt/ngày có kiểm tra`
              : first && total > 0
                ? `${first.fullLabel} · ${dataset.id.includes('agenc') ? pointTotal(first, hidden, dataset.series).toLocaleString('vi-VN') : `${percent(pointTotal(first, hidden, dataset.series), total)}%`}`
                : 'Chưa có số liệu';
          return (
            <button
              key={dataset.id}
              ref={(element) => {
                cards.current[dataset.id] = element;
              }}
              type="button"
              aria-label={`Phóng to biểu đồ ${dataset.title}`}
              onClick={() => setOpened(dataset.id)}
              className={`border-border bg-card min-w-0 rounded-2xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 motion-reduce:transform-none motion-reduce:transition-none ${index === 0 ? 'md:col-span-2' : index === 6 ? 'xl:col-span-2' : ''}`}
            >
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{dataset.title}</h3>
                  <p className="text-muted-foreground truncate text-xs">
                    {figure}
                  </p>
                </div>
                <Maximize2
                  size={16}
                  className="text-muted-foreground shrink-0"
                  aria-hidden
                />
              </div>
              <div className="mt-3 h-[180px]">
                <ChartCanvas
                  dataset={dataset}
                  kind={index === 0 ? 'area' : dataset.kinds[0]}
                  points={dataset.kinds[0] === 'bar' ? sorted : dataset.points}
                  hidden={hidden}
                  compact
                />
              </div>
            </button>
          );
        })}
      </div>
      {selected && (
        <ChartDialog
          key={selected.id}
          dataset={selected}
          data={data}
          range={range}
          today={today}
          onClose={() => {
            const id = selected.id;
            setOpened(null);
            requestAnimationFrame(() => cards.current[id]?.focus());
          }}
        />
      )}
    </>
  );
}
