import { useState } from 'react';
import {
  BadgeDollarSign,
  Building2,
  ClipboardList,
  TriangleAlert,
} from 'lucide-react';
import { useResource } from '@/shared/hooks/use-resource';
import { dateRange } from '../date-ranges';
import { penaltyApi } from '../penalty.api';
import { penaltyDatasets } from '../penalty-charts';
import { fineText } from '../penalty-values';
import type { PenaltySummaryFilter } from '../types/penalty.types';
import { ChartGrid } from './chart-grid';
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
  const summary = useResource(
    validRange(filters) ? JSON.stringify([resourceKey, filters]) : null,
    () => penaltyApi.summary(filters),
  );
  const data = summary.data;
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
      {data && validRange(filters) && (
        <>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              {
                label: 'Cơ sở bị xử phạt',
                value: data.facilities.toLocaleString('vi-VN'),
                icon: Building2,
                tone: 'bg-blue-50 text-blue-700',
              },
              {
                label: 'Tồn tại thiếu sót',
                value: data.shortcomingCount.toLocaleString('vi-VN'),
                icon: ClipboardList,
                tone: 'bg-amber-50 text-amber-700',
              },
              {
                label: 'Hành vi VPHC',
                value: data.violationCount.toLocaleString('vi-VN'),
                icon: TriangleAlert,
                tone: 'bg-orange-50 text-orange-700',
              },
              {
                label: 'Tiền phạt',
                value: fineText(data.fineMillions),
                icon: BadgeDollarSign,
                tone: 'bg-emerald-50 text-emerald-700',
              },
            ].map(({ label, value, icon: Icon, tone }) => (
              <div key={label} className={`rounded-xl p-3 ${tone}`}>
                <dt className="flex items-center gap-2 text-sm font-medium">
                  <Icon size={18} aria-hidden />
                  {label}
                </dt>
                <dd className="mt-2 text-2xl font-bold tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <ChartGrid
            range={filters}
            datasets={penaltyDatasets(data, filters)}
          />
        </>
      )}
    </div>
  );
}
