import { useState } from 'react';
import { RowAction } from '@/shared/ui/row-action';
import { ArrowDown, ArrowUp, Eye, ListFilter } from 'lucide-react';
import {
  appendixNote,
  facetLabels,
  facetName,
  formatMetric,
  type Metric,
} from '../facets';
import { percent } from '../summary-charts';
import type { Facet, FacetItem, FacetRow } from '../types/facet.types';
import { segmentClass } from './facet-controls';

type Sort = { key: string; direction: 'ascending' | 'descending' };

export function FacetBreakdown<T>({
  facet,
  rows,
  totals,
  metrics,
  activeId,
  onOpen,
  onFilter,
}: {
  facet: Facet;
  rows: FacetRow<T>[];
  totals: T;
  metrics: [Metric<T>, ...Metric<T>[]];
  activeId?: string;
  onOpen: (row: FacetRow<T>) => void;
  onFilter: (row: FacetItem) => void;
}) {
  const [view, setView] = useState<'cards' | 'table'>('cards');
  const [expandedFacet, setExpandedFacet] = useState<Facet>();
  const [sort, setSort] = useState<Sort>();
  const [main, ...others] = metrics;
  const total = main.value(totals);
  const expanded = expandedFacet === facet;

  function heading(key: string, label: string, numeric = false) {
    const direction = sort?.key === key ? sort.direction : undefined;
    const Arrow = direction === 'ascending' ? ArrowUp : ArrowDown;
    return (
      <th
        key={key}
        scope="col"
        aria-sort={direction}
        className={numeric ? 'text-right' : 'text-left'}
      >
        <button
          type="button"
          className="inline-flex items-center gap-1 p-2 text-current hover:underline"
          onClick={() =>
            setSort({
              key,
              direction:
                direction === 'ascending' || (!direction && numeric)
                  ? 'descending'
                  : 'ascending',
            })
          }
        >
          {label}
          {direction && <Arrow size={12} aria-hidden />}
        </button>
      </th>
    );
  }

  const ranked = [...rows].sort((a, b) => main.value(b) - main.value(a));
  const ordered = sort
    ? [...rows].sort((a, b) => {
        const metric =
          sort.key === 'share'
            ? main
            : metrics.find(({ key }) => String(key) === sort.key);
        const names = facetName(facet, a).localeCompare(
          facetName(facet, b),
          'vi',
        );
        const difference = metric ? metric.value(a) - metric.value(b) : names;
        return difference * (sort.direction === 'ascending' ? 1 : -1) || names;
      })
    : ranked;

  const actions = (row: FacetRow<T>) => (
    <FacetRowActions
      alreadyFiltered={row.id === activeId}
      onOpen={() => onOpen(row)}
      onFilter={() => onFilter(row)}
    />
  );

  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">
          Chi tiết theo {facetLabels[facet].toLocaleLowerCase('vi')}
        </h2>
        <div
          role="group"
          aria-label="Hiển thị chi tiết"
          className="bg-muted inline-flex gap-1 rounded-xl p-1"
        >
          <button
            type="button"
            aria-pressed={view === 'cards'}
            className={segmentClass(view === 'cards')}
            onClick={() => setView('cards')}
          >
            Thẻ
          </button>
          <button
            type="button"
            aria-pressed={view === 'table'}
            className={segmentClass(view === 'table')}
            onClick={() => setView('table')}
          >
            Bảng
          </button>
        </div>
      </div>
      {facet === 'appendix' && (
        <p className="text-muted-foreground text-xs">{appendixNote}</p>
      )}
      {rows.length === 0 ? (
        <p className="text-muted-foreground text-sm">Chưa có số liệu.</p>
      ) : view === 'table' ? (
        <div className="border-border bg-card max-h-[30rem] overflow-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted sticky top-0 whitespace-nowrap">
              <tr>
                {heading('name', facetLabels[facet])}
                {heading(String(main.key), main.label, true)}
                {heading('share', 'Tỷ lệ', true)}
                {others.map(({ key, label }) =>
                  heading(String(key), label, true),
                )}
                <th scope="col" className="px-2 text-right">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {ordered.map((row) => (
                <tr key={row.id} className="border-border border-t">
                  <th
                    scope="row"
                    className="min-w-32 p-2 text-left font-medium wrap-anywhere"
                  >
                    {facetName(facet, row)}
                  </th>
                  <td className="p-2 text-right whitespace-nowrap tabular-nums">
                    {formatMetric(main, row)}
                  </td>
                  <td className="p-2 text-right tabular-nums">
                    {percent(main.value(row), total)}%
                  </td>
                  {others.map((metric) => (
                    <td
                      key={String(metric.key)}
                      className="p-2 text-right tabular-nums"
                    >
                      {formatMetric(metric, row)}
                    </td>
                  ))}
                  <td className="px-2 text-right">{actions(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div
            className={`grid gap-3 sm:grid-cols-2 ${rows.length === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}
          >
            {(expanded ? ranked : ranked.slice(0, 6)).map((row) => (
              <article
                key={row.id}
                className="border-border bg-card min-w-0 rounded-xl border p-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-1">
                  <h3 className="min-w-0 py-1 font-semibold wrap-anywhere">
                    {facetName(facet, row)}
                  </h3>
                  {actions(row)}
                </div>
                <p className="text-muted-foreground text-xs">{main.label}</p>
                <p className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-lg font-bold tabular-nums">
                    {formatMetric(main, row)}
                  </span>
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {percent(main.value(row), total)}%
                  </span>
                </p>
                <div
                  aria-hidden
                  className="bg-muted mt-1 h-1 overflow-hidden rounded-full"
                >
                  <div
                    className="bg-primary h-full"
                    style={{
                      width: `${total ? Math.min(100, (main.value(row) / total) * 100) : 0}%`,
                    }}
                  />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  {others.map((metric) => (
                    <div
                      key={String(metric.key)}
                      className="bg-muted flex justify-between gap-1 rounded-md px-2 py-1"
                    >
                      <dt>{metric.label}</dt>
                      <dd className="font-semibold tabular-nums">
                        {formatMetric(metric, row)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          {rows.length > 6 && (
            <button
              type="button"
              aria-expanded={expanded}
              className="text-primary text-sm font-semibold hover:underline"
              onClick={() => setExpandedFacet(expanded ? undefined : facet)}
            >
              {expanded ? 'Thu gọn' : `Xem tất cả (${rows.length})`}
            </button>
          )}
        </>
      )}
    </section>
  );
}

function FacetRowActions({
  alreadyFiltered,
  onOpen,
  onFilter,
}: {
  alreadyFiltered: boolean;
  onOpen: () => void;
  onFilter: () => void;
}) {
  return (
    <span className="inline-flex shrink-0">
      <RowAction icon={Eye} label="Xem danh sách" onClick={onOpen} />
      <RowAction
        icon={ListFilter}
        label="Lọc theo mục này"
        disabled={alreadyFiltered}
        onClick={onFilter}
      />
    </span>
  );
}
