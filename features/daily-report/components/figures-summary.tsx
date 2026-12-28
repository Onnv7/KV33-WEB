'use client';

import { useId, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { formatDate } from '@/shared/format-date';
import { formatNumber } from '@/shared/format-number';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import TextInput from '@/shared/ui/text-input';
import { useDailyReport } from '../context/daily-report-context';
import { dateRange } from '../date-ranges';
import { figuresApi } from '../figures.api';
import type {
  FigureValues,
  FiguresSummary as Summary,
} from '../types/figures.types';
import { headerCell } from './figures-table';
import {
  filterPanel,
  LoadError,
  secondaryButton,
  validRange,
} from './report-controls';

export function FiguresSummary() {
  const { resourceKey } = useDailyReport();
  const toast = useToast();
  const id = useId();
  const [range, setRange] = useState(() => ({
    from: dateRange('month').from,
    to: todayInVietnam(),
  }));
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const summary = useResource(
    validRange(range)
      ? `figures-summary:${resourceKey}:${range.from}:${range.to}`
      : null,
    () => figuresApi.summary(range),
  );
  const data = validRange(range) ? summary.data : undefined;

  async function download() {
    if (!data || lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const { downloadFiguresWorkbook } = await import('../figures-excel');
      await downloadFiguresWorkbook(range, data);
      toast.success({
        title: 'Đã xuất Excel',
        message: 'Đã xuất số liệu tổng hợp.',
      });
    } catch {
      toast.error({
        title: 'Không thể xuất Excel',
        message: 'Không tạo được tệp Excel. Vui lòng thử lại.',
      });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className={filterPanel}>
        <div className="flex flex-wrap items-end gap-3">
          {(['from', 'to'] as const).map((field) => (
            <div key={field}>
              <TextInput
                id={`${id}-${field}`}
                variant="compact"
                type="date"
                label={field === 'from' ? 'Từ ngày' : 'Đến ngày'}
                value={range[field]}
                onChange={(event) =>
                  setRange({ ...range, [field]: event.target.value })
                }
              />
            </div>
          ))}
          <button
            type="button"
            className={`${secondaryButton} h-10`}
            disabled={!data || busy}
            onClick={() => void download()}
          >
            <Download size={16} aria-hidden />
            {busy ? 'Đang xuất…' : 'Xuất Excel'}
          </button>
        </div>
        {!validRange(range) && (
          <p role="alert" className="text-destructive text-sm">
            Chọn đủ hai ngày và bảo đảm ngày bắt đầu không sau ngày kết thúc.
          </p>
        )}
      </div>
      {summary.error && (
        <LoadError retry={summary.retry}>Không tải được số liệu.</LoadError>
      )}
      {summary.loading && (
        <p role="status" className="text-muted-foreground text-sm">
          Đang tải số liệu…
        </p>
      )}
      {data && (
        <>
          <SummaryTable
            title="Cán bộ"
            summary={data}
            rows={data.byOfficer.map((row) => ({
              key: row.officerId ?? 'none',
              name: row.officerName ?? '—',
              values: row.values,
            }))}
          />
          <SummaryTable
            title="Ngày"
            summary={data}
            rows={data.byDay.map((row) => ({
              key: row.day,
              name: formatDate(row.day),
              values: row.values,
            }))}
          />
        </>
      )}
    </div>
  );
}

function SummaryTable({
  title,
  summary,
  rows,
}: {
  title: string;
  summary: Summary;
  rows: { key: string; name: string; values: FigureValues }[];
}) {
  const cells = (values: FigureValues) =>
    summary.columns.map((column) => (
      <td key={column.id} className="px-3 py-2 text-center tabular-nums">
        {formatNumber(values[column.id] ?? 0)}
      </td>
    ));
  return (
    <section className="space-y-1.5">
      <h3 className="font-semibold">Tổng hợp theo {title.toLowerCase()}</h3>
      <div className="bg-card border-border overflow-x-auto rounded-xl border">
        <table className="w-full min-w-max border-collapse text-sm">
          <thead className="bg-muted">
            <tr>
              <th className={`${headerCell} text-muted-foreground text-center`}>
                {title}
              </th>
              {summary.columns.map((column) => (
                <th
                  key={column.id}
                  className={`${headerCell} text-muted-foreground text-center`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={summary.columns.length + 1}
                  className="text-muted-foreground py-8 text-center"
                >
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.key}
                  className="hover:bg-muted/40 transition-colors"
                >
                  <td className="px-3 py-2 text-center">{row.name}</td>
                  {cells(row.values)}
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-muted border-border border-t font-semibold">
              <td className="px-3 py-2 text-center">Tổng cộng</td>
              {cells(summary.totals)}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
