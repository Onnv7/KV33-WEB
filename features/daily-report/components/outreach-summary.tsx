import { useState } from 'react';
import { useReportSummary } from '../hooks/use-report-summary';
import { facetRows, facetName } from '../facets';
import { loadOutreachSummary } from '../outreach-summary-data';
import {
  outreachHeadlines,
  outreachMetrics,
  outreachTotalLines,
} from '../outreach-breakdowns';
import { outreachDatasets } from '../outreach-charts';
import type { ChartPoint } from '../types/chart.types';
import type { OutreachFilter } from '../types/outreach.types';
import { ChartGrid } from './chart-grid';
import { FacetBreakdown } from './facet-breakdown';
import { FacetControls, FacetPicker } from './facet-controls';
import { FacetHeadlines, facetHeadlineCards } from './facet-headlines';
import { OutreachDetailModal } from './outreach-detail-modal';
import {
  DateRangeFilter,
  filterPanel,
  OfficerFilter,
  type OfficerResource,
} from './report-controls';

export function OutreachSummary({
  resourceKey,
  officers,
}: {
  resourceKey: string;
  officers?: OfficerResource;
}) {
  const summary = useReportSummary(
    resourceKey,
    loadOutreachSummary,
    (facet) =>
      facet === 'officer' || facet === 'ward' || facet.startsWith('column:'),
  );
  const { data, filters, facet } = summary;
  const rows = data ? facetRows(data, facet) : [];
  const [detail, setDetail] = useState<{
    title: string;
    filters: OutreachFilter;
    totals?: ChartPoint['details'];
  } | null>(null);
  function openDetail(
    title: string,
    patch: Partial<OutreachFilter>,
    totals?: ChartPoint['details'],
  ) {
    const { officer, ...rest } = { ...filters, ...patch };
    setDetail({
      title,
      filters: { ...rest, officerId: officer ?? filters.officerId },
      totals,
    });
  }

  return (
    <div className="space-y-3">
      <div className={filterPanel}>
        <div>
          <p className="mb-1 text-sm font-medium">Ngày báo cáo tuyên truyền</p>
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
              outreachHeadlines(data.sumColumns),
              data.totals,
              rows,
              facet,
            )}
            onSelect={({ label }) =>
              openDetail(
                label,
                {},
                outreachTotalLines(data.totals, data.sumColumns),
              )
            }
          />
          <FacetBreakdown
            facet={facet}
            label={
              summary.dimensions.find(({ key }) => key === facet)?.label ?? ''
            }
            note={
              facet === 'ward' || facet === 'officer'
                ? 'Mục chưa phân loại không hỗ trợ lọc chi tiết.'
                : summary.dimensions.find(({ key }) => key === facet)?.note
            }
            rows={rows}
            totals={data.totals}
            metrics={outreachMetrics(data.sumColumns)}
            activeId={filters[facet]}
            onOpen={(row) =>
              row.id === 'none' && (facet === 'officer' || facet === 'ward')
                ? undefined
                : openDetail(
                    facetName(facet, row),
                    { [facet]: row.id },
                    outreachTotalLines(row, data.sumColumns),
                  )
            }
            onFilter={(row) => {
              if (
                row.id !== 'none' ||
                (facet !== 'officer' && facet !== 'ward')
              )
                summary.applyItem(row);
            }}
          />
          <ChartGrid
            range={filters}
            datasets={outreachDatasets(data, filters, facet, rows)}
            onPointSelect={(dataset, point) =>
              point.id === 'none' &&
              (dataset.facet === 'officer' || dataset.facet === 'ward')
                ? undefined
                : openDetail(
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
        <OutreachDetailModal {...detail} onClose={() => setDetail(null)} />
      )}
    </div>
  );
}
