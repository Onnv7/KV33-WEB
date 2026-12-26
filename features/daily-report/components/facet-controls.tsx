import { X } from 'lucide-react';
import type { useReportSummary } from '../hooks/use-report-summary';
import { LoadError } from './report-controls';

export const segmentClass = (selected: boolean) =>
  `rounded-lg px-2.5 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary ${selected ? 'bg-card text-primary shadow-sm' : 'text-foreground hover:bg-card/60'}`;

export function FacetControls({
  summary,
}: {
  summary: ReturnType<typeof useReportSummary>;
}) {
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-sm font-semibold">Xem theo</span>
        <div
          role="group"
          aria-label="Xem theo"
          className="bg-muted flex flex-wrap gap-1 rounded-xl p-1"
        >
          {summary.dimensions.map(({ key: facet, label }) => (
            <button
              key={facet}
              type="button"
              aria-pressed={facet === summary.facet}
              className={segmentClass(facet === summary.facet)}
              onClick={() => summary.selectFacet(facet)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-muted-foreground text-sm" role="status">
          {summary.loading && 'Đang tải…'}
        </span>
      </div>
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
