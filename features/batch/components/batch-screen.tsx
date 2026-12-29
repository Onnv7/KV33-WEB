'use client';

import { Plus } from 'lucide-react';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { DataTable } from '@/shared/ui/data-table';
import { getBatchColumns } from './batch-columns';
import { BatchFormModal } from './batch-form-modal';

import { useBatchManagement } from '../hooks/use-batch-management';
export default function BatchManagementPage() {
  const {
    isAuthLoading,
    isAdmin,
    page,
    setPage,
    pageSize,
    setPageSize,
    pageData,
    allBatches,
    setLoadErrorKey,
    showCreateModal,
    setShowCreateModal,
    editingBatch,
    setEditingBatch,
    closingBatch,
    setClosingBatch,
    deletingBatch,
    setDeletingBatch,
    isSubmitting,
    hasLoadError,
    isTableLoading,
    openBatch,
    reload,
    handleCreateBatch,
    handleEditBatch,
    handleCloseBatch,
    handleDeleteBatch,
  } = useBatchManagement();
  if (isAuthLoading) return null;

  if (!isAdmin) {
    return (
      <div className="text-foreground p-4 text-sm">
        Bạn không có quyền truy cập trang này.
      </div>
    );
  }

  const columns = getBatchColumns({
    isSubmitting,
    onEdit: (batch) => setEditingBatch(batch),
    onClose: (batch) => setClosingBatch(batch),
    onDelete: (batch) => setDeletingBatch(batch),
  });

  return (
    <div className="flex h-full min-w-0 flex-col gap-2">
      <header className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          disabled={allBatches === null || Boolean(openBatch) || isSubmitting}
          onClick={() => setShowCreateModal(true)}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-100 hover:text-emerald-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          Mở đợt mới
        </button>
      </header>

      {openBatch && (
        <p className="text-muted-foreground shrink-0 text-sm">
          Đóng đợt &quot;{openBatch.name}&quot; trước khi mở đợt mới.
        </p>
      )}

      {hasLoadError && (
        <div
          role="alert"
          className="border-border bg-card text-destructive flex shrink-0 items-center gap-2 rounded-xl border p-3 text-sm"
        >
          <span>Không thể tải danh sách đợt.</span>
          <button
            type="button"
            onClick={reload}
            className="border-border text-foreground hover:bg-muted inline-flex h-8 items-center rounded-lg border px-3 text-sm font-medium transition"
          >
            Thử lại
          </button>
        </div>
      )}

      <div className="min-h-96 min-w-0 flex-1">
        <DataTable
          tableId="batch-management-table"
          columns={columns}
          data={pageData?.batchList ?? []}
          getRowId={(row) => row.id}
          loading={isTableLoading}
          emptyMessage="Chưa có đợt nào"
          pagination={{
            page,
            pageSize,
            totalItems: pageData?.totalItems ?? 0,
            onPageChange: (nextPage) => {
              setLoadErrorKey(null);
              setPage(nextPage);
            },
            onPageSizeChange: (nextSize) => {
              if (pageSize === nextSize) return;
              setLoadErrorKey(null);
              setPageSize(nextSize);
              setPage(1);
            },
          }}
        />
      </div>

      {showCreateModal && (
        <BatchFormModal
          mode="create"
          initialNote=""
          isSubmitting={isSubmitting}
          onSubmit={handleCreateBatch}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {editingBatch && (
        <BatchFormModal
          mode="edit"
          batchName={
            editingBatch.number !== null
              ? `Đợt ${editingBatch.number}`
              : editingBatch.name
          }
          initialNote={editingBatch.note ?? ''}
          isSubmitting={isSubmitting}
          onSubmit={handleEditBatch}
          onClose={() => setEditingBatch(null)}
        />
      )}

      <ConfirmModal
        open={Boolean(closingBatch)}
        title="Đóng đợt"
        confirmLabel="Đóng đợt"
        loadingLabel="Đang đóng..."
        isLoading={isSubmitting}
        onConfirm={handleCloseBatch}
        onClose={() => setClosingBatch(null)}
      >
        <p>
          Bạn có chắc chắn muốn đóng đợt <strong>{closingBatch?.name}</strong>{' '}
          không?
        </p>
        <p className="text-destructive mt-2 text-sm">
          Đợt đóng rồi không mở lại được, và cơ sở trong đợt chỉ còn xem được.
        </p>
      </ConfirmModal>

      <ConfirmModal
        open={Boolean(deletingBatch)}
        title="Xóa đợt"
        confirmLabel="Xóa đợt"
        loadingLabel="Đang xóa..."
        isLoading={isSubmitting}
        onConfirm={handleDeleteBatch}
        onClose={() => setDeletingBatch(null)}
      >
        Bạn có chắc chắn muốn xóa đợt <strong>{deletingBatch?.name}</strong>{' '}
        không?
      </ConfirmModal>
    </div>
  );
}
