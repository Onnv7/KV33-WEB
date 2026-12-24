'use client';

import {
  Search,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import DropList from '../../../../../components/ui/drop-list';
import { DataTable } from '../../../../../components/ui/data-table';
import { ConfirmModal } from '../../../../../components/ui/confirm-modal';
import { MultiSelect } from '../../../../../components/ui/multi-select';
import {
  BatchStatus,
  FacilityRecordStatus,
  OwnerType,
  FireSafetyApprovalStatus,
  FacilityAppendix,
  Role,
} from '../../../../../lib/constant/enum.constant';
import { useToast } from '../../../../../lib/hooks/useContext/toast/use-toast';
import { useAuth } from '../../../../../lib/hooks/useContext/auth/use-auth';
import { batchService } from '../../../../../lib/features/batch/batch.service';
import { facilityService } from '../../../../../lib/features/facility/facility.service';
import type { FacilityFilters } from '../../../../../api/facility.api';
import { BatchType } from '../../../../../lib/features/batch/types/batch.types';
import { FacilityInRowType } from '../../../../../lib/features/facility/types/facility.type';
import { FacilityListHeader } from './facility-list-header';
import {
  getAllFacilityColumns,
  getMyFacilityColumns,
} from '../_constant/facility-config';
import useFacilityFilter from '../_hooks/useFacilityFilter';
import useFacilityPaging from '../_hooks/useFacilityPaging';
import { CreateFacilityModal } from '../my-facility/_component/create/create-facility-modal';
import { UpdateFacilityModal } from '../my-facility/_component/update/update-facility-modal';
import { ViewFacilityModal } from '../all/_component/view-facility-modal';
import { FacilityExportButtons } from './export/facility-export-buttons';

type FacilityListViewProps = {
  scope: 'mine' | 'all';
};

export function FacilityListView({ scope }: FacilityListViewProps) {
  // ======================================================
  // STATE
  // ======================================================
  const { user } = useAuth();
  const toast = useToast();

  const isMine = scope === 'mine';
  const isAdmin = user?.roles.includes(Role.ADMIN) ?? false;
  const canDelete = isMine || isAdmin;

  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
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
  const [selectedFacilityIds, setSelectedFacilityIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    search,
    getFilters,

    // Options
    statusOptions,
    ownerTypeOptions,
    approvalOptions,
    appendixOptions,
    fieldOptions,
    industryOptions,

    // Giá trị được chọn
    statusFilter,
    setStatusFilter,
    ownerTypeFilter,
    setOwnerTypeFilter,
    approvalFilters,
    setApprovalFilters,
    appendixFilters,
    setAppendixFilters,

    // Field và Industry giữ nguyên
    fieldFilters,
    setFieldFilters,
    industryFilters,
    setIndustryFilters,

    handleSearchChange,
    resetFilters,
  } = useFacilityFilter();
  const {
    handlePageChange,
    handlePageSizeChange,
    page,
    pageSize,
    setPage,
    totalItems,
    setTotalItems,
  } = useFacilityPaging();
  // Bộ lọc chỉ có hiệu lực khi bấm Tìm kiếm, và giữ nguyên khi chuyển trang.
  const [appliedFilters, setAppliedFilters] = useState<FacilityFilters>({});
  const [reloadCount, setReloadCount] = useState(0);
  const reloadFacilities = () => setReloadCount((count) => count + 1);
  const isBatchOpen =
    batches.find((batch) => batch.id === selectedBatchId)?.status ===
    BatchStatus.OPEN;
  const canModify = !!selectedBatchId && (isBatchOpen || isAdmin);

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
      // axiosAuth đã hiện thông báo lỗi.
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

        // Không có đợt đang mở thì xem đợt mới nhất (API trả về mới nhất trước).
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
        };
        const data = await (isMine
          ? facilityService.getMyFacilityList({ ...params, accountId })
          : facilityService.getAllFacilityList(params));
        if (!active) return;

        // Trang hiện tại có thể trống sau khi xóa.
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
    reloadCount,
    setPage,
    setTotalItems,
  ]);

  const canEditMine = isMine && canModify;
  const columns = canEditMine
    ? getMyFacilityColumns({
        onEdit: (facilityId) => {
          setEditingFacilityId(facilityId);
        },
      })
    : getAllFacilityColumns({
        onView: (facilityId) => {
          setSelectedFacilityId(facilityId);
          setViewOpen(true);
        },
        onEdit:
          isAdmin && canModify
            ? (facilityId) => {
                setEditingFacilityId(facilityId);
              }
            : undefined,
      });

  return (
    <div className="flex h-full min-w-0 flex-col gap-2">
      <FacilityListHeader
        title={isMine ? 'Cơ sở của tôi' : 'Danh sách tổng'}
        batchId={selectedBatchId ?? ''}
        accountId={isMine ? accountId : undefined}
        reloadCount={reloadCount}
      />

      {/* SEARCH & FILTER */}
      <div className="border-border bg-card shrink-0 space-y-2 rounded-xl border p-2">
        {/* HÀNG 1: ĐỢT, TÌM KIẾM, TRẠNG THÁI */}
        <div className="grid min-w-0 grid-cols-2 items-center gap-2 sm:grid-cols-[minmax(8rem,12rem)_minmax(0,1fr)_auto]">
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
        </div>

        {/* CÁC BỘ LỌC MỞ RỘNG */}
        {isFilterExpanded && (
          <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            <MultiSelect<FacilityRecordStatus>
              value={statusFilter}
              onChange={setStatusFilter}
              options={statusOptions}
              placeholder="Chọn trạng thái"
            />
            <MultiSelect<OwnerType>
              value={ownerTypeFilter}
              onChange={setOwnerTypeFilter}
              options={ownerTypeOptions}
              placeholder="Chọn loại cơ sở"
            />

            <MultiSelect<FireSafetyApprovalStatus>
              value={approvalFilters}
              onChange={setApprovalFilters}
              options={approvalOptions}
              placeholder="Thẩm duyệt, nghiệm thu"
            />

            <MultiSelect<FacilityAppendix>
              value={appendixFilters}
              onChange={setAppendixFilters}
              options={appendixOptions}
              placeholder="Phân loại cơ sở"
            />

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
        {/* HÀNG 3: ĐẾM KẾT QUẢ VÀ ĐẶT LẠI */}
        <div className="border-border flex flex-wrap items-center justify-between gap-2 border-t pt-2">
          {/* Thông tin số lượng bên trái */}
          <div className="text-muted-foreground text-xs">
            Tìm thấy{' '}
            <span className="text-foreground font-semibold">{totalItems}</span>{' '}
            cơ sở phù hợp
            {!isAdmin && selectedBatchId && !isBatchOpen && (
              <p className="mt-1 text-amber-700 dark:text-amber-400">
                Đợt đã đóng, chỉ xem được.
              </p>
            )}
          </div>

          {/* Cụm nút hành động bên phải */}
          <div className="flex flex-wrap items-center gap-2">
            <FacilityExportButtons
              scope={scope}
              batch={batches.find((batch) => batch.id === selectedBatchId)}
              accountId={accountId}
              appliedFilters={appliedFilters}
              totalItems={totalItems}
            />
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

            {isMine && (
              <>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  disabled={!isBatchOpen}
                  title={
                    isBatchOpen
                      ? undefined
                      : 'Chỉ tạo được cơ sở trong đợt đang mở'
                  }
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-100 hover:text-emerald-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={16} />
                  Tạo cơ sở
                </button>

                <CreateFacilityModal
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
      </div>

      {/* DATA TABLE */}
      <div className="min-h-96 min-w-0 flex-1">
        <DataTable
          tableId={isMine ? 'my-facility-table' : 'all-facility-table'}
          columns={columns}
          onRowDoubleClick={(facility) => {
            if (deleteMode) return;
            if (canModify && (isMine || isAdmin)) {
              setEditingFacilityId(facility.id);
            } else {
              setSelectedFacilityId(facility.id);
              setViewOpen(true);
            }
          }}
          data={facilityList}
          getRowId={(row) => row.id}
          loading={false}
          emptyMessage="Không tìm thấy cơ sở phù hợp với điều kiện tìm kiếm"
          pagination={{
            page,
            pageSize,
            totalItems,
            onPageChange: handlePageChange,
            onPageSizeChange: handlePageSizeChange,
          }}
          selectable={canDelete && canModify && deleteMode}
          selectedRowIds={selectedFacilityIds}
          onSelectionChange={setSelectedFacilityIds}
          canSelectRow={(row) => row.canDelete}
        />
        {canDelete && (
          <>
            <ConfirmModal
              open={showDeleteConfirm}
              title="Xóa cơ sở"
              confirmLabel={`Xóa ${selectedFacilityIds.length} cơ sở`}
              loadingLabel="Đang xóa..."
              isLoading={isDeleting}
              onConfirm={handleDeleteFacilities}
              onClose={() => setShowDeleteConfirm(false)}
            >
              Bạn có chắc chắn muốn xóa{' '}
              <strong>{selectedFacilityIds.length} cơ sở</strong> đã chọn không?
            </ConfirmModal>
            <UpdateFacilityModal
              key={editingFacilityId}
              open={!!editingFacilityId}
              facilityId={editingFacilityId ?? ''}
              batchId={selectedBatchId ?? ''}
              isBatchClosed={!!selectedBatchId && !isBatchOpen}
              onClose={() => {
                setEditingFacilityId(null);
              }}
              onUpdated={reloadFacilities}
            />
          </>
        )}
        <ViewFacilityModal
          open={viewOpen}
          onClose={() => setViewOpen(false)}
          facilityId={selectedFacilityId}
          batchId={selectedBatchId ?? ''}
        />
      </div>
    </div>
  );
}
