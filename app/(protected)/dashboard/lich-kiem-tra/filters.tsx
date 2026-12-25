'use client';

import { ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import DropList from '@/components/ui/drop-list';
import { MultiSelect } from '@/components/ui/multi-select';
import TextInput from '@/components/ui/text-input';
import type {
  InspectionOfficer,
  InspectionStatus,
} from '@/lib/features/inspection/inspection.types';
import {
  formatStatMonth,
  formatStatMonthRange,
  isSameStatMonth,
  shiftStatMonth,
  type StatMonth,
} from '@/lib/features/inspection/schedule-month';
import { inspectionStatusOptions } from './labels';

type ScheduleFiltersProps = {
  month: StatMonth;
  currentMonth: StatMonth;
  onMonthChange: (nextMonth: StatMonth) => void;
  isManager: boolean;
  officers: InspectionOfficer[];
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
  const isCurrentMonth = isSameStatMonth(month, currentMonth);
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="border-border bg-background inline-flex h-10 items-center rounded-lg border">
            <button
              type="button"
              aria-label="Tháng trước"
              onClick={() => onMonthChange(shiftStatMonth(month, -1))}
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-full w-9 items-center justify-center rounded-l-lg transition"
            >
              <ChevronLeft size={16} aria-hidden />
            </button>
            <div className="border-border min-w-44 border-x px-3 text-center leading-tight">
              <p className="text-foreground text-sm font-semibold tabular-nums">
                {formatStatMonth(month)}
              </p>
              <p className="text-muted-foreground text-[11px] tabular-nums">
                {formatStatMonthRange(month)}
              </p>
            </div>
            <button
              type="button"
              aria-label="Tháng sau"
              onClick={() => onMonthChange(shiftStatMonth(month, 1))}
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-full w-9 items-center justify-center rounded-r-lg transition"
            >
              <ChevronRight size={16} aria-hidden />
            </button>
          </div>
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => onMonthChange(currentMonth)}
              className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center rounded-lg border px-2.5 text-xs font-medium transition"
            >
              Tháng hiện tại
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition"
          >
            <RotateCcw size={14} aria-hidden />
            Đặt lại bộ lọc
          </button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className={`grid min-w-0 grid-cols-1 gap-2 ${
          isManager
            ? 'md:grid-cols-[minmax(0,1fr)_minmax(12rem,14rem)_minmax(12rem,14rem)_auto]'
            : 'md:grid-cols-[minmax(0,1fr)_minmax(12rem,15rem)_auto]'
        }`}
      >
        <TextInput
          variant="compact"
          aria-label="Tìm theo tên cơ sở hoặc mã PC07"
          leftIcon={<Search size={16} aria-hidden />}
          placeholder="Tìm theo tên cơ sở, mã PC07..."
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />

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
          className="w-full min-w-0"
        />

        <button
          type="submit"
          className="border-primary/40 bg-background text-primary hover:border-primary hover:bg-primary/5 inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium shadow-sm transition"
        >
          <Search size={16} aria-hidden />
          Tìm kiếm
        </button>
      </form>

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
