import { useId, useState } from 'react';
import { Search } from 'lucide-react';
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
export const missing = 'Chưa ghi nhận';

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
}: {
  onSearch: (keyword: string) => void;
}) {
  const [keyword, setKeyword] = useState('');
  const id = useId();
  return (
    <form
      className="flex min-w-0 flex-1 items-end gap-2"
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
        placeholder="Tên cơ sở, mã PC07…"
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
  const id = useId();
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        {(['from', 'to'] as const).map((field) => (
          <div key={field}>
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
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(rangeLabels) as RangePreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(dateRange(preset))}
              className={secondaryButton}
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

export function Badge({
  children,
  className,
}: {
  children: string;
  className: string;
}) {
  return (
    <span
      className={`inline-flex w-fit rounded-full px-2 py-0.5 text-xs font-medium ${className}`}
    >
      {children}
    </span>
  );
}
