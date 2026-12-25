'use client';

import { useState } from 'react';
import { ChartNoAxesCombined, ChevronDown } from 'lucide-react';
import { FacilityStatisticsComponent } from '@/features/facility/components/statistics/statistics-component';

export function FacilityListHeader({
  title,
  batchId,
  accountId,
  reloadCount,
}: {
  title: string;
  batchId: string;
  accountId?: string;
  reloadCount: number;
}) {
  const [showStatistics, setShowStatistics] = useState(false);

  return (
    <header className="shrink-0 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-foreground text-xl font-bold tracking-tight">
          {title}
        </h1>
        <button
          type="button"
          aria-expanded={showStatistics}
          onClick={() => setShowStatistics(!showStatistics)}
          className="border-border bg-card hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"
        >
          <ChartNoAxesCombined size={16} /> Thống kê
          <ChevronDown
            size={14}
            className={showStatistics ? 'rotate-180' : ''}
          />
        </button>
      </div>
      {showStatistics && (
        <FacilityStatisticsComponent
          batchId={batchId}
          accountId={accountId}
          reloadCount={reloadCount}
        />
      )}
    </header>
  );
}
