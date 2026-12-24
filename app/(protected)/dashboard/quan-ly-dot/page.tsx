'use client';

import { Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { DataTable } from '@/components/ui/data-table';
import { BatchStatus, Role } from '@/lib/constant/enum.constant';
import { batchService } from '@/lib/features/batch/batch.service';
import type { BatchType } from '@/lib/features/batch/types/batch.types';
import { useAuth } from '@/lib/hooks/useContext/auth/use-auth';
import { useToast } from '@/lib/hooks/useContext/toast/use-toast';
import { getBatchColumns } from './_component/batch-columns';
import { BatchFormModal } from './_component/batch-form-modal';

type PageState = {
  key: string;
  batchList: BatchType[];
  totalItems: number;
};

export default function BatchManagementPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const toast = useToast();
  const isAdmin = user?.roles.includes(Role.ADMIN) ?? false;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [reloadCount, setReloadCount] = useState(0);

  const [pageData, setPageData] = useState<PageState | null>(null);
  const [allBatches, setAllBatches] = useState<BatchType[] | null>(null);
  const [loadErrorKey, setLoadErrorKey] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [renamingBatch, setRenamingBatch] = useState<BatchType | null>(null);
  const [closingBatch, setClosingBatch] = useState<BatchType | null>(null);
  const [deletingBatch, setDeletingBatch] = useState<BatchType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitInProgress = useRef(false);

  const requestKey = `${page}-${pageSize}-${reloadCount}`;
  const hasLoadError = loadErrorKey === requestKey;
  const isTableLoading = pageData?.key !== requestKey && !hasLoadError;
  const openBatch = allBatches?.find(
    (batch) => batch.status === BatchStatus.OPEN,
  );

  const reload = () => {
    setLoadErrorKey(null);
    setReloadCount((count) => count + 1);
  };

  useEffect(() => {
    if (isAuthLoading || !isAdmin) return;

    let active = true;

    const fetchBatches = async () => {
      try {
        const [pageResult, fullList] = await Promise.all([
          batchService.getBatchPage(page, pageSize),
          batchService.getAllBatchList(),
        ]);

        if (!active) return;

        if (pageResult.batchList.length === 0 && page > 1) {
          setPage((current) => (current > 1 ? current - 1 : current));
          return;
        }

        setPageData({
          key: requestKey,
          batchList: pageResult.batchList,
          totalItems: pageResult.totalItems,
        });
        setAllBatches(fullList);
      } catch (error) {
        if (!active) return;
        // axiosAuth đã hiện thông báo lỗi.
        console.error('Lỗi khi tải danh sách đợt:', error);
        setLoadErrorKey(requestKey);
      }
    };

    void fetchBatches();

    return () => {
      active = false;
    };
  }, [isAuthLoading, isAdmin, page, pageSize, requestKey]);

  const handleCreateBatch = async (name: string) => {
    if (submitInProgress.current) return;

    try {
      submitInProgress.current = true;
      setIsSubmitting(true);

      await batchService.createBatch(name);

      toast.success({
        title: 'Mở đợt mới',
        message: `Đã mở đợt "${name}".`,
      });
      setShowCreateModal(false);
      setPage(1);
      reload();
    } catch (error) {
      // axiosAuth đã hiện thông báo lỗi.
      console.error('Lỗi khi mở đợt mới:', error);
    } finally {
      submitInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const handleRenameBatch = async (name: string) => {
    if (!renamingBatch || submitInProgress.current) return;

    try {
      submitInProgress.current = true;
      setIsSubmitting(true);

      await batchService.updateBatch(renamingBatch.id, {
        name,
        status: renamingBatch.status,
      });

      toast.success({
        title: 'Đổi tên đợt',
        message: `Đã đổi tên đợt thành "${name}".`,
      });
      setRenamingBatch(null);
      reload();
    } catch (error) {
      // axiosAuth đã hiện thông báo lỗi.
      console.error('Lỗi khi đổi tên đợt:', error);
    } finally {
      submitInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const handleCloseBatch = async () => {
    if (!closingBatch || submitInProgress.current) return;

    try {
      submitInProgress.current = true;
      setIsSubmitting(true);

      await batchService.updateBatch(closingBatch.id, {
        name: closingBatch.name,
        status: BatchStatus.CLOSED,
      });

      toast.success({
        title: 'Đóng đợt',
        message: `Đã đóng đợt "${closingBatch.name}".`,
      });
      setClosingBatch(null);
      reload();
    } catch (error) {
      // axiosAuth đã hiện thông báo lỗi.
      console.error('Lỗi khi đóng đợt:', error);
    } finally {
      submitInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const handleDeleteBatch = async () => {
    if (!deletingBatch || submitInProgress.current) return;

    try {
      submitInProgress.current = true;
      setIsSubmitting(true);

      await batchService.deleteBatch(deletingBatch.id);

      toast.success({
        title: 'Xóa đợt',
        message: `Đã xóa đợt "${deletingBatch.name}".`,
      });
      setDeletingBatch(null);
      reload();
    } catch (error) {
      // axiosAuth đã hiện thông báo lỗi.
      console.error('Lỗi khi xóa đợt:', error);
    } finally {
      submitInProgress.current = false;
      setIsSubmitting(false);
    }
  };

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
    onRename: (batch) => setRenamingBatch(batch),
    onClose: (batch) => setClosingBatch(batch),
    onDelete: (batch) => setDeletingBatch(batch),
  });

  return (
    <div className="flex h-full min-w-0 flex-col gap-2">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <h1 className="text-foreground text-xl font-bold tracking-tight">
          Quản lý đợt
        </h1>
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
          initialName=""
          isSubmitting={isSubmitting}
          onSubmit={handleCreateBatch}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {renamingBatch && (
        <BatchFormModal
          mode="rename"
          initialName={renamingBatch.name}
          isSubmitting={isSubmitting}
          onSubmit={handleRenameBatch}
          onClose={() => setRenamingBatch(null)}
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
