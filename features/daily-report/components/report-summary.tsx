import { useState } from 'react';
import { Badge } from '@/shared/ui/badge';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { dateRange } from '../date-ranges';
import { useReportSummary } from '../hooks/use-report-summary';
import {
  officerCountKeys,
  officerCountLabels,
  summaryBreakdowns,
  totalKeys,
  totalLabels,
} from '../summary-labels';
import type {
  ReportSummary as Summary,
  SummaryFilter,
} from '../types/report.types';
import {
  DateRangeFilter,
  filterPanel,
  LoadError,
  OfficerFilter,
  type OfficerResource,
  validRange,
} from './report-controls';
import { ReportExport } from './report-export';

const officerColumns: ColumnDef<Summary['officers'][number]>[] = [
  { id: 'officer', header: 'Cán bộ', accessorKey: 'officerName' },
  ...officerCountKeys.map((key) => ({
    id: key,
    header: officerCountLabels[key],
    accessorKey: key,
  })),
];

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
      {summary.data && <SummaryResults data={summary.data} />}
    </div>
  );
}

function SummaryResults({ data }: { data: Summary }) {
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {totalKeys.map((key) => (
          <div
            key={key}
            className="border-border bg-card rounded-xl border p-3"
          >
            <dt className="text-muted-foreground text-sm">
              {totalLabels[key]}
            </dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">
              {data[key]}
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-3 md:grid-cols-2">
        {summaryBreakdowns(data).map(({ title, rows }) => (
          <section
            key={title}
            className="border-border bg-card rounded-xl border p-3"
          >
            <h2 className="mb-2 text-sm font-semibold">{title}</h2>
            <table className="w-full text-sm">
              <tbody>
                {rows.map(({ id, label, value, tone }) => (
                  <tr key={id} className="border-border border-t">
                    <th
                      scope="row"
                      className="py-1.5 pr-3 text-left font-normal wrap-anywhere"
                    >
                      {tone ? <Badge tone={tone}>{label}</Badge> : label}
                    </th>
                    <td className="py-1.5 text-right font-medium tabular-nums">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
      <h2 className="text-sm font-semibold">Kết quả theo cán bộ</h2>
      <div className="h-72">
        <DataTable
          tableId="daily-report-summary-officers"
          columns={officerColumns}
          data={data.officers}
          getRowId={(row) => row.officerId}
          emptyMessage="Không có số liệu theo cán bộ trong khoảng đã chọn."
        />
      </div>
    </div>
  );
}
