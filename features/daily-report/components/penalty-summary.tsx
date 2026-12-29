import { useState } from 'react';
import { useReportSummary } from '../hooks/use-report-summary';
import { facetRows, facetName } from '../facets';
import { penaltyApi } from '../penalty.api';
import {
  penaltyHeadlines,
  penaltyMetrics,
  penaltyTotalLines,
} from '../penalty-breakdowns';
import { penaltyDatasets } from '../penalty-charts';
import type { ChartPoint } from '../types/chart.types';
import type { PenaltyFilter } from '../types/penalty.types';
import { ChartGrid } from './chart-grid';
import { FacetBreakdown } from './facet-breakdown';
import { FacetControls, FacetPicker } from './facet-controls';
import { FacetHeadlines, facetHeadlineCards } from './facet-headlines';
import { PenaltyDetailModal } from './penalty-detail-modal';
import {
  DateRangeFilter,
  filterPanel,
  OfficerFilter,
  type OfficerResource,
} from './report-controls';

export function PenaltySummary({
  resourceKey,
  officers,
}: {
  resourceKey: string;
  officers?: OfficerResource;
}) {
  const summary = useReportSummary(resourceKey, penaltyApi.summary);
  const { data, filters, facet } = summary;
  const rows = data ? facetRows(data, facet) : [];
  const [detail, setDetail] = useState<{
    title: string;
    filters: PenaltyFilter;
    totals?: ChartPoint['details'];
  } | null>(null);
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
            onChange={(range) => summary.changeRange(range)}
          />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <OfficerFilter
            resource={officers}
            value={filters.officerId}
            onChange={(officerId) =>
              summary.changeRange({ officerId: officerId || undefined })
            }
          />
          <FacetPicker summary={summary} />
        </div>
      </div>
      <FacetControls summary={summary} />
      {data && (
        <div
          className="space-y-3 aria-busy:opacity-70"
          aria-busy={summary.loading}
          inert={summary.loading}
        >
          <FacetHeadlines
            cards={facetHeadlineCards(
              penaltyHeadlines(data.sumColumns),
              data,
              rows,
              facet,
            )}
            onSelect={({ label }) =>
              openDetail(label, {}, penaltyTotalLines(data, data.sumColumns))
            }
          />
          <FacetBreakdown
            facet={facet}
            label={
              summary.dimensions.find(({ key }) => key === facet)?.label ?? ''
            }
            note={summary.dimensions.find(({ key }) => key === facet)?.note}
            rows={rows}
            totals={data}
            metrics={penaltyMetrics(data.sumColumns)}
            activeId={filters[facet]}
            onOpen={(row) =>
              openDetail(
                facetName(facet, row),
                { [facet]: row.id },
                penaltyTotalLines(row, data.sumColumns),
              )
            }
            onFilter={summary.applyItem}
          />
          <ChartGrid
            range={filters}
            datasets={penaltyDatasets(data, filters, facet, rows)}
            onPointSelect={(dataset, point) =>
              openDetail(
                `${dataset.title} · ${point.fullLabel}`,
                dataset.facet
                  ? { [dataset.facet]: point.id }
                  : { from: point.from, to: point.to },
                point.details,
              )
            }
          />
        </div>
      )}
      {detail && (
        <PenaltyDetailModal {...detail} onClose={() => setDetail(null)} />
      )}
    </div>
  );
}
