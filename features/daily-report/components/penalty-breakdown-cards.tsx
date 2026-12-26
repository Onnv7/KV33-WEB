import { useState } from 'react';
import {
  dimensions,
  penaltyNumber,
  type PenaltyBreakdowns,
  type PenaltyDimension,
} from '../penalty-breakdowns';
import { fineText } from '../penalty-values';
import { percent } from '../summary-charts';
import type { PenaltyFilter, PenaltyTotals } from '../types/penalty.types';

export function PenaltyBreakdownCards({
  breakdowns,
  totalFine,
  onSelect,
}: {
  breakdowns: PenaltyBreakdowns;
  totalFine: number;
  onSelect: (
    title: string,
    filter: Partial<PenaltyFilter>,
    totals: PenaltyTotals,
  ) => void;
}) {
  const [dimension, setDimension] = useState<PenaltyDimension>('group');

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold">Phân chia theo</h2>
      <div
        role="group"
        aria-label="Phân chia theo"
        className="bg-muted inline-flex flex-wrap gap-1 rounded-xl p-1"
      >
        {(Object.keys(dimensions) as PenaltyDimension[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={dimension === key}
            onClick={() => setDimension(key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${dimension === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {dimensions[key]}
          </button>
        ))}
      </div>
      {breakdowns[dimension].length === 0 && (
        <p className="text-muted-foreground text-sm">Chưa có số liệu.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {breakdowns[dimension].map(({ id, name, totals, filter }) => (
          <button
            key={id}
            type="button"
            aria-haspopup="dialog"
            onClick={() => onSelect(name, filter, totals)}
            className="border-border bg-card hover:border-primary/50 min-w-0 rounded-xl border p-3 text-left shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span className="block font-semibold [overflow-wrap:anywhere]">
              {name}
            </span>
            <span className="text-muted-foreground mt-2 block text-xs">
              Tiền phạt
            </span>
            <span className="flex flex-wrap items-baseline justify-between gap-x-2">
              <span className="text-lg font-bold wrap-anywhere tabular-nums sm:text-xl">
                {fineText(totals.fineMillions)}
              </span>
              <span className="text-muted-foreground text-xs">
                {percent(totals.fineMillions, totalFine)}%
              </span>
            </span>
            <span
              aria-hidden
              className="bg-muted mt-1 block h-1 overflow-hidden rounded-full"
            >
              <span
                className="bg-primary block h-full"
                style={{
                  width: `${totalFine ? Math.min(100, (totals.fineMillions * 100) / totalFine) : 0}%`,
                }}
              />
            </span>
            <span className="mt-3 grid grid-cols-2 gap-2 text-xs">
              {(
                [
                  ['Cơ sở', totals.facilities],
                  ['Lượt xử phạt', totals.penalties],
                  ['Tồn tại', totals.shortcomingCount],
                  ['Hành vi', totals.violationCount],
                ] as const
              ).map(([label, value]) => (
                <span
                  key={label}
                  className="bg-muted flex justify-between gap-1 rounded-md px-2 py-1"
                >
                  <span>{label}</span>
                  <span className="font-semibold tabular-nums">
                    {penaltyNumber(value)}
                  </span>
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
