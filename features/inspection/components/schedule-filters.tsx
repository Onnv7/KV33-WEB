'use client';

import type { Officer } from '@/features/account/account.api';
import { ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import DropList from '@/shared/ui/drop-list';
import { MultiSelect } from '@/shared/ui/multi-select';
import TextInput from '@/shared/ui/text-input';
import type { InspectionStatus } from '@/features/inspection/types/inspection.types';
import {
  formatStatMonth,
  statMonthRange,
  isSameStatMonth,
  shiftStatMonth,
  type StatMonth,
} from '@/features/inspection/schedule-month';
import { inspectionStatusOptions } from '@/features/inspection/labels';

type ScheduleFiltersProps = {
  range: { from: string; to: string };
  onRangeChange: (range: { from: string; to: string }) => void;
  month: StatMonth;
  currentMonth: StatMonth;
  onMonthChange: (nextMonth: StatMonth) => void;
  isManager: boolean;
  officers: Officer[];
  officersError: boolean;
  onRetryOfficers: () => void;
  officerId: string;
  onOfficerChange: (nextOfficerId: string) => void;
  statusList: InspectionStatus[];
  onStatusChange: (nextStatuses: InspectionStatus[]) => void;
  query: string;
  onQueryChange: (nextQuery: string) => void;
  hasActiveFilters: boolean;
  onSearchSubmit: () => void;
  onResetFilters: () => void;
};

export function ScheduleFilters({
  range,
  onRangeChange,
  month,
  currentMonth,
  onMonthChange,
  isManager,
  officers,
  officersError,
  onRetryOfficers,
  officerId,
  onOfficerChange,
  statusList,
  onStatusChange,
  query,
  onQueryChange,
  hasActiveFilters,
  onSearchSubmit,
  onResetFilters,
}: ScheduleFiltersProps) {
  const full = statMonthRange(month);
  const wholeMonth = range.from === full.from && range.to === full.to;
  const isCurrentMonth = wholeMonth && isSameStatMonth(month, currentMonth);
  const officerOptions = [
    { value: '', label: 'Tất cả cán bộ' },
    ...officers.map((officer) => ({
      value: officer.id,
      label: officer.fullName,
    })),
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearchSubmit();
  }

  return (
    <div className="border-border bg-card shrink-0 space-y-2 rounded-xl border p-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-2 items-end gap-2 sm:flex sm:w-auto sm:flex-wrap">
          {(['from', 'to'] as const).map((field) => (
            <label
              key={field}
              className="text-muted-foreground grid min-w-0 gap-1 text-xs font-medium"
            >
              {field === 'from' ? 'Từ ngày' : 'Đến ngày'}
              <input
                type="date"
                required
                value={range[field]}
                className="border-border bg-background text-foreground h-10 w-full min-w-0 rounded-lg border px-2 text-sm"
                onChange={(event) =>
                  onRangeChange({ ...range, [field]: event.target.value })
                }
              />
            </label>
          ))}
          <div className="border-border bg-background col-span-2 flex h-10 w-full items-center rounded-lg border sm:inline-flex sm:w-auto">
            <button
              type="button"
              aria-label="Tháng trước"
              onClick={() => onMonthChange(shiftStatMonth(month, -1))}
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-full w-9 shrink-0 items-center justify-center rounded-l-lg transition"
            >
              <ChevronLeft size={16} aria-hidden />
            </button>
            <div className="border-border min-w-0 flex-1 border-x px-3 text-center leading-tight sm:min-w-44 sm:flex-none">
              <p className="text-foreground text-sm font-semibold tabular-nums">
                {wholeMonth ? formatStatMonth(month) : 'Khoảng tùy chọn'}
              </p>
              <p className="text-muted-foreground text-[11px] tabular-nums">
                {wholeMonth ? 'Tháng thống kê' : 'Chọn nhanh theo tháng'}
              </p>
            </div>
            <button
              type="button"
              aria-label="Tháng sau"
              onClick={() => onMonthChange(shiftStatMonth(month, 1))}
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-full w-9 shrink-0 items-center justify-center rounded-r-lg transition"
            >
              <ChevronRight size={16} aria-hidden />
            </button>
          </div>
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => onMonthChange(currentMonth)}
              className={`border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 w-full items-center justify-center rounded-lg border px-2.5 text-xs font-medium transition sm:w-auto ${
                hasActiveFilters ? '' : 'col-span-2 sm:col-span-1'
              }`}
            >
              Tháng hiện tại
            </button>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className={`border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition sm:hidden ${
                !isCurrentMonth ? '' : 'col-span-2'
              }`}
            >
              <RotateCcw size={14} aria-hidden />
              Đặt lại bộ lọc
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="border-border text-muted-foreground hover:bg-muted hover:text-foreground hidden h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition sm:inline-flex"
          >
            <RotateCcw size={14} aria-hidden />
            Đặt lại bộ lọc
          </button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className={`grid min-w-0 grid-cols-2 gap-2 ${
          isManager
            ? 'md:grid-cols-[minmax(0,1fr)_minmax(12rem,14rem)_minmax(12rem,14rem)_auto]'
            : 'md:grid-cols-[minmax(0,1fr)_minmax(12rem,15rem)_auto]'
        }`}
      >
        <div className="col-span-2 min-w-0 md:col-span-1">
          <TextInput
            variant="compact"
            aria-label="Tìm theo tên cơ sở hoặc mã PC07"
            leftIcon={<Search size={16} aria-hidden />}
            placeholder="Tìm theo tên cơ sở, mã PC07..."
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </div>

        {isManager && (
          <DropList
            value={officerId}
            onChange={onOfficerChange}
            options={officerOptions}
            placeholder="Tất cả cán bộ"
            className="w-full min-w-0"
          />
        )}

        <MultiSelect<InspectionStatus>
          value={statusList}
          onChange={onStatusChange}
          options={inspectionStatusOptions}
          placeholder="Lọc trạng thái"
          className={`w-full min-w-0 ${isManager ? '' : 'col-span-2 md:col-span-1'}`}
        />

        <button
          type="submit"
          className="border-primary/40 bg-background text-primary hover:border-primary hover:bg-primary/5 col-span-2 inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium shadow-sm transition md:col-span-1 md:w-auto"
        >
          <Search size={16} aria-hidden />
          Tìm kiếm
        </button>
      </form>

      {(!range.from || !range.to || range.from > range.to) && (
        <p role="alert" className="text-destructive text-sm">
          {!range.from || !range.to
            ? 'Vui lòng chọn đủ từ ngày và đến ngày.'
            : 'Ngày bắt đầu không được sau ngày kết thúc.'}
        </p>
      )}
      {isManager && officersError && (
        <p
          role="alert"
          className="text-destructive flex flex-wrap items-center gap-2 text-xs"
        >
          Không thể tải danh sách cán bộ.
          <button
            type="button"
            onClick={onRetryOfficers}
            className="border-border text-foreground hover:bg-muted rounded border px-2 py-0.5 text-xs font-medium"
          >
            Thử lại
          </button>
        </p>
      )}
    </div>
  );
}
