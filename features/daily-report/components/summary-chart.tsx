import type { ReactNode } from 'react';
import {
  barTotal,
  percent,
  type ChartBar,
  type ChartPart,
} from '../summary-charts';

export function SummaryPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-border bg-card min-w-0 rounded-xl border p-4">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function ChartLegend({ parts }: { parts: ChartPart[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
      {parts.map(({ label, color }) => (
        <li key={label} className="flex items-center gap-1.5">
          <Swatch color={color} />
          {label}
        </li>
      ))}
    </ul>
  );
}

function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      className="size-2.5 shrink-0 rounded-sm"
      style={{ backgroundColor: color }}
    />
  );
}

function Track({ bar, scale }: { bar: ChartBar; scale: number }) {
  const total = barTotal(bar);
  const parts = bar.parts.filter(({ value }) => value > 0);
  return (
    <div
      tabIndex={0}
      role="img"
      aria-label={`${bar.label}: ${bar.parts.map(({ label, value }) => `${label} ${value}`).join(', ')}`}
      className="group focus-visible:outline-primary relative flex h-6 items-center rounded outline-offset-2"
    >
      <div className="bg-border/60 absolute inset-x-0 h-px" />
      <div
        className="relative flex h-3.5 gap-0.5 transition group-hover:brightness-110"
        style={{ width: `${scale === 0 ? 0 : (total / scale) * 100}%` }}
      >
        {parts.map(({ label, value, color }) => (
          <div
            key={label}
            className="min-w-1 last:rounded-r"
            style={{ flexGrow: value, flexBasis: 0, backgroundColor: color }}
          />
        ))}
      </div>
      <div
        role="presentation"
        className="border-border bg-card pointer-events-none invisible absolute bottom-full left-1/2 z-20 mb-1 w-max max-w-64 -translate-x-1/2 rounded-lg border px-3 py-2 text-xs opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
      >
        <p className="mb-1 font-medium">{bar.label}</p>
        {bar.parts.map(({ label, value, color }) => (
          <p key={label} className="flex items-center gap-1.5">
            <Swatch color={color} />
            <strong className="tabular-nums">{value}</strong>
            <span className="text-muted-foreground">
              {label} · {percent(value, total)}%
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

export function CompositionChart({ bars }: { bars: ChartBar[] }) {
  return (
    <div className="space-y-4">
      {bars.map((bar) => {
        const total = barTotal(bar);
        return (
          <div key={bar.id}>
            <div className="flex justify-between gap-3 text-sm">
              <span>{bar.label}</span>
              <strong className="tabular-nums">{total}</strong>
            </div>
            <Track bar={bar} scale={total} />
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {bar.parts.map(({ label, value, color }) => (
                <li key={label} className="flex items-center gap-1.5">
                  <Swatch color={color} />
                  {label}
                  <strong className="tabular-nums">{value}</strong>
                  <span className="text-muted-foreground">
                    ({percent(value, total)}%)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function BarList({ bars }: { bars: ChartBar[] }) {
  const scale = Math.max(0, ...bars.map(barTotal));
  if (bars.length === 0)
    return <p className="text-muted-foreground text-sm">Chưa có số liệu.</p>;
  return (
    <ul className="space-y-1.5">
      {bars.map((bar) => (
        <li
          key={bar.id}
          className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm"
        >
          <span className="wrap-anywhere">{bar.label}</span>
          <Track bar={bar} scale={scale} />
          <strong className="text-right tabular-nums">{barTotal(bar)}</strong>
        </li>
      ))}
    </ul>
  );
}
