import { useState } from 'react';
import { dateRange } from '../date-ranges';
import { useReportSummary } from '../hooks/use-report-summary';
import type { SummaryFilter } from '../types/report.types';
import {
  DateRangeFilter,
  filterPanel,
  LoadError,
  OfficerFilter,
  type OfficerResource,
  validRange,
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
  const [filters, setFilters] = useState<SummaryFilter>(() =>
    dateRange('today'),
  );
  const valid = validRange(filters);
  const summary = useReportSummary(valid ? resourceKey : null, filters);

  return (
    <div className="space-y-3">
      <div className={filterPanel}>
        <DateRangeFilter
          range={filters}
          onChange={(range) => setFilters({ ...filters, ...range })}
        />
        <div className="flex flex-wrap items-end gap-3">
          <OfficerFilter
            resource={officers}
            value={filters.officerId}
            onChange={(officerId) =>
              setFilters({ ...filters, officerId: officerId || undefined })
            }
          />
          <ReportExport
            filters={filters}
            disabled={!valid || resourceKey === null}
          />
        </div>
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
      {summary.data && <SummaryResults data={summary.data} range={filters} />}
    </div>
  );
}
