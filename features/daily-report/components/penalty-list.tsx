import {
  attachHeaderFilters,
  useListHeaderFilters,
} from '../hooks/use-list-header-filters';
import { arrangeColumns } from '@/features/table-column/arrange-columns';
import { useColumnGroups } from '@/features/table-column/hooks/use-column-groups';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { RowAction } from '@/shared/ui/row-action';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import type { useReportPage } from '../hooks/use-report-page';
import type { Penalty, PenaltyFilter } from '../types/penalty.types';
import { penaltyColumns } from './penalty-columns';
import {
  DateRangeFilter,
  filterPanel,
  LoadError,
  OfficerFilter,
  type OfficerResource,
  primaryButton,
  ReportSearch,
  validRange,
} from './report-controls';
import { PenaltyExport } from './penalty-export';
import { ColumnFacetFilter } from './column-facet-filter';

export function PenaltyList({
  list,
  resourceKey,
  officers,
  isAdmin,
  canWrite,
  windowClosed,
  onAdd,
  onEdit,
  onDelete,
}: {
  list: ReturnType<typeof useReportPage<Penalty, PenaltyFilter>>;
  resourceKey: string;
  officers?: OfficerResource;
  isAdmin: boolean;
  canWrite: boolean;
  windowClosed: boolean;
  onAdd: () => void;
  onEdit: (row: Penalty) => void;
  onDelete: (row: Penalty) => void;
}) {
  const { filters, changeFilters } = list;
  const layout = useTableLayout('penalty');
  const groups = useColumnGroups('penalty');
  const facilityLayout = useTableLayout('facility');
  const headerFilters = useListHeaderFilters(
    'penalty',
    filters,
    changeFilters,
    officers,
    layout.data,
    facilityLayout.data,
  );
  const columns: ColumnDef<Penalty>[] = [
    ...penaltyColumns(),
    ...(isAdmin
      ? [
          {
            id: 'updated',
            header: 'Cập nhật cuối',
            cell: (row: Penalty) =>
              row.lastUpdate ? (
                <LastUpdateInfo value={row.lastUpdate} inline />
              ) : (
                '-'
              ),
          },
        ]
      : []),
    {
      id: 'actions',
      header: 'Thao tác',
      hideable: false,
      cell: (row) => (
        <div className="flex items-center gap-0.5">
          {canWrite && !windowClosed && row.canEdit && (
            <RowAction
              icon={Pencil}
              label={`Sửa xử phạt ${row.facility.name}`}
              hint="Sửa"
              onClick={() => onEdit(row)}
            />
          )}
          {canWrite && !windowClosed && row.canDelete && (
            <RowAction
              icon={Trash2}
              label={`Xóa xử phạt ${row.facility.name}`}
              hint="Xóa"
              tone="danger"
              onClick={() => onDelete(row)}
            />
          )}
        </div>
      ),
    },
  ];
  return (
    <div className="flex h-full min-w-0 flex-col gap-3">
      <div className={`${filterPanel} shrink-0`}>
        <div>
          <p className="mb-1 text-sm font-medium">Ngày báo cáo xử phạt</p>
          <DateRangeFilter range={filters} onChange={changeFilters} />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <ReportSearch
            onSearch={(keyword) =>
              changeFilters({ keyword: keyword || undefined })
            }
          />
          <OfficerFilter
            resource={officers}
            value={filters.officerId}
            onChange={(officerId) =>
              changeFilters({ officerId: officerId || undefined })
            }
          />
          <ColumnFacetFilter
            source="penalty"
            filters={filters}
            changeFilters={changeFilters}
            resourceKey={resourceKey}
          />
          <PenaltyExport
            filters={filters}
            layout={layout.data}
            disabled={
              !validRange(filters) ||
              layout.loading ||
              !layout.data ||
              Boolean(layout.error)
            }
          />
          {canWrite && (
            <button
              type="button"
              className={primaryButton}
              disabled={windowClosed}
              onClick={onAdd}
            >
              <Plus size={16} aria-hidden /> Thêm xử phạt
            </button>
          )}
        </div>
      </div>
      {validRange(filters) &&
        (list.error ? (
          <LoadError retry={list.retry}>
            Không tải được danh sách xử phạt.
          </LoadError>
        ) : (
          <div className="min-h-80 flex-1">
            <DataTable
              tableId="daily-report-penalties"
              columns={
                layout.loading
                  ? []
                  : attachHeaderFilters(
                      arrangeColumns(
                        columns,
                        layout.data,
                        facilityLayout.data,
                        groups.data,
                      ),
                      headerFilters,
                    )
              }
              data={list.data?.items ?? []}
              loading={list.loading || layout.loading}
              getRowId={(row) => row.inspectionId}
              pagination={list.pagination}
            />
          </div>
        ))}
    </div>
  );
}
