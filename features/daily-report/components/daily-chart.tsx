import { useState, type FocusEvent, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { chartColors, dayColumns } from '../summary-charts';
import type { DateRange, ReportSummary } from '../types/report.types';
import { ChartLegend, SummaryPanel } from './summary-chart';

type Column = ReturnType<typeof dayColumns>['columns'][number];
type Tooltip = { column: Column; left: number; top: number };

export function DailyChart({
  data,
  range,
}: {
  data: ReportSummary;
  range: DateRange;
}) {
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const { columns, monthly } = dayColumns(
    data.byDay,
    range.from,
    range.to,
    todayInVietnam(),
  );
  const max = Math.max(0, ...columns.map((column) => column.visits));
  const step = Math.max(1, Math.ceil(max / 4));
  const tickCount = Math.max(1, Math.ceil(max / step));
  const scale = step * tickCount;
  const labelStep = Math.max(1, Math.ceil(columns.length / 8));
  const showTooltip = (
    event: MouseEvent<HTMLDivElement> | FocusEvent<HTMLDivElement>,
    column: Column,
  ) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setTooltip({
      column,
      left: Math.max(
        105,
        Math.min(window.innerWidth - 105, bounds.left + bounds.width / 2),
      ),
      top: bounds.top,
    });
  };

  return (
    <SummaryPanel
      title={
        monthly
          ? 'Lượt kiểm tra theo tháng báo cáo'
          : 'Lượt kiểm tra theo ngày báo cáo'
      }
    >
      {data.visits === 0 ? (
        <p className="text-muted-foreground py-8 text-center text-sm">
          Chưa có lượt kiểm tra nào trong khoảng ngày này để vẽ biểu đồ.
        </p>
      ) : (
        <>
          <ChartLegend
            parts={[
              { label: 'Đúng hạn', value: 0, color: chartColors.blue },
              { label: 'Báo bù', value: 0, color: chartColors.orange },
            ]}
          />
          <div
            className="overflow-x-auto sm:overflow-visible"
            onScroll={() => setTooltip(null)}
          >
            <div className="min-w-[640px] pt-8 sm:min-w-0">
              <div className="border-border relative ml-9 h-56 border-b">
                {Array.from({ length: tickCount + 1 }, (_, index) => (
                  <div
                    key={index}
                    className="border-border/50 absolute inset-x-0 border-t"
                    style={{ bottom: `${(index / tickCount) * 100}%` }}
                  >
                    <span className="text-muted-foreground absolute -top-2 right-full mr-2 text-xs tabular-nums">
                      {index * step}
                    </span>
                  </div>
                ))}
                <div className="absolute inset-0 flex">
                  {columns.map((column, index) => {
                    const onTime = column.visits - column.late;
                    return (
                      <div
                        key={column.day}
                        className="relative flex min-w-0 flex-1 justify-center px-0.5"
                        tabIndex={0}
                        role="img"
                        aria-label={`${column.label}: Đúng hạn ${onTime}, Báo bù ${column.late}, tổng ${column.visits}`}
                        onMouseEnter={(event) => showTooltip(event, column)}
                        onMouseLeave={() => setTooltip(null)}
                        onFocus={(event) => showTooltip(event, column)}
                        onBlur={() => setTooltip(null)}
                      >
                        <div className="relative flex h-full w-full max-w-6 flex-col justify-end">
                          {columns.length <= 31 && (
                            <span className="text-foreground mb-1 text-center text-xs tabular-nums">
                              {column.visits}
                            </span>
                          )}
                          {column.late > 0 && (
                            <div
                              className="rounded-t"
                              style={{
                                height: `${(column.late / scale) * 100}%`,
                                backgroundColor: chartColors.orange,
                                marginBottom: onTime > 0 ? 2 : 0,
                              }}
                            />
                          )}
                          {onTime > 0 && (
                            <div
                              className={column.late === 0 ? 'rounded-t' : ''}
                              style={{
                                height: `${(onTime / scale) * 100}%`,
                                backgroundColor: chartColors.blue,
                              }}
                            />
                          )}
                        </div>
                        {index % labelStep === 0 && (
                          <span className="text-muted-foreground absolute top-full mt-2 text-xs whitespace-nowrap">
                            {column.label}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="h-8" />
            </div>
          </div>
          {tooltip &&
            createPortal(
              <div
                role="tooltip"
                className="border-border bg-card pointer-events-none fixed z-50 w-max rounded-lg border px-3 py-2 text-xs shadow-lg"
                style={{
                  left: tooltip.left,
                  top: Math.max(110, tooltip.top - 8),
                  transform: 'translate(-50%, -100%)',
                }}
              >
                <p className="mb-1 font-medium">{tooltip.column.label}</p>
                <p>Đúng hạn: {tooltip.column.visits - tooltip.column.late}</p>
                <p>Báo bù: {tooltip.column.late}</p>
                <p>Tổng: {tooltip.column.visits}</p>
              </div>,
              document.body,
            )}
        </>
      )}
      <p className="text-muted-foreground mt-3 text-xs">
        Chỉ tính lịch đã có báo cáo; lịch dời hoặc chưa báo cáo không tính là đã
        kiểm tra.
      </p>
    </SummaryPanel>
  );
}
