import { useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { mergeSeries, pointTotal } from '../chart-datasets';
import type { DateRange } from '../types/report.types';
import type { ChartDataset, ChartPointSelect } from '../types/chart.types';
import { percent } from '../summary-charts';
import { ChartCanvas } from './chart-canvas';
import { ChartDialog } from './chart-dialog';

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
          const top = first ? pointTotal(first, hidden, dataset.series) : 0;
          const figure =
            dataset.headline ??
            (total > 0
              ? `${first.fullLabel} · ${dataset.kinds.includes('donut') ? `${percent(top, total)}%` : top.toLocaleString('vi-VN')}`
              : 'Chưa có số liệu');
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
          range={range}
          onPointSelect={
            onPointSelect &&
            ((dataset, point) => {
              setOpened(null);
              cards.current[dataset.id]?.focus();
              onPointSelect(dataset, point);
            })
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
