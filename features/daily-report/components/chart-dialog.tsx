import { useRef, useState } from 'react';
import {
  ChartBar,
  ChartNoAxesColumn,
  ChartPie,
  Download,
  LineChart,
} from 'lucide-react';
import { Modal } from '@/shared/ui/modal';
import { useToast } from '@/shared/toast/use-toast';
import { mergeSeries, pointTotal, sortPoints } from '../chart-datasets';
import { downloadChartImage } from '../chart-image';
import type {
  ChartDataset,
  ChartGrouping,
  ChartKind,
  ChartSort,
  ChartPointSelect,
} from '../types/chart.types';
import type { DateRange } from '../types/report.types';
import { percent } from '../summary-charts';
import { ChartCanvas } from './chart-canvas';

const kinds = {
  column: { label: 'Cột', icon: ChartNoAxesColumn },
  area: { label: 'Đường', icon: LineChart },
  bar: { label: 'Thanh ngang', icon: ChartBar },
  donut: { label: 'Tròn', icon: ChartPie },
};
const button =
  'rounded-lg px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-blue-500';
export function ChartDialog({
  dataset: initial,
  range,
  onClose,
  onPointSelect,
}: {
  dataset: ChartDataset;
  range: DateRange;
  onClose: () => void;
  onPointSelect?: ChartPointSelect;
}) {
  const [kind, setKind] = useState<ChartKind>(
    initial.grouping ? 'area' : initial.kinds[0],
  );
  const [grouping, setGrouping] = useState<ChartGrouping>(
    initial.grouping || 'day',
  );
  const [sort, setSort] = useState<ChartSort>('value');
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [split, setSplit] = useState(false);
  const [table, setTable] = useState(false);
  const [exporting, setExporting] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const toast = useToast();
  const detailed = initial.regroup?.(grouping) ?? initial;
  const dataset = split ? detailed : mergeSeries(detailed);
  const total = (point: (typeof dataset.points)[number]) =>
    pointTotal(point, hidden, dataset.series);
  const points = initial.grouping
    ? dataset.points
    : sortPoints(dataset.points, sort, total);
  const whole = points.reduce((sum, point) => sum + total(point), 0);
  const agencies = dataset.id.includes('agenc');
  async function download() {
    if (!svg.current) return;
    setExporting(true);
    try {
      await downloadChartImage(
        svg.current,
        dataset.title,
        dataset.series.length > 1
          ? dataset.series.filter((series) => !hidden.has(series.id))
          : [],
        `bieu-do-${dataset.id}-${range.from}-${range.to}.png`,
      );
    } catch {
      toast.error({ title: 'Không thể tải ảnh', message: 'Vui lòng thử lại.' });
    } finally {
      setExporting(false);
    }
  }
  return (
    <Modal
      open
      onClose={onClose}
      title={dataset.title}
      maxWidth="max-w-4xl"
      fitContent
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-muted flex flex-wrap rounded-xl p-1">
            {dataset.kinds.map((value) => {
              const Icon = kinds[value].icon;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={kind === value}
                  className={`${button} flex items-center gap-1 ${kind === value ? 'bg-card shadow-sm' : 'text-muted-foreground'}`}
                  onClick={() => setKind(value)}
                >
                  <Icon size={14} />
                  {kinds[value].label}
                </button>
              );
            })}
          </div>
          {initial.grouping ? (
            <div className="bg-muted flex rounded-xl p-1">
              {(
                [
                  ['day', 'Ngày'],
                  ['week', 'Tuần'],
                  ['month', 'Tháng'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={grouping === value}
                  className={`${button} ${grouping === value ? 'bg-card shadow-sm' : 'text-muted-foreground'}`}
                  onClick={() => setGrouping(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            kind !== 'donut' && (
              <select
                aria-label="Sắp xếp"
                value={sort}
                onChange={(event) => setSort(event.target.value as ChartSort)}
                className="border-border bg-card rounded-lg border p-2 text-xs"
              >
                <option value="value">Theo số lượng</option>
                <option value="name">Theo tên</option>
              </select>
            )
          )}
          <div className="ml-auto flex flex-wrap gap-1">
            {detailed.series.length > 1 && (
              <button
                type="button"
                aria-pressed={split}
                onClick={() => {
                  setSplit(!split);
                  setHidden(new Set());
                }}
                className={`${button} border-border border ${split ? 'bg-muted' : ''}`}
              >
                Tách báo cáo trễ hạn
              </button>
            )}
            <button
              type="button"
              aria-pressed={table}
              onClick={() => setTable(!table)}
              className={`${button} border-border border ${table ? 'bg-muted' : ''}`}
            >
              Bảng số
            </button>
            <button
              type="button"
              disabled={table || exporting}
              onClick={download}
              className={`${button} border-border flex items-center gap-1 border disabled:opacity-50`}
            >
              <Download size={14} />
              Tải ảnh
            </button>
          </div>
        </div>
        {dataset.series.length === 2 && (
          <div className="flex flex-wrap gap-2">
            {dataset.series.map((series) => (
              <button
                key={series.id}
                type="button"
                aria-pressed={!hidden.has(series.id)}
                onClick={() =>
                  setHidden((previous) => {
                    const next = new Set(previous);
                    if (next.has(series.id)) next.delete(series.id);
                    else if (next.size < dataset.series.length - 1)
                      next.add(series.id);
                    return next;
                  })
                }
                className={`${button} border-border flex items-center gap-1 border ${hidden.has(series.id) ? 'opacity-40' : ''}`}
              >
                <span
                  className="size-2.5 rounded-sm"
                  style={{ backgroundColor: series.color }}
                />
                {series.label}
              </button>
            ))}
          </div>
        )}
        <div className="h-[min(52vh,440px)] overflow-auto">
          {table ? (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-border border-b">
                  <th className="p-2">Nhãn</th>
                  {dataset.series
                    .filter((series) => !hidden.has(series.id))
                    .map((series) => (
                      <th key={series.id} className="p-2 text-right">
                        {series.label}
                      </th>
                    ))}
                  <th className="p-2 text-right">Tổng</th>
                  {!agencies && <th className="p-2 text-right">Tỉ lệ</th>}
                </tr>
              </thead>
              <tbody>
                {points.map((point) => (
                  <tr key={point.id} className="border-border border-b">
                    <th className="p-2 font-normal">{point.fullLabel}</th>
                    {dataset.series.map(
                      (series, index) =>
                        !hidden.has(series.id) && (
                          <td key={series.id} className="p-2 text-right">
                            {point.values[index]?.toLocaleString('vi-VN') || 0}
                          </td>
                        ),
                    )}
                    <td className="p-2 text-right">
                      {total(point).toLocaleString('vi-VN')}
                    </td>
                    {!agencies && (
                      <td className="p-2 text-right">
                        {percent(total(point), dataset.shareTotal ?? whole)}%
                      </td>
                    )}
                  </tr>
                ))}
                {!agencies && (
                  <tr className="font-semibold">
                    <th className="p-2">Tổng</th>
                    {dataset.series.map(
                      (series, index) =>
                        !hidden.has(series.id) && (
                          <td key={series.id} className="p-2 text-right">
                            {points
                              .reduce(
                                (sum, point) =>
                                  sum + (point.values[index] || 0),
                                0,
                              )
                              .toLocaleString('vi-VN')}
                          </td>
                        ),
                    )}
                    <td className="p-2 text-right">
                      {whole.toLocaleString('vi-VN')}
                    </td>
                    <td className="p-2 text-right">
                      {percent(whole, dataset.shareTotal ?? whole)}%
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <div
              className="h-full"
              style={{
                minWidth:
                  kind === 'column'
                    ? Math.max(
                        0,
                        points.length * (dataset.grouping ? 14 : 70) + 50,
                      )
                    : undefined,
                height:
                  kind === 'bar'
                    ? Math.max(320, points.length * 38 + 20)
                    : undefined,
              }}
            >
              <ChartCanvas
                dataset={dataset}
                kind={kind}
                points={points}
                hidden={hidden}
                compact={false}
                svgRef={svg}
                onPointSelect={onPointSelect}
              />
            </div>
          )}
        </div>
        {onPointSelect && !table && (
          <p className="text-muted-foreground text-xs">
            Bấm vào một mục để xem danh sách
          </p>
        )}
        {dataset.note && (
          <p className="text-muted-foreground text-xs">{dataset.note}</p>
        )}
      </div>
    </Modal>
  );
}
