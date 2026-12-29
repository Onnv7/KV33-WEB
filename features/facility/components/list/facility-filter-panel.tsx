'use client';

import { RotateCcw, Search } from 'lucide-react';
import DropList from '@/shared/ui/drop-list';
import type { useFacilityList } from '../../hooks/use-facility-list';
import { FacilityStatisticsButton } from '../statistics/statistics-component';
import { FacilityListActions } from './facility-list-actions';

export function FacilityFilterPanel({
  model,
}: {
  model: ReturnType<typeof useFacilityList>;
}) {
  const {
    batches,
    selectedBatchId,
    setSelectedBatchId,
    setEditingFacilityId,
    setDeleteMode,
    setSelectedFacilityIds,
    setShowDeleteConfirm,
    search,
    setSearch,
    applySearch,
    hasActiveFilters,
    resetFilters,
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
        <form
          className="col-span-2 row-start-1 flex min-w-0 gap-2 sm:col-span-1 sm:col-start-2"
          onSubmit={(event) => {
            event.preventDefault();
            applySearch();
          }}
        >
          <input
            type="search"
            aria-label="Tìm kiếm cơ sở"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm theo tên cơ sở, mã PC07, địa chỉ..."
            className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/10 h-10 min-w-0 flex-1 rounded-lg border px-3 text-sm transition outline-none focus:ring-2"
          />
          <button
            type="submit"
            className="border-primary/40 bg-background text-primary hover:border-primary hover:bg-primary/5 focus-visible:ring-primary/30 inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition focus-visible:ring-2 focus-visible:outline-none"
          >
            <Search size={16} aria-hidden="true" />
            Tìm kiếm
          </button>
        </form>
        <FacilityStatisticsButton
          batchId={selectedBatchId ?? ''}
          accountId={isMine ? accountId : undefined}
          reloadCount={reloadCount}
        />
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="border-border text-muted-foreground hover:bg-muted hover:text-foreground col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition sm:col-span-1"
          >
            <RotateCcw size={15} aria-hidden="true" />
            Xóa tất cả bộ lọc
          </button>
        )}
      </div>
      <FacilityListActions model={model} />
    </div>
  );
}
