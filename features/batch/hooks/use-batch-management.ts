'use client';

import { useEffect, useRef, useState } from 'react';
import { BatchStatus, Role } from '@/shared/constants/enum.constant';
import { batchService } from '@/features/batch/batch.service';
import type { BatchType } from '@/features/batch/types/batch.types';
import { useAuth } from '@/features/auth/context/use-auth';
import { useToast } from '@/shared/toast/use-toast';

type PageState = {
  key: string;
  batchList: BatchType[];
  totalItems: number;
};

export function useBatchManagement() {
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
        // axiosAuth already displays the error.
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
      // axiosAuth already displays the error.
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
      // axiosAuth already displays the error.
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
      // axiosAuth already displays the error.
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
      // axiosAuth already displays the error.
      console.error('Lỗi khi xóa đợt:', error);
    } finally {
      submitInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  return {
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
    renamingBatch,
    setRenamingBatch,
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
    handleRenameBatch,
    handleCloseBatch,
    handleDeleteBatch,
  };
}
