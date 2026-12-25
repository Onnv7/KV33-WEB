'use client';

import { DataTable } from '@/shared/ui/data-table';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { FacilityListHeader } from './facility-list-header';
import { getAllFacilityColumns, getMyFacilityColumns } from './facility-config';
import { UpdateFacilityModal } from '@/features/facility/components/update/update-facility-modal';
import { ViewFacilityModal } from '@/features/facility/components/view/view-facility-modal';

import { useFacilityList } from '../../hooks/use-facility-list';
import { FacilityFilterPanel } from './facility-filter-panel';
type FacilityListViewProps = {
  scope: 'mine' | 'all';
};

export function FacilityListView({ scope }: FacilityListViewProps) {
  const model = useFacilityList({ scope });
  const {
    isMine,
    isAdmin,
    selectedBatchId,
    setEditingFacilityId,
    setViewOpen,
    setSelectedFacilityId,
    reloadCount,
    canModify,
    accountId,
    canDelete,
    facilityList,
    editingFacilityId,
    viewOpen,
    selectedFacilityId,
    deleteMode,
    selectedFacilityIds,
    setSelectedFacilityIds,
    isDeleting,
    showDeleteConfirm,
    setShowDeleteConfirm,
    handlePageChange,
    handlePageSizeChange,
    page,
    pageSize,
    totalItems,
    reloadFacilities,
    isBatchOpen,
    handleDeleteFacilities,
  } = model;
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
      <FacilityFilterPanel model={model} />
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
