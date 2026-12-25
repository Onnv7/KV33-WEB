'use client';

import type { StatisticGroup } from '@/features/facility/statistics/facility-statistics-data';
import { formatNumber } from '@/shared/format-number';

type StatisticDetailGroupProps = {
  group: StatisticGroup;
};

export function StatisticFacilityTab({ group }: StatisticDetailGroupProps) {
  const Icon = group.icon;

  return (
    <section className="border-border rounded-xl border p-4">
      <div className="mb-3 flex items-center gap-2">
        <Icon size={17} className="text-primary" />

        <h3 className="text-sm font-semibold">{group.title}</h3>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {group.items.map((item) => (
          <div
            key={item.label}
            className="bg-muted/50 flex items-center justify-between gap-3 rounded-lg px-3 py-3"
          >
            <span className="text-muted-foreground text-sm">{item.label}</span>

            <span className="shrink-0 text-base font-semibold tabular-nums">
              {formatNumber(item.value)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
