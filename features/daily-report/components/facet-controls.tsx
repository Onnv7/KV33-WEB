import { useId } from 'react';
import { X } from 'lucide-react';
import DropList from '@/shared/ui/drop-list';
import type { useReportSummary } from '../hooks/use-report-summary';
import { LoadError } from './report-controls';

export const segmentClass = (selected: boolean) =>
  `rounded-lg px-2.5 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary ${selected ? 'bg-card text-primary shadow-sm' : 'text-foreground hover:bg-card/60'}`;

export function FacetPicker({
  summary,
}: {
  summary: ReturnType<typeof useReportSummary>;
}) {
  const id = useId();
  return (
    <div className="w-full sm:w-64">
      <div className="mb-1.5 flex justify-between gap-2 text-sm">
        <label htmlFor={id} className="font-medium">
          Xem theo
        </label>
        <span className="text-muted-foreground" role="status">
          {summary.loading && 'Đang tải…'}
        </span>
      </div>
      <DropList
        id={id}
        value={summary.facet}
        options={summary.dimensions.map(({ key, label }) => ({
          value: key,
          label,
        }))}
        onChange={(value) => {
          const dimension = summary.dimensions.find(({ key }) => key === value);
          if (dimension) summary.selectFacet(dimension.key);
        }}
      />
    </div>
  );
}

export function FacetControls({
  summary,
}: {
  summary: ReturnType<typeof useReportSummary>;
}) {
  return (
    <>
      {summary.active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {summary.active.map(({ facet, name }) => (
            <button
              key={facet}
              type="button"
              aria-label={`Bỏ lọc ${summary.dimensions.find(({ key }) => key === facet)?.label}: ${name}`}
              className="bg-primary/10 text-primary inline-flex max-w-full items-center gap-1 rounded-full px-3 py-1 text-xs font-medium hover:underline"
              onClick={() => summary.removeItem(facet)}
            >
              <span className="wrap-anywhere">
                {summary.dimensions.find(({ key }) => key === facet)?.label}:{' '}
                {name}
              </span>
              <X size={14} className="shrink-0" aria-hidden />
            </button>
          ))}
          <button
            type="button"
            onClick={summary.clearItems}
            className="text-primary px-2 py-1 text-xs font-semibold hover:underline"
          >
            Xóa tất cả
          </button>
        </div>
      )}
      {summary.error && (
        <LoadError retry={summary.retry}>
          Không tải được số liệu tổng hợp.
        </LoadError>
      )}
    </>
  );
}
