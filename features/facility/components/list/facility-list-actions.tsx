'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  ChevronDown,
  Copy,
  FileSpreadsheet,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CreateFacilityModal } from '@/features/facility/components/create/create-facility-modal';
import { FloatingPopup } from '@/shared/ui/floating-popup';
import {
  FacilityExportButtons,
  useFacilityExport,
} from './facility-export-buttons';
import { QuickEditModal } from '../quick-edit/quick-edit-modal';
import { TransferInbox } from '../../transfer/transfer-inbox';
import { TransferModal } from '../../transfer/transfer-modal';

import type { useFacilityList } from '../../hooks/use-facility-list';
export function FacilityListActions({
  model,
}: {
  model: ReturnType<typeof useFacilityList>;
}) {
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const {
    canEditMine,
    canEditAll,
    isAdmin,
    isMine,
    canDelete,
    batches,
    selectedBatchId,
    showCreateModal,
    setShowCreateModal,
    deleteMode,
    setDeleteMode,
    transferMode,
    setTransferMode,
    canTransfer,
    selectedFacilityIds,
    setSelectedFacilityIds,
    isDeleting,
    setShowDeleteConfirm,
    setPage,
    totalItems,
    appliedFilters,
    reloadFacilities,
    isBatchOpen,
    canModify,
    canCreate,
    accountId,
    scope,
  } = model;
  const exportState = useFacilityExport({
    scope,
    batch: batches.find((batch) => batch.id === selectedBatchId),
    accountId,
    appliedFilters,
    totalItems,
  });
  const canQuickEdit = (canEditMine || canEditAll) && Boolean(selectedBatchId);
  const canShowDelete = canDelete && canModify;

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !dropdownRef.current?.contains(target) &&
        !popupRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
    };
  }, [menuOpen]);

  const menuItemClass =
    'text-foreground hover:bg-muted flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition disabled:pointer-events-none disabled:opacity-50';

  return (
    <div className="border-border flex flex-col gap-2 border-t pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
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

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        {transferMode && (
          <>
            <button
              type="button"
              disabled={selectedFacilityIds.length === 0}
              onClick={() => setTransferOpen(true)}
              className="bg-primary hover:bg-primary-hover inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <ArrowRightLeft size={16} aria-hidden />
              Điều chuyển đã chọn ({selectedFacilityIds.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTransferMode(false);
                setSelectedFacilityIds([]);
              }}
              className="border-border bg-background hover:bg-muted inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium shadow-sm"
            >
              Hủy chọn
            </button>
          </>
        )}
        {!deleteMode && !transferMode && (
          <div
            ref={dropdownRef}
            className={`relative sm:hidden ${canCreate ? 'flex-1' : 'w-full'}`}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && menuOpen) {
                event.stopPropagation();
                setMenuOpen(false);
                triggerRef.current?.focus();
              }
            }}
          >
            <button
              ref={triggerRef}
              type="button"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="border-border bg-background text-foreground hover:bg-muted inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium shadow-sm transition"
            >
              Thao tác
              <ChevronDown
                size={16}
                aria-hidden
                className={`text-muted-foreground transition-transform duration-200 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {menuOpen && (
              <FloatingPopup
                anchorRef={triggerRef}
                popupRef={popupRef}
                minWidth={192}
              >
                <div role="menu" aria-label="Thao tác danh sách cơ sở">
                  <button
                    type="button"
                    role="menuitem"
                    disabled={exportState.disabled}
                    className={menuItemClass}
                    onClick={() => {
                      setMenuOpen(false);
                      void exportState.runExport('copy');
                    }}
                  >
                    <Copy size={15} className="text-muted-foreground" />
                    Sao chép
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={exportState.disabled}
                    className={menuItemClass}
                    onClick={() => {
                      setMenuOpen(false);
                      void exportState.runExport('excel');
                    }}
                  >
                    <FileSpreadsheet
                      size={15}
                      className="text-muted-foreground"
                    />
                    Xuất Excel
                  </button>
                  {canQuickEdit && (
                    <button
                      type="button"
                      role="menuitem"
                      className={menuItemClass}
                      onClick={() => {
                        setMenuOpen(false);
                        setQuickEditOpen(true);
                      }}
                    >
                      <Pencil size={15} className="text-primary" />
                      Sửa nhanh
                    </button>
                  )}
                  {canTransfer && (
                    <button
                      type="button"
                      role="menuitem"
                      className={menuItemClass}
                      onClick={() => {
                        setMenuOpen(false);
                        setTransferMode(true);
                        setSelectedFacilityIds([]);
                      }}
                    >
                      <ArrowRightLeft size={15} className="text-primary" />
                      Điều chuyển
                    </button>
                  )}
                  {canShowDelete && (
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-700 transition hover:bg-red-50"
                      onClick={() => {
                        setMenuOpen(false);
                        setDeleteMode(true);
                        setSelectedFacilityIds([]);
                      }}
                    >
                      <Trash2 size={15} />
                      Xóa cơ sở
                    </button>
                  )}
                </div>
              </FloatingPopup>
            )}
          </div>
        )}

        <div className="hidden sm:flex sm:flex-wrap sm:items-center sm:gap-2">
          <FacilityExportButtons
            disabled={exportState.disabled}
            runExport={exportState.runExport}
          />
          {canTransfer && !deleteMode && !transferMode && (
            <>
              <TransferInbox onChanged={reloadFacilities} />
              <button
                type="button"
                onClick={() => {
                  setTransferMode(true);
                  setSelectedFacilityIds([]);
                }}
                className="border-border bg-background text-foreground hover:bg-muted inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium shadow-sm transition"
              >
                <ArrowRightLeft size={16} aria-hidden />
                Điều chuyển
              </button>
            </>
          )}
          {canQuickEdit && !deleteMode && !transferMode && (
            <button
              type="button"
              onClick={() => setQuickEditOpen(true)}
              className="border-primary/40 bg-background text-primary hover:bg-primary/5 inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium shadow-sm transition"
            >
              <Pencil size={16} />
              Sửa nhanh
            </button>
          )}
          {canShowDelete && !deleteMode && !transferMode && (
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
          )}
        </div>

        {canShowDelete && deleteMode && (
          <>
            <button
              type="button"
              disabled={selectedFacilityIds.length === 0 || isDeleting}
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-600 px-3 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:justify-start"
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
              className="border-border text-muted-foreground hover:bg-muted inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition sm:flex-none sm:justify-start"
            >
              <X size={16} />
              Hủy
            </button>
          </>
        )}

        {canCreate && (
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            disabled={!isBatchOpen}
            title={
              isBatchOpen ? undefined : 'Chỉ tạo được cơ sở trong đợt đang mở'
            }
            className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-100 hover:text-emerald-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:justify-start"
          >
            <Plus size={16} />
            Tạo cơ sở
          </button>
        )}
      </div>

      {transferOpen && (
        <TransferModal
          facilityIds={selectedFacilityIds}
          excludeAccountId={isMine ? accountId : undefined}
          immediate={isAdmin}
          onClose={(done) => {
            setTransferOpen(false);
            if (!done) return;
            setTransferMode(false);
            setSelectedFacilityIds([]);
            reloadFacilities();
          }}
        />
      )}

      {canQuickEdit && quickEditOpen && selectedBatchId && (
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

      {canCreate && (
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
      )}
    </div>
  );
}
