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
import type { Outreach, OutreachFilter } from '../types/outreach.types';
import { outreachColumns } from './outreach-columns';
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
import { OutreachExport } from './outreach-export';
import { ColumnFacetFilter } from './column-facet-filter';

export function OutreachList({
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
  list: ReturnType<typeof useReportPage<Outreach, OutreachFilter>>;
  resourceKey: string;
  officers?: OfficerResource;
  isAdmin: boolean;
  canWrite: boolean;
  windowClosed: boolean;
  onAdd: () => void;
  onEdit: (row: Outreach) => void;
  onDelete: (row: Outreach) => void;
}) {
  const { filters, changeFilters } = list;
  const layout = useTableLayout('outreach');
  const groups = useColumnGroups('outreach');
  const facilityLayout = useTableLayout('facility');
  const headerFilters = useListHeaderFilters(
    'outreach',
    filters,
    changeFilters,
    officers,
    layout.data,
    facilityLayout.data,
  );
  const columns: ColumnDef<Outreach>[] = [
    ...outreachColumns(),
    ...(isAdmin
      ? [
          {
            id: 'updated',
            header: 'Cập nhật cuối',
            cell: (row: Outreach) =>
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
              label={`Sửa tuyên truyền ${row.organisationName}`}
              hint="Sửa"
              onClick={() => onEdit(row)}
            />
          )}
          {canWrite && !windowClosed && row.canDelete && (
            <RowAction
              icon={Trash2}
              label={`Xóa tuyên truyền ${row.organisationName}`}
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
          <p className="mb-1 text-sm font-medium">Ngày báo cáo tuyên truyền</p>
          <DateRangeFilter range={filters} onChange={changeFilters} />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <ReportSearch
            placeholder="Tên cơ sở / đơn vị…"
            onSearch={(keyword) =>
              changeFilters({ search: keyword || undefined })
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
            source="outreach"
            filters={filters}
            changeFilters={changeFilters}
            resourceKey={resourceKey}
          />
          <OutreachExport
            filters={filters}
            layout={layout.data}
            isAdmin={isAdmin}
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
              <Plus size={16} aria-hidden /> Thêm tuyên truyền
            </button>
          )}
        </div>
      </div>
      {validRange(filters) &&
        (list.error ? (
          <LoadError retry={list.retry}>
            Không tải được danh sách tuyên truyền.
          </LoadError>
        ) : (
          <div className="min-h-80 flex-1">
            <DataTable
              tableId="daily-report-outreach"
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
              getRowId={(row) => row.id}
              pagination={list.pagination}
            />
          </div>
        ))}
    </div>
  );
}
