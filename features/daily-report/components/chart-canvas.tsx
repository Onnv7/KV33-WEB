import { useEffect, useId, useRef, useState, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { percent } from '../summary-charts';
import type {
  ChartDataset,
  ChartKind,
  ChartPoint,
  ChartPointSelect,
} from '../types/chart.types';

type Props = {
  dataset: ChartDataset;
  kind: ChartKind;
  points: ChartPoint[];
  hidden: ReadonlySet<string>;
  compact: boolean;
  svgRef?: Ref<SVGSVGElement>;
  onPointSelect?: ChartPointSelect;
};
const ink = '#0f172a';
const muted = '#64748b';
const grid = '#e2e8f0';
const number = (value: number) => value.toLocaleString('vi-VN');
const compactMoney = new Intl.NumberFormat('vi-VN', {
  notation: 'compact',
  maximumFractionDigits: 1,
});
const millions = (value: number) =>
  `${number(Math.round(value / 100_000) / 10)} tr`;

function niceStep(max: number) {
  const base = 10 ** Math.floor(Math.log10(Math.max(1, max / 4)));
  return (
    base * ([1, 2, 2.5, 5].find((factor) => factor * base * 4 >= max) ?? 10)
  );
}

function shorten(label: string, length: number) {
  return label.length > length ? `${label.slice(0, length - 1)}…` : label;
}

export function ChartCanvas({
  dataset,
  kind,
  points,
  hidden,
  compact,
  svgRef,
  onPointSelect,
}: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 400, height: 180 });
  const [tip, setTip] = useState<{
    point: ChartPoint;
    x: number;
    y: number;
  } | null>(null);
  const gradientId = useId().replace(/:/g, '');
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const visible = dataset.series
    .map((series, index) => ({ ...series, index }))
    .filter((series) => !hidden.has(series.id));
  const total = (point: ChartPoint) =>
    visible.reduce((sum, series) => sum + (point.values[series.index] || 0), 0);
  const rows = kind === 'bar' && compact ? points.slice(0, 5) : points;
  const smallDonut = kind === 'donut' && compact;
  const width = Math.max(
    1,
    smallDonut ? Math.min(size.width * 0.48, size.height) : size.width,
  );
  const height =
    kind === 'bar' && !compact
      ? Math.max(size.height, rows.length * 38 + 20)
      : Math.max(1, size.height);
  const max = Math.max(
    0,
    ...points.map((point) =>
      kind === 'area' || (kind === 'column' && dataset.grouped)
        ? Math.max(0, ...visible.map((s) => point.values[s.index] || 0))
        : total(point),
    ),
  );
  const short = dataset.money ? millions : number;
  const left =
    kind === 'bar' ? Math.min(180, width * 0.36) : dataset.money ? 50 : 35;
  const right = kind === 'bar' ? (dataset.money ? 88 : 48) : 12;
  const top = compact ? 12 : 28;
  const bottom = kind === 'bar' ? 10 : 32;
  const plotWidth = Math.max(1, width - left - right);
  const plotHeight = Math.max(1, height - top - bottom);
  const showTip = (point: ChartPoint, element: Element) => {
    const box = element.getBoundingClientRect();
    setTip({ point, x: box.left + box.width / 2, y: box.top });
  };
  const mark = (point: ChartPoint) =>
    compact && !onPointSelect
      ? {}
      : {
          tabIndex: 0,
          role: onPointSelect ? 'button' : 'img',
          className: onPointSelect ? 'cursor-pointer' : undefined,
          onClick: onPointSelect
            ? () => onPointSelect(dataset, point)
            : undefined,
          onKeyDown: onPointSelect
            ? (event: React.KeyboardEvent<SVGElement>) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onPointSelect(dataset, point);
                }
              }
            : undefined,
          'aria-label': `${point.fullLabel}: ${number(total(point))}`,
          onMouseEnter: (event: React.MouseEvent<SVGElement>) =>
            showTip(point, event.currentTarget),
          onMouseLeave: () => setTip(null),
          onFocus: (event: React.FocusEvent<SVGElement>) =>
            showTip(point, event.currentTarget),
          onBlur: () => setTip(null),
        };
  const legendRows =
    compact && points.length > 4
      ? points.filter((point) => total(point) > 0)
      : points;
  const donutTotal = points.reduce((sum, point) => sum + total(point), 0);
  const stacked = !compact && width < 480;
  const ring = compact
    ? Math.min(width, height) * 0.36
    : stacked
      ? Math.min(width * 0.28, height * 0.24)
      : Math.min(height * 0.36, width * 0.2);
  const outer = ring * 1.2;
  const cx =
    compact || stacked ? width / 2 : (width - outer * 2 - 260) / 2 + outer;
  const cy = stacked ? outer + 8 : height / 2;
  const legendX = stacked ? 24 : cx + outer + 40;
  const legendY = stacked ? cy + outer + 20 : cy - points.length * 13;
  const shareBase = (point: ChartPoint) =>
    dataset.shareTotal ??
    (dataset.series.length > 1
      ? total(point)
      : dataset.kinds.includes('donut')
        ? donutTotal
        : 0);
  const slices = points.map((point, index) => {
    const value = total(point);
    const start =
      -Math.PI / 2 +
      (donutTotal
        ? (points.slice(0, index).reduce((sum, item) => sum + total(item), 0) /
            donutTotal) *
          Math.PI *
          2
        : 0);
    const end = start + (donutTotal ? (value / donutTotal) * Math.PI * 2 : 0);
    return {
      point,
      value,
      start,
      end,
      color:
        point.color ||
        dataset.series[index % dataset.series.length]?.color ||
        '#3b82f6',
    };
  });
  const circumference = 2 * Math.PI * ring;
  const step = plotWidth / Math.max(1, points.length);
  const tickStep = dataset.money
    ? niceStep(max)
    : Math.max(1, Math.ceil(max / 4));
  const axisMax = Math.max(1, tickStep * 4);
  return (
    <div
      ref={container}
      className={`relative h-full min-w-0 ${smallDonut ? 'flex items-center gap-4' : ''}`}
    >
      <svg
        ref={svgRef}
        width={smallDonut ? width : '100%'}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className={smallDonut && max > 0 ? 'shrink-0' : undefined}
        aria-hidden={(compact && !onPointSelect) || undefined}
        role={onPointSelect ? 'group' : undefined}
        aria-label={onPointSelect ? dataset.title : undefined}
        fontFamily="sans-serif"
        style={{ overflow: 'visible' }}
      >
        <defs>
          {visible.map((series) => (
            <linearGradient
              key={series.id}
              id={`${gradientId}-${series.index}`}
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop offset="0%" stopColor={series.color} stopOpacity=".25" />
              <stop offset="100%" stopColor={series.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {max === 0 ? (
          <text
            x={width / 2}
            y={height / 2}
            textAnchor="middle"
            fill={muted}
            fontSize="13"
          >
            Chưa có số liệu.
          </text>
        ) : kind === 'donut' ? (
          <>
            {slices.map(
              ({ point, value, start, color }) =>
                value > 0 && (
                  <circle
                    key={point.id}
                    cx={cx}
                    cy={cy}
                    r={ring}
                    fill="none"
                    stroke={color}
                    strokeWidth={Math.max(14, ring * 0.35)}
                    strokeDasharray={`${Math.max(2, (circumference * value) / donutTotal - (value === donutTotal ? 0 : 2))} ${circumference}`}
                    strokeDashoffset={
                      (-circumference * (start + Math.PI / 2)) / (2 * Math.PI)
                    }
                    transform={`rotate(-90 ${cx} ${cy})`}
                    {...mark(point)}
                  />
                ),
            )}
            <text
              x={cx}
              y={cy}
              textAnchor="middle"
              fill={ink}
              fontSize="18"
              fontWeight="600"
            >
              {dataset.money
                ? compactMoney.format(donutTotal)
                : number(donutTotal)}
            </text>
            <text
              x={cx}
              y={cy + 17}
              textAnchor="middle"
              fill={muted}
              fontSize="11"
            >
              {dataset.unit ?? 'lượt'}
            </text>
            {!compact &&
              legendRows.map((point, index) => (
                <g
                  key={point.id}
                  transform={`translate(${legendX}, ${legendY + index * 26})`}
                  {...(onPointSelect ? mark(point) : {})}
                >
                  <rect
                    width="10"
                    height="10"
                    rx="2"
                    fill={
                      point.color ||
                      dataset.series[index % dataset.series.length]?.color ||
                      '#3b82f6'
                    }
                  />
                  <text
                    x="16"
                    y="9"
                    fill={ink}
                    fontSize="13"
                  >{`${point.label} · ${number(total(point))} · ${percent(total(point), donutTotal)}%`}</text>
                </g>
              ))}
          </>
        ) : kind === 'bar' ? (
          rows.map((point, index) => {
            const y =
              8 +
              index *
                (compact
                  ? Math.min(30, (height - 24) / Math.max(1, rows.length))
                  : 38);
            let x = left;
            const label = shorten(point.label, Math.floor((left - 8) / 6.2));
            return (
              <g key={point.id} {...mark(point)}>
                <text
                  x={left - 8}
                  y={y + 14}
                  textAnchor="end"
                  fill={ink}
                  fontSize="11"
                >
                  {label}
                </text>
                {visible.map((series) => {
                  const w =
                    ((point.values[series.index] || 0) / max) * plotWidth;
                  const current = x;
                  x += w;
                  return (
                    <rect
                      key={series.id}
                      x={current}
                      y={y}
                      width={Math.max(0, w - 1)}
                      height="16"
                      rx="2"
                      fill={series.color}
                    />
                  );
                })}
                <text
                  x={width - 3}
                  y={y + 14}
                  textAnchor="end"
                  fill={ink}
                  fontSize="11"
                >
                  {number(total(point))}
                </text>
              </g>
            );
          })
        ) : (
          <>
            {Array.from({ length: 5 }, (_, i) => {
              const y = top + plotHeight * (1 - i / 4);
              return (
                <g key={i}>
                  <line
                    x1={left}
                    x2={width - right}
                    y1={y}
                    y2={y}
                    stroke={grid}
                  />
                  <text
                    x={left - 5}
                    y={y + 4}
                    textAnchor="end"
                    fill={muted}
                    fontSize="10"
                  >
                    {short(tickStep * i)}
                  </text>
                </g>
              );
            })}
            {kind === 'column' ? (
              points.map((point, index) => {
                let y = top + plotHeight;
                const barWidth = Math.min(28, step * 0.7);
                const topIndex = [...visible]
                  .reverse()
                  .find(
                    (series) => (point.values[series.index] || 0) > 0,
                  )?.index;
                if (dataset.grouped) {
                  const groupWidth = Math.min(36, step * 0.8);
                  const slot = groupWidth / Math.max(1, visible.length);
                  const start = left + step * index + (step - groupWidth) / 2;
                  return (
                    <g key={point.id} {...mark(point)}>
                      {visible.map((series, position) => {
                        const h =
                          ((point.values[series.index] || 0) / axisMax) *
                          plotHeight;
                        return (
                          <rect
                            key={series.id}
                            x={start + slot * position + 0.5}
                            y={top + plotHeight - h}
                            width={Math.max(1, slot - 1)}
                            height={Math.max(0, h)}
                            rx={Math.min(3, slot / 3)}
                            fill={series.color}
                          />
                        );
                      })}
                    </g>
                  );
                }
                return (
                  <g key={point.id} {...mark(point)}>
                    {visible.map((series) => {
                      const h =
                        ((point.values[series.index] || 0) / axisMax) *
                        plotHeight;
                      y -= h;
                      return (
                        <rect
                          key={series.id}
                          x={left + step * index + (step - barWidth) / 2}
                          y={y}
                          width={barWidth}
                          height={Math.max(0, h - 2)}
                          rx={series.index === topIndex ? 4 : 0}
                          fill={series.color}
                        />
                      );
                    })}
                    {!compact && points.length <= 31 && total(point) > 0 && (
                      <text
                        x={left + step * (index + 0.5)}
                        y={y - 5}
                        textAnchor="middle"
                        fill={ink}
                        fontSize="10"
                      >
                        {short(total(point))}
                      </text>
                    )}
                  </g>
                );
              })
            ) : (
              <>
                {visible.map((series) => {
                  const coords = points.map((point, index) => [
                    left + step * (index + 0.5),
                    top +
                      plotHeight *
                        (1 - (point.values[series.index] || 0) / axisMax),
                  ]);
                  const line = coords.map(([x, y]) => `${x},${y}`).join(' ');
                  return (
                    <g key={series.id}>
                      <polygon
                        points={`${left + step * 0.5},${top + plotHeight} ${line} ${left + step * (points.length - 0.5)},${top + plotHeight}`}
                        fill={`url(#${gradientId}-${series.index})`}
                      />
                      <polyline
                        points={line}
                        fill="none"
                        stroke={series.color}
                        strokeWidth="2"
                      />
                      {points.length <= 31 &&
                        coords.map(([x, y], i) => (
                          <circle
                            key={points[i].id}
                            cx={x}
                            cy={y}
                            r="3"
                            fill={series.color}
                          />
                        ))}
                    </g>
                  );
                })}
                {tip && (
                  <line
                    x1={left + step * (points.indexOf(tip.point) + 0.5)}
                    x2={left + step * (points.indexOf(tip.point) + 0.5)}
                    y1={top}
                    y2={top + plotHeight}
                    stroke={muted}
                    strokeDasharray="3 3"
                  />
                )}
                {points.map((point, index) => (
                  <rect
                    key={point.id}
                    x={left + index * step}
                    y={top}
                    width={step}
                    height={plotHeight}
                    fill="transparent"
                    {...mark(point)}
                  />
                ))}
              </>
            )}
            {points.map(
              (point, index) =>
                (!dataset.grouping ||
                  index % Math.max(1, Math.ceil(60 / step)) === 0) && (
                  <text
                    key={point.id}
                    x={left + step * (index + 0.5)}
                    y={height - 10}
                    textAnchor="middle"
                    fill={muted}
                    fontSize="10"
                  >
                    {dataset.grouping
                      ? point.label
                      : shorten(point.label, Math.max(3, Math.floor(step / 6)))}
                  </text>
                ),
            )}
          </>
        )}
        {kind === 'bar' && compact && points.length > 5 && (
          <text x={left} y={height - 2} fill={muted} fontSize="10">
            +{points.length - 5} mục khác
          </text>
        )}
      </svg>
      {kind === 'donut' && compact && max > 0 && (
        <ul className="text-muted-foreground min-w-0 flex-1 space-y-1 overflow-hidden text-xs">
          {legendRows.map((point, index) => (
            <li key={point.id} className="flex items-center gap-1">
              <span
                className="size-2 shrink-0 rounded-sm"
                style={{
                  backgroundColor:
                    point.color ||
                    dataset.series[index % dataset.series.length]?.color,
                }}
              />
              <span className="truncate">{point.label}</span>
              <span className="shrink-0">
                {number(total(point))} · {percent(total(point), donutTotal)}%
              </span>
            </li>
          ))}
        </ul>
      )}
      {!compact &&
        tip &&
        createPortal(
          <div
            role="tooltip"
            className="pointer-events-none fixed z-[110] max-w-64 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 shadow-lg"
            style={{
              left: Math.max(8, Math.min(tip.x, window.innerWidth - 264)),
              top: Math.max(8, Math.min(tip.y + 10, window.innerHeight - 180)),
            }}
          >
            <p className="mb-1 font-semibold">{tip.point.fullLabel}</p>
            {tip.point.details ? (
              <dl className="space-y-0.5">
                {tip.point.details.map(({ label, value }) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt>{label}</dt>
                    <dd className="text-right font-medium tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <>
                {visible.map((series) => (
                  <p key={series.id} className="flex gap-1">
                    <span
                      style={{
                        color:
                          kind === 'donut'
                            ? (tip.point.color ?? series.color)
                            : series.color,
                      }}
                    >
                      ●
                    </span>
                    {series.label}:{' '}
                    {number(tip.point.values[series.index] || 0)}
                    {shareBase(tip.point) > 0 &&
                      ` (${percent(tip.point.values[series.index] || 0, shareBase(tip.point))}%)`}
                  </p>
                ))}
                {visible.length > 1 && (
                  <p className="mt-1 font-semibold">
                    Tổng: {number(total(tip.point))}
                  </p>
                )}
              </>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
