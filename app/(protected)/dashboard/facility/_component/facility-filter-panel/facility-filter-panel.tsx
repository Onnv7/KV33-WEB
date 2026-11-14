'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import DropList from '../../../../../../components/ui/drop-list';
import { MultiSelect } from '../../../../../../components/ui/multi-select';

export type FilterOption<T extends string = string> = {
  label: string;
  value: T;
};

export type BatchOption = {
  id: string;
  name: string;
};

type SelectFilterProps<T extends string> = {
  value: T[];
  onChange: (value: T[]) => void;
  options: FilterOption<T>[];
  placeholder: string;
};

type FacilityFilterPanelProps<
  TStatus extends string = string,
  TOwnerType extends string = string,
  TApproval extends string = string,
  TClassification extends string = string,
  TInsurance extends 'true' | 'false' = 'true' | 'false',
> = {
  batches?: BatchOption[];
  selectedBatchId?: string;
  onBatchChange?: (value: string) => void;
  showBatchFilter?: boolean;

  search?: string;
  onSearchChange?: (value: string) => void;
  onSearch?: () => void | Promise<void>;
  searchPlaceholder?: string;
  showSearch?: boolean;

  statusFilter?: SelectFilterProps<TStatus>;
  ownerTypeFilter?: SelectFilterProps<TOwnerType>;

  approvalFilter?: SelectFilterProps<TApproval>;
  classificationFilter?: SelectFilterProps<TClassification>;
  insuranceFilter?: SelectFilterProps<TInsurance>;
  fieldFilter?: SelectFilterProps<string>;
  industryFilter?: SelectFilterProps<string>;

  showExpandButton?: boolean;
  defaultExpanded?: boolean;

  resultCount?: number;
  showResultCount?: boolean;

  deleteMode?: boolean;
  onDeleteModeChange?: (value: boolean) => void;
  selectedFacilityIds?: string[];
  onSelectedFacilityIdsChange?: (value: string[]) => void;
  isDeleting?: boolean;
  onDelete?: () => void;

  onCreate?: () => void;
  onReset?: () => void;

  showDeleteButton?: boolean;
  showCreateButton?: boolean;
  showResetButton?: boolean;
  showSearchButton?: boolean;

  className?: string;
};

function FilterItem<T extends string>({
  filter,
}: {
  filter?: SelectFilterProps<T>;
}) {
  if (!filter) return null;

  return (
    <MultiSelect<T>
      value={filter.value}
      onChange={filter.onChange}
      options={filter.options}
      placeholder={filter.placeholder}
    />
  );
}

export default function FacilityFilterPanel<
  TStatus extends string = string,
  TOwnerType extends string = string,
  TApproval extends string = string,
  TClassification extends string = string,
  TInsurance extends 'true' | 'false' = 'true' | 'false',
>({
  batches,
  selectedBatchId = '',
  onBatchChange,
  showBatchFilter = true,

  search,
  onSearchChange,
  onSearch,
  searchPlaceholder = 'Tìm theo tên cơ sở, mã PC07, địa chỉ...',
  showSearch = true,

  statusFilter,
  ownerTypeFilter,

  approvalFilter,
  classificationFilter,
  insuranceFilter,
  fieldFilter,
  industryFilter,

  showExpandButton = true,
  defaultExpanded = true,

  resultCount,
  showResultCount = true,

  deleteMode = false,
  onDeleteModeChange,
  selectedFacilityIds = [],
  onSelectedFacilityIdsChange,
  isDeleting = false,
  onDelete,

  onCreate,
  onReset,

  showDeleteButton = true,
  showCreateButton = true,
  showResetButton = true,
  showSearchButton = true,

  className = '',
}: FacilityFilterPanelProps<
  TStatus,
  TOwnerType,
  TApproval,
  TClassification,
  TInsurance
>) {
  const [isFilterExpanded, setIsFilterExpanded] = useState(defaultExpanded);

  // Phần code xử lý và return JSX bên dưới giữ nguyên

  const hasMainFilters =
    showBatchFilter || showSearch || !!statusFilter || !!ownerTypeFilter;

  const hasExtendedFilters =
    !!approvalFilter ||
    !!classificationFilter ||
    !!insuranceFilter ||
    !!fieldFilter ||
    !!industryFilter;

  const hasActions =
    (showDeleteButton && !!onDeleteModeChange && !!onDelete) ||
    (showCreateButton && !!onCreate) ||
    (showResetButton && !!onReset) ||
    (showSearchButton && !!onSearch);

  const hasBottomSection = showResultCount || hasActions;

  const handleCancelDelete = () => {
    onDeleteModeChange?.(false);
    onSelectedFacilityIdsChange?.([]);
  };

  return (
    <div
      className={`border-border bg-card space-y-4 rounded-xl border p-4 ${className}`}
    >
      {/* HÀNG 1 */}
      {hasMainFilters && (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {showBatchFilter && batches && onBatchChange && (
            <DropList
              value={selectedBatchId}
              onChange={onBatchChange}
              placeholder="Chọn đợt"
              className="w-full shrink-0 lg:w-56"
              options={batches.map((batch) => ({
                label: batch.name,
                value: String(batch.id),
              }))}
            />
          )}

          {showSearch && search !== undefined && onSearchChange && (
            <div className="relative flex-1">
              <Search
                size={18}
                className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border pr-4 pl-10 text-sm transition outline-none focus:ring-2"
              />
            </div>
          )}

          <FilterItem filter={statusFilter} />
          <FilterItem filter={ownerTypeFilter} />

          {showExpandButton && hasExtendedFilters && (
            <button
              type="button"
              onClick={() => setIsFilterExpanded((prev) => !prev)}
              className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition"
              title={isFilterExpanded ? 'Thu gọn bộ lọc' : 'Mở rộng bộ lọc'}
            >
              {isFilterExpanded ? (
                <>
                  <ChevronUp size={16} />
                  Thu gọn
                </>
              ) : (
                <>
                  <ChevronDown size={16} />
                  Mở rộng
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* HÀNG 2: BỘ LỌC MỞ RỘNG */}
      {hasExtendedFilters && (!showExpandButton || isFilterExpanded) && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <FilterItem filter={approvalFilter} />
          <FilterItem filter={classificationFilter} />
          <FilterItem filter={insuranceFilter} />
          <FilterItem filter={fieldFilter} />
          <FilterItem filter={industryFilter} />
        </div>
      )}

      {/* HÀNG 3: KẾT QUẢ VÀ NÚT */}
      {hasBottomSection && (
        <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          {showResultCount && resultCount !== undefined && (
            <div className="text-muted-foreground text-xs">
              Tìm thấy{' '}
              <span className="text-foreground font-semibold">
                {resultCount}
              </span>{' '}
              cơ sở phù hợp
            </div>
          )}

          {hasActions && (
            <div className="flex flex-wrap items-center gap-2">
              {showDeleteButton &&
                onDeleteModeChange &&
                onDelete &&
                (!deleteMode ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteModeChange(true);
                      onSelectedFacilityIdsChange?.([]);
                    }}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 text-sm font-medium text-red-700 shadow-sm transition hover:border-red-300 hover:bg-red-100 active:scale-95"
                  >
                    <Trash2 size={16} />
                    Xóa cơ sở
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={selectedFacilityIds.length === 0 || isDeleting}
                      onClick={onDelete}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-200 bg-red-600 px-3 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                      {isDeleting
                        ? 'Đang xóa...'
                        : `Xóa đã chọn (${selectedFacilityIds.length})`}
                    </button>

                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={handleCancelDelete}
                      className="border-border text-muted-foreground hover:bg-muted inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <X size={16} />
                      Hủy
                    </button>
                  </>
                ))}

              {showCreateButton && onCreate && (
                <button
                  type="button"
                  onClick={onCreate}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-100 hover:text-emerald-800 active:scale-95"
                >
                  <Plus size={16} />
                  Tạo cơ sở
                </button>
              )}

              {showResetButton && onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  title="Đặt lại tất cả bộ lọc"
                  className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition active:scale-95"
                >
                  <RotateCcw size={15} />
                  <span>Đặt lại bộ lọc</span>
                </button>
              )}

              {showSearchButton && onSearch && (
                <button
                  type="button"
                  onClick={onSearch}
                  title="Tìm kiếm"
                  className="border-primary/40 bg-background text-primary hover:border-primary hover:bg-primary/5 focus-visible:ring-primary/30 inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium shadow-sm transition-all duration-200 hover:cursor-pointer focus-visible:ring-2 focus-visible:outline-none active:scale-[0.98]"
                >
                  <Search size={16} strokeWidth={2} />
                  <span>Tìm kiếm</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
