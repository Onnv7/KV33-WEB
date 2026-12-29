'use client';

import { useState } from 'react';
import { FacilityPlanUsage } from '../../plans/facility-plan-usage';
import { DataTable } from '@/shared/ui/data-table';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { getAllFacilityColumns, getMyFacilityColumns } from './facility-config';
import { UpdateFacilityModal } from '@/features/facility/components/update/update-facility-modal';
import { ViewFacilityModal } from '@/features/facility/components/view/view-facility-modal';
import { FacilityShareModal } from '@/features/facility/share/facility-share-modal';

import { useFacilityList } from '../../hooks/use-facility-list';
import { FacilityFilterPanel } from './facility-filter-panel';
import { arrangeColumns } from '@/features/table-column/arrange-columns';
import { useColumnGroups } from '@/features/table-column/hooks/use-column-groups';
type FacilityListViewProps = {
  scope: 'mine' | 'all';
};

export function FacilityListView({ scope }: FacilityListViewProps) {
  const [planUsageRevision, setPlanUsageRevision] = useState(0);
  const model = useFacilityList({ scope });
  const groups = useColumnGroups('facility');
  const {
    canEditMine,
    canEditAll,
    isMine,
    isAdmin,
    selectedBatchId,
    setEditingFacilityId,
    setViewOpen,
    setSelectedFacilityId,
    canModify,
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
    reloadCount,
    isBatchOpen,
    handleDeleteFacilities,
    layout,
    headerFilters,
    sorting,
    changeSort,
  } = model;
  const [sharedFacility, setSharedFacility] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const columns = canEditMine
    ? getMyFacilityColumns({
        onEdit: (facilityId) => {
          setEditingFacilityId(facilityId);
        },
        onShare: setSharedFacility,
      })
    : getAllFacilityColumns({
        onView: (facilityId) => {
          setSelectedFacilityId(facilityId);
          setViewOpen(true);
        },
        onEdit: canEditAll
          ? (facilityId) => {
              setEditingFacilityId(facilityId);
            }
          : undefined,
        onShare: setSharedFacility,
      });
  const customColumnIds = new Set(
    layout.data?.filter(({ builtin }) => !builtin).map(({ id }) => id),
  );
  const tableColumns = layout.loading
    ? []
    : arrangeColumns(columns, layout.data, [], groups.data).map((column) => ({
        ...column,
        filter: headerFilters.get(column.id),
        sort: customColumnIds.has(column.id)
          ? { key: `column:${column.id}` }
          : column.sort,
      }));

  return (
    <div className="flex h-full min-w-0 flex-col gap-2">
      <FacilityFilterPanel model={model} />
      {isAdmin && !isMine && (
        <FacilityPlanUsage
          revision={planUsageRevision}
          facilityRevision={reloadCount}
        />
      )}
      <div className="min-h-96 min-w-0 flex-1">
        <DataTable
          tableId={isMine ? 'my-facility-table' : 'all-facility-table'}
          columns={tableColumns}
          sorting={sorting}
          onSortChange={changeSort}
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
          loading={layout.loading}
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
              canUpdateFacility={canEditMine || canEditAll}
              onClose={() => {
                setEditingFacilityId(null);
              }}
              onUpdated={reloadFacilities}
              onPlanUsageChanged={() =>
                setPlanUsageRevision((revision) => revision + 1)
              }
            />
          </>
        )}
        <ViewFacilityModal
          open={viewOpen}
          onClose={() => setViewOpen(false)}
          facilityId={selectedFacilityId}
          batchId={selectedBatchId ?? ''}
        />
        {sharedFacility && (
          <FacilityShareModal
            facilityId={sharedFacility.id}
            facilityName={sharedFacility.name}
            batchId={selectedBatchId ?? ''}
            onClose={() => setSharedFacility(null)}
          />
        )}
      </div>
    </div>
  );
}
