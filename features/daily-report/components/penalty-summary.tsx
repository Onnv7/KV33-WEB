import { useState } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { dateRange } from '../date-ranges';
import { penaltyApi } from '../penalty.api';
import { penaltyBreakdowns, penaltyTotalLines } from '../penalty-breakdowns';
import { penaltyDatasets, penaltyPointFilter } from '../penalty-charts';
import type { ChartPoint } from '../types/chart.types';
import type {
  PenaltyFilter,
  PenaltySummaryFilter,
} from '../types/penalty.types';
import { ChartGrid } from './chart-grid';
import { PenaltyBreakdownCards } from './penalty-breakdown-cards';
import { PenaltyDetailModal } from './penalty-detail-modal';
import { PenaltySummaryCards } from './penalty-summary-cards';
import {
  DateRangeFilter,
  filterPanel,
  LoadError,
  OfficerFilter,
  type OfficerResource,
  validRange,
} from './report-controls';

export function PenaltySummary({
  resourceKey,
  officers,
}: {
  resourceKey: string;
  officers?: OfficerResource;
}) {
  const [filters, setFilters] = useState<PenaltySummaryFilter>(() =>
    dateRange('today'),
  );
  const [detail, setDetail] = useState<{
    title: string;
    filters: PenaltyFilter;
    totals?: ChartPoint['details'];
  } | null>(null);
  const summary = useResource(
    validRange(filters) ? JSON.stringify([resourceKey, filters]) : null,
    () => penaltyApi.summary(filters),
  );
  const data = summary.data;
  const breakdowns = data && penaltyBreakdowns(data);

  function openDetail(
    title: string,
    patch: Partial<PenaltyFilter>,
    totals?: ChartPoint['details'],
  ) {
    setDetail({ title, filters: { ...filters, ...patch }, totals });
  }

  return (
    <div className="space-y-3">
      <div className={filterPanel}>
        <div>
          <p className="mb-1 text-sm font-medium">Ngày báo cáo xử phạt</p>
          <DateRangeFilter
            range={filters}
            onChange={(range) => setFilters({ ...filters, ...range })}
          />
        </div>
        <OfficerFilter
          resource={officers}
          value={filters.officerId}
          onChange={(officerId) =>
            setFilters({ ...filters, officerId: officerId || undefined })
          }
        />
      </div>
      {summary.error && (
        <LoadError retry={summary.retry}>
          Không tải được số liệu tổng hợp.
        </LoadError>
      )}
      {summary.loading && (
        <p role="status" className="text-muted-foreground text-sm">
          Đang tải số liệu tổng hợp…
        </p>
      )}
      {data && breakdowns && (
        <>
          <PenaltySummaryCards
            data={data}
            onSelect={(title) => openDetail(title, {}, penaltyTotalLines(data))}
          />
          <PenaltyBreakdownCards
            breakdowns={breakdowns}
            totalFine={data.fineMillions}
            onSelect={(title, patch, totals) =>
              openDetail(title, patch, penaltyTotalLines(totals))
            }
          />
          <ChartGrid
            range={filters}
            datasets={penaltyDatasets(data, filters, breakdowns)}
            onPointSelect={(dataset, point) =>
              openDetail(
                `${dataset.title} · ${point.fullLabel}`,
                penaltyPointFilter(dataset, point, breakdowns),
                point.details,
              )
            }
          />
        </>
      )}
      {detail && (
        <PenaltyDetailModal {...detail} onClose={() => setDetail(null)} />
      )}
    </div>
  );
}
