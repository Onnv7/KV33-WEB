'use client';

import { Search, ChevronUp, ChevronDown } from 'lucide-react';
import DropList from '@/shared/ui/drop-list';
import { MultiSelect } from '@/shared/ui/multi-select';
import { FacilityRecordStatus } from '@/shared/constants/enum.constant';

import type { useFacilityList } from '../../hooks/use-facility-list';
import { FacilityStatisticsButton } from '../statistics/statistics-component';
import { FacilityListActions } from './facility-list-actions';
export function FacilityFilterPanel({
  model,
}: {
  model: ReturnType<typeof useFacilityList>;
}) {
  const {
    isFilterExpanded,
    setIsFilterExpanded,
    batches,
    selectedBatchId,
    setSelectedBatchId,
    setEditingFacilityId,
    setDeleteMode,
    setSelectedFacilityIds,
    setShowDeleteConfirm,
    search,
    filterColumns,
    columnFilters,
    setColumnFilters,
    statusOptions,
    fieldOptions,
    industryOptions,
    statusFilter,
    setStatusFilter,
    fieldFilters,
    setFieldFilters,
    industryFilters,
    setIndustryFilters,
    handleSearchChange,
    setPage,
    isMine,
    accountId,
    reloadCount,
  } = model;
  return (
    <div className="border-border bg-card shrink-0 space-y-2 rounded-xl border p-2">
      <div className="grid min-w-0 grid-cols-2 items-center gap-2 sm:grid-cols-[minmax(8rem,12rem)_minmax(0,1fr)_auto_auto]">
        <DropList
          value={selectedBatchId || ''}
          onChange={(value) => {
            setSelectedBatchId(value);
            setSelectedFacilityIds([]);
            setDeleteMode(false);
            setEditingFacilityId(null);
            setShowDeleteConfirm(false);
            setPage(1);
          }}
          placeholder="Chọn đợt"
          className="w-full min-w-0"
          options={batches.map((batch) => ({
            label: batch.name,
            value: String(batch.id),
          }))}
        />

        <div className="relative col-span-2 row-start-1 min-w-0 sm:col-span-1 sm:col-start-2">
          <Search
            size={18}
            className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Tìm theo tên cơ sở, mã PC07, địa chỉ..."
            className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border pr-4 pl-10 text-sm transition outline-none focus:ring-2"
          />
        </div>

        <button
          type="button"
          onClick={() => setIsFilterExpanded((prev) => !prev)}
          className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition"
          aria-expanded={isFilterExpanded}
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
              Bộ lọc
            </>
          )}
        </button>
        <FacilityStatisticsButton
          batchId={selectedBatchId ?? ''}
          accountId={isMine ? accountId : undefined}
          reloadCount={reloadCount}
        />
      </div>

      {isFilterExpanded && (
        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <MultiSelect<FacilityRecordStatus>
            value={statusFilter}
            onChange={setStatusFilter}
            options={statusOptions}
            placeholder="Chọn trạng thái"
          />
          {filterColumns.map((column) => (
            <MultiSelect<string>
              key={column.id}
              placeholder={column.label}
              value={columnFilters[column.id] ?? []}
              onChange={(values) =>
                setColumnFilters((previous) => ({
                  ...previous,
                  [column.id]: values,
                }))
              }
              options={
                column.type === 'BOOLEAN'
                  ? [
                      { value: 'true', label: 'Có' },
                      { value: 'none', label: 'Không' },
                    ]
                  : [
                      ...column.options
                        .filter((option) => !option.hidden)
                        .map((option) => ({
                          value: option.id,
                          label: option.label,
                        })),
                      { value: 'none', label: 'Chưa nhập' },
                    ]
              }
            />
          ))}

          <MultiSelect<string>
            value={fieldFilters}
            onChange={setFieldFilters}
            options={fieldOptions}
            placeholder="Lĩnh vực"
          />

          <MultiSelect<string>
            value={industryFilters}
            onChange={setIndustryFilters}
            options={industryOptions}
            placeholder="Ngành nghề"
          />
        </div>
      )}
      <FacilityListActions model={model} />
    </div>
  );
}
