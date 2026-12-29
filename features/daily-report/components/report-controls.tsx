import { useId, useState } from 'react';
import { Search } from 'lucide-react';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import type { Officer } from '@/features/account/account.api';
import DropList from '@/shared/ui/drop-list';
import TextInput from '@/shared/ui/text-input';
import { dateRange, rangeLabels, type RangePreset } from '../date-ranges';
import type { DateRange } from '../types/report.types';

export const secondaryButton =
  'border-border bg-background hover:bg-muted inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition disabled:opacity-50';
export const primaryButton =
  'bg-primary hover:bg-primary-hover inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-white transition disabled:opacity-50';
export const filterPanel =
  'border-border bg-card space-y-3 rounded-xl border p-3';

export function LoadError({
  retry,
  children,
}: {
  retry: () => void;
  children: string;
}) {
  return (
    <div
      role="alert"
      className="text-destructive flex flex-wrap items-center gap-2 text-sm"
    >
      {children}
      <button type="button" className={secondaryButton} onClick={retry}>
        Thử lại
      </button>
    </div>
  );
}

export type OfficerResource = {
  data?: Officer[];
  error: boolean;
  loading: boolean;
  retry: () => void;
};

export function OfficerFilter({
  resource,
  value,
  onChange,
}: {
  resource?: OfficerResource;
  value?: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  if (!resource) return null;
  return (
    <div className="w-full sm:w-52">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        Cán bộ
      </label>
      {resource.error ? (
        <LoadError retry={resource.retry}>Không tải được cán bộ.</LoadError>
      ) : (
        <DropList
          id={id}
          value={value ?? ''}
          disabled={resource.loading}
          placeholder={resource.loading ? 'Đang tải cán bộ…' : 'Tất cả cán bộ'}
          options={[
            { value: '', label: 'Tất cả cán bộ' },
            ...(resource.data ?? []).map(({ id, fullName }) => ({
              value: id,
              label: fullName,
            })),
          ]}
          onChange={onChange}
        />
      )}
    </div>
  );
}

export function ReportSearch({
  onSearch,
  placeholder = 'Tên cơ sở, mã PC07…',
}: {
  onSearch: (keyword: string) => void;
  placeholder?: string;
}) {
  const [keyword, setKeyword] = useState('');
  const id = useId();
  return (
    <form
      className="flex w-full min-w-0 flex-1 items-end gap-2 sm:w-auto sm:min-w-72"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(keyword.trim());
      }}
    >
      <TextInput
        id={id}
        variant="compact"
        type="search"
        label="Tìm kiếm"
        placeholder={placeholder}
        maxLength={150}
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
      />
      <button
        type="submit"
        className={secondaryButton + ' text-primary h-10 shrink-0'}
      >
        <Search size={16} aria-hidden />
        Tìm kiếm
      </button>
    </form>
  );
}

export function validRange(range: DateRange) {
  return Boolean(range.from && range.to && range.from <= range.to);
}

export function DateRangeFilter({
  range,
  onChange,
}: {
  range: DateRange;
  onChange: (range: DateRange) => void;
}) {
  const today = todayInVietnam();
  const presets = (Object.keys(rangeLabels) as RangePreset[]).map((preset) => ({
    preset,
    dates: dateRange(preset, today),
  }));
  const selected = presets.find(
    ({ dates }) => dates.from === range.from && dates.to === range.to,
  )?.preset;
  const id = useId();
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-end">
          {(['from', 'to'] as const).map((field) => (
            <div key={field} className="min-w-0">
              <TextInput
                id={`${id}-${field}`}
                variant="compact"
                type="date"
                label={field === 'from' ? 'Từ ngày' : 'Đến ngày'}
                value={range[field]}
                onChange={(event) =>
                  onChange({ ...range, [field]: event.target.value })
                }
              />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map(({ preset, dates }) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(dates)}
              aria-pressed={selected === preset}
              className={selected === preset ? primaryButton : secondaryButton}
            >
              {rangeLabels[preset]}
            </button>
          ))}
        </div>
      </div>
      {!validRange(range) && (
        <p role="alert" className="text-destructive text-sm">
          Chọn đủ hai ngày và bảo đảm ngày bắt đầu không sau ngày kết thúc.
        </p>
      )}
    </div>
  );
}
