import { useReportSummary } from '../hooks/use-report-summary';
import { reportService } from '../report.service';
import { FacetControls, FacetPicker } from './facet-controls';
import {
  DateRangeFilter,
  filterPanel,
  OfficerFilter,
  type OfficerResource,
} from './report-controls';
import { ReportExport } from './report-export';
import { SummaryResults } from './summary-results';

export function ReportSummary({
  resourceKey,
  officers,
}: {
  resourceKey: string | null;
  officers?: OfficerResource;
}) {
  const summary = useReportSummary(resourceKey, reportService.summary);
  const { filters, valid, data } = summary;

  return (
    <div className="space-y-3">
      <div className={filterPanel}>
        <DateRangeFilter
          range={filters}
          onChange={(range) => summary.changeRange(range)}
        />
        <div className="flex flex-wrap items-end gap-3">
          <OfficerFilter
            resource={officers}
            value={filters.officerId}
            onChange={(officerId) =>
              summary.changeRange({ officerId: officerId || undefined })
            }
          />
          <FacetPicker summary={summary} />
          <ReportExport
            filters={filters}
            disabled={!valid || resourceKey === null}
          />
        </div>
      </div>
      <FacetControls summary={summary} />
      {data && (
        <div
          aria-busy={summary.loading}
          inert={summary.loading}
          className="aria-busy:opacity-70"
        >
          <SummaryResults data={data} summary={summary} />
        </div>
      )}
    </div>
  );
}
