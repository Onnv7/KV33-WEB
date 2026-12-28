'use client';

import { useState } from 'react';
import { Search, RotateCcw, Plus, Trash2, X, Pencil } from 'lucide-react';
import { CreateFacilityModal } from '@/features/facility/components/create/create-facility-modal';
import { FacilityExportButtons } from './facility-export-buttons';
import { QuickEditModal } from '../quick-edit/quick-edit-modal';

import type { useFacilityList } from '../../hooks/use-facility-list';
export function FacilityListActions({
  model,
}: {
  model: ReturnType<typeof useFacilityList>;
}) {
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const {
    canEditMine,
    canEditAll,
    isAdmin,
    canDelete,
    batches,
    selectedBatchId,
    showCreateModal,
    setShowCreateModal,
    deleteMode,
    setDeleteMode,
    selectedFacilityIds,
    setSelectedFacilityIds,
    isDeleting,
    setShowDeleteConfirm,
    getFilters,
    resetFilters,
    setPage,
    totalItems,
    appliedFilters,
    setAppliedFilters,
    reloadFacilities,
    isBatchOpen,
    canModify,
    canCreate,
    accountId,
    scope,
  } = model;
  return (
    <div className="border-border flex flex-wrap items-center justify-between gap-2 border-t pt-2">
      <div className="text-muted-foreground text-xs">
        Tìm thấy{' '}
        <span className="text-foreground font-semibold">{totalItems}</span> cơ
        sở phù hợp
        {!isAdmin && selectedBatchId && !isBatchOpen && (
          <p className="mt-1 text-amber-700 dark:text-amber-400">
            Đợt đã đóng, chỉ xem được.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <FacilityExportButtons
          scope={scope}
          batch={batches.find((batch) => batch.id === selectedBatchId)}
          accountId={accountId}
          appliedFilters={appliedFilters}
          totalItems={totalItems}
        />
        {(canEditMine || canEditAll) && !deleteMode && selectedBatchId && (
          <>
            <button
              type="button"
              onClick={() => setQuickEditOpen(true)}
              className="border-primary/40 bg-background text-primary hover:bg-primary/5 inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium shadow-sm transition"
            >
              <Pencil size={16} />
              Sửa nhanh
            </button>
            {quickEditOpen && (
              <QuickEditModal
                batchId={selectedBatchId}
                scope={scope}
                accountId={accountId}
                filters={appliedFilters}
                onClose={(saved) => {
                  setQuickEditOpen(false);
                  if (saved) reloadFacilities();
                }}
              />
            )}
          </>
        )}
        {canDelete &&
          canModify &&
          (!deleteMode ? (
            <button
              type="button"
              onClick={() => {
                setDeleteMode(true);
                setSelectedFacilityIds([]);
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
                onClick={() => setShowDeleteConfirm(true)}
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
                onClick={() => {
                  setDeleteMode(false);
                  setSelectedFacilityIds([]);
                }}
                className="border-border text-muted-foreground hover:bg-muted inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition"
              >
                <X size={16} />
                Hủy
              </button>
            </>
          ))}

        {canCreate && (
          <>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              disabled={!isBatchOpen}
              title={
                isBatchOpen ? undefined : 'Chỉ tạo được cơ sở trong đợt đang mở'
              }
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-100 hover:text-emerald-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} />
              Tạo cơ sở
            </button>

            <CreateFacilityModal
              isAdmin={isAdmin}
              batchId={selectedBatchId ?? ''}
              open={showCreateModal}
              onClose={() => setShowCreateModal(false)}
              onCreated={() => {
                setPage(1);
                reloadFacilities();
              }}
            />
          </>
        )}

        <button
          type="button"
          onClick={() => {
            resetFilters();
            setAppliedFilters({});
            setPage(1);
          }}
          title="Đặt lại tất cả bộ lọc"
          className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition active:scale-95"
        >
          <RotateCcw size={15} />
          <span>Đặt lại bộ lọc</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setAppliedFilters(getFilters());
            setPage(1);
          }}
          title="Tìm kiếm"
          className="border-primary/40 bg-background text-primary hover:border-primary hover:bg-primary/5 focus-visible:ring-primary/30 inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium shadow-sm transition-all duration-200 hover:cursor-pointer focus-visible:ring-2 focus-visible:outline-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
        >
          <Search size={16} strokeWidth={2} />
          <span>Tìm kiếm</span>
        </button>
      </div>
    </div>
  );
}
