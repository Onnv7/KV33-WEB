'use client';

import { useState, useEffect, useMemo } from 'react';
import { BatchStatus, Role } from '@/shared/constants/enum.constant';
import { useToast } from '@/shared/toast/use-toast';
import { useAuth } from '@/features/auth/context/use-auth';
import { accountApi } from '@/features/account/account.api';
import { useResource } from '@/shared/hooks/use-resource';
import { batchService } from '@/features/batch/batch.service';
import { facilityService } from '@/features/facility/facility.service';
import { BatchType } from '@/features/batch/types/batch.types';
import { FacilityInRowType } from '@/features/facility/types/facility.types';
import useFacilityFilter from '@/features/facility/hooks/use-facility-filter';
import useFacilityPaging from '@/features/facility/hooks/use-facility-paging';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import type { TableSorting } from '@/shared/ui/data-table';

type FacilityListViewProps = {
  scope: 'mine' | 'all';
};

export function useFacilityList({ scope }: FacilityListViewProps) {
  // ======================================================
  // STATE
  // ======================================================
  const { user } = useAuth();
  const toast = useToast();

  const isMine = scope === 'mine';
  const isAdmin = user?.role === Role.ADMIN;
  const canDelete = isMine || isAdmin;
  const canCreate = isMine ? user?.role === Role.INSPECTION_OFFICER : isAdmin;

  const [batches, setBatches] = useState<BatchType[]>([]);
  const [facilityList, setFacilities] = useState<FacilityInRowType[]>([]);

  const [selectedBatchId, setSelectedBatchId] = useState<string>();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingFacilityId, setEditingFacilityId] = useState<string | null>(
    null,
  );
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedFacilityId, setSelectedFacilityId] = useState('');
  const [deleteMode, setDeleteMode] = useState(false);
  const [transferMode, setTransferMode] = useState(false);
  const [selectedFacilityIds, setSelectedFacilityIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    handlePageChange,
    handlePageSizeChange,
    page,
    pageSize,
    setPage,
    totalItems,
    setTotalItems,
  } = useFacilityPaging();
  const layout = useTableLayout('facility');
  const isManager =
    user?.role === Role.ADMIN ||
    user?.role === Role.LEADER ||
    user?.role === Role.DEPUTY;
  const officers = useResource(
    !isMine && isManager ? 'facility-officers' : null,
    accountApi.getOfficers,
  );
  const { filters, headerFilters, clearColumnFilters, hasColumnFilters } =
    useFacilityFilter(layout.data, () => setPage(1), officers.data);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [sorting, setSorting] = useState<TableSorting>();
  const appliedFilters = useMemo(
    () => ({ ...filters, key: appliedSearch }),
    [filters, appliedSearch],
  );
  const applySearch = () => {
    setAppliedSearch(search.trim());
    setPage(1);
  };
  const resetFilters = () => {
    clearColumnFilters();
    setSearch('');
    setAppliedSearch('');
    setPage(1);
  };
  const changeSort = (next: TableSorting) => {
    setSorting(next);
    setPage(1);
  };
  const [reloadCount, setReloadCount] = useState(0);
  const reloadFacilities = () => setReloadCount((count) => count + 1);
  const isBatchOpen =
    batches.find((batch) => batch.id === selectedBatchId)?.status ===
    BatchStatus.OPEN;
  const canModify = !!selectedBatchId && (isBatchOpen || isAdmin);
  const canTransfer =
    isBatchOpen &&
    (isAdmin || (isMine && user?.role === Role.INSPECTION_OFFICER));
  const canEditMine = isMine && canModify;
  const canEditAll = !isMine && isAdmin && !!selectedBatchId;

  const handleDeleteFacilities = async () => {
    if (
      !canModify ||
      !canDelete ||
      selectedFacilityIds.length === 0 ||
      isDeleting
    )
      return;

    try {
      setIsDeleting(true);

      await facilityService.deleteFacilityList(selectedFacilityIds);

      setSelectedFacilityIds([]);
      setDeleteMode(false);

      reloadFacilities();

      toast.success({
        title: 'Xóa cơ sở thành công',
        message: `Đã xóa ${selectedFacilityIds.length} cơ sở.`,
      });
    } catch (error) {
      // axiosAuth already displays the error.
      console.error('Lỗi khi xóa cơ sở:', error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const batchList = await batchService.getAllBatchList();

        setBatches(batchList);

        // If no batch is open, use the newest batch. The API returns newest first.
        const defaultBatch =
          batchList.find((batch) => batch.status === BatchStatus.OPEN) ??
          batchList[0];

        setSelectedBatchId(defaultBatch?.id);
      } catch (error) {
        console.error('Lỗi khi lấy danh sách đợt:', error);
      }
    };

    fetchBatches();
  }, []);

  const accountId = user?.accountId;

  useEffect(() => {
    if (!selectedBatchId || !accountId) return;

    let active = true;
    const fetchFacilities = async () => {
      try {
        const params = {
          page,
          pageSize,
          batchId: selectedBatchId,
          ...appliedFilters,
          ...sorting,
        };
        const data = await (isMine
          ? facilityService.getMyFacilityList({ ...params, accountId })
          : facilityService.getAllFacilityList(params));
        if (!active) return;

        // Deleting an item can leave the current page empty.
        if (data.facilityList.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setFacilities(data.facilityList);
        setTotalItems(data.totalItems);
      } catch (error) {
        console.error('Lỗi khi lấy danh sách cơ sở:', error);
      }
    };

    fetchFacilities();
    return () => {
      active = false;
    };
  }, [
    isMine,
    selectedBatchId,
    page,
    pageSize,
    accountId,
    appliedFilters,
    sorting,
    reloadCount,
    setPage,
    setTotalItems,
  ]);

  return {
    isMine,
    isAdmin,
    canDelete,
    canCreate,
    batches,
    facilityList,
    selectedBatchId,
    setSelectedBatchId,
    showCreateModal,
    setShowCreateModal,
    editingFacilityId,
    setEditingFacilityId,
    viewOpen,
    setViewOpen,
    selectedFacilityId,
    setSelectedFacilityId,
    deleteMode,
    setDeleteMode,
    transferMode,
    setTransferMode,
    canTransfer,
    selectedFacilityIds,
    setSelectedFacilityIds,
    isDeleting,
    showDeleteConfirm,
    setShowDeleteConfirm,
    search,
    setSearch,
    applySearch,
    layout,
    headerFilters,
    hasActiveFilters: hasColumnFilters || !!appliedSearch,
    sorting,
    changeSort,
    resetFilters,
    handlePageChange,
    handlePageSizeChange,
    page,
    pageSize,
    setPage,
    totalItems,
    appliedFilters,
    reloadCount,
    reloadFacilities,
    isBatchOpen,
    canModify,
    canEditMine,
    canEditAll,
    handleDeleteFacilities,
    accountId,
    scope,
  };
}
