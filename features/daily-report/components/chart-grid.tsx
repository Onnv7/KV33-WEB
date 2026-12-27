import { useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { mergeSeries, pointTotal } from '../chart-datasets';
import type { DateRange } from '../types/report.types';
import type { ChartDataset, ChartPointSelect } from '../types/chart.types';
import { percent } from '../summary-charts';
import { ChartCanvas } from './chart-canvas';
import { ChartDialog } from './chart-dialog';

function chartSpan(index: number, count: number) {
  if (index === 0) return 'md:col-span-2 xl:col-span-8';
  const fromEnd = count - index;
  const spare = (count - 2) % 3;
  if (index > 1 && spare === 1 && fromEnd <= 4) return 'xl:col-span-6';
  if (index > 1 && spare === 2 && fromEnd <= 2) return 'xl:col-span-6';
  return 'xl:col-span-4';
}

function chartHeight(dataset: ChartDataset) {
  if (dataset.grouping) return 150;
  if (dataset.kinds[0] === 'donut') return 128;
  return Math.max(76, Math.min(5, dataset.points.length) * 26 + 24);
}

export function ChartGrid({
  range,
  datasets,
  onPointSelect,
}: {
  range: DateRange;
  datasets: ChartDataset[];
  onPointSelect?: ChartPointSelect;
}) {
  const [opened, setOpened] = useState<string | null>(null);
  const cards = useRef<Record<string, HTMLButtonElement | null>>({});
  const overview = datasets.map(mergeSeries);
  const selected = datasets.find((dataset) => dataset.id === opened);
  const hidden = new Set<string>();
  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-12">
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
          const select =
            dataset.facet || dataset.grouping ? onPointSelect : undefined;
          const top = first ? pointTotal(first, hidden, dataset.series) : 0;
          const figure =
            dataset.headline ??
            (total > 0
              ? `${first.fullLabel} · ${dataset.kinds.includes('donut') ? `${percent(top, dataset.shareTotal ?? total)}%` : top.toLocaleString('vi-VN')}`
              : 'Chưa có số liệu');
          return (
            <article
              key={dataset.id}
              className={`border-border bg-card min-w-0 rounded-xl border p-3 shadow-sm ${chartSpan(index, overview.length)}`}
            >
              <button
                ref={(element) => {
                  cards.current[dataset.id] = element;
                }}
                type="button"
                aria-label={`Phóng to biểu đồ ${dataset.title}`}
                aria-haspopup="dialog"
                onClick={() => setOpened(dataset.id)}
                className="group focus-visible:outline-primary flex w-full justify-between gap-3 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold group-hover:underline">
                    {dataset.title}
                  </span>
                  <span className="text-muted-foreground block truncate text-xs">
                    {figure}
                  </span>
                </span>
                <Maximize2
                  size={16}
                  className="text-muted-foreground shrink-0"
                  aria-hidden
                />
              </button>
              <div className="mt-2" style={{ height: chartHeight(dataset) }}>
                <ChartCanvas
                  dataset={dataset}
                  kind={index === 0 ? 'area' : dataset.kinds[0]}
                  points={dataset.kinds[0] === 'bar' ? sorted : dataset.points}
                  hidden={hidden}
                  compact
                  onPointSelect={select}
                />
              </div>
            </article>
          );
        })}
      </div>
      {selected && (
        <ChartDialog
          key={selected.id}
          dataset={selected}
          range={range}
          onPointSelect={
            onPointSelect && (selected.facet || selected.grouping)
              ? (dataset, point) => {
                  setOpened(null);
                  cards.current[dataset.id]?.focus();
                  onPointSelect(dataset, point);
                }
              : undefined
          }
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
