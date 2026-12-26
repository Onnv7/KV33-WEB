import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useId } from 'react';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import DropList from '@/shared/ui/drop-list';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import type { useReportPage } from '../hooks/use-report-page';
import { groupLabels } from '../penalty-breakdowns';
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
  secondaryButton,
  validRange,
} from './report-controls';
import { PenaltyExport } from './penalty-export';

export function PenaltyList({
  list,
  officers,
  isAdmin,
  canWrite,
  windowClosed,
  onAdd,
  onEdit,
  onDelete,
}: {
  list: ReturnType<typeof useReportPage<Penalty, PenaltyFilter>>;
  officers?: OfficerResource;
  isAdmin: boolean;
  canWrite: boolean;
  windowClosed: boolean;
  onAdd: () => void;
  onEdit: (row: Penalty) => void;
  onDelete: (row: Penalty) => void;
}) {
  const { filters, changeFilters } = list;
  const groupId = useId();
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
        <div className="flex items-center gap-1.5">
          {canWrite && !windowClosed && row.canEdit && (
            <button
              type="button"
              className={secondaryButton + ' text-primary'}
              onClick={() => onEdit(row)}
            >
              <Pencil size={14} aria-hidden /> Sửa
            </button>
          )}
          {canWrite && !windowClosed && row.canDelete && (
            <button
              type="button"
              className={secondaryButton + ' text-destructive'}
              onClick={() => onDelete(row)}
            >
              <Trash2 size={14} aria-hidden /> Xóa
            </button>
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
          <div className="w-full sm:w-48">
            <label
              htmlFor={groupId}
              className="mb-1.5 block text-sm font-medium"
            >
              Nhóm cơ sở
            </label>
            <DropList
              id={groupId}
              showSearch={false}
              value={filters.group ?? ''}
              options={[
                { value: '', label: 'Tất cả nhóm' },
                ...(['1', '2', 'none'] as const).map((value) => ({
                  value,
                  label: groupLabels[value],
                })),
              ]}
              onChange={(value) =>
                changeFilters({
                  group:
                    value === '1' || value === '2' || value === 'none'
                      ? value
                      : undefined,
                })
              }
            />
          </div>
          <PenaltyExport filters={filters} disabled={!validRange(filters)} />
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
              columns={columns}
              data={list.data?.items ?? []}
              loading={list.loading}
              getRowId={(row) => row.inspectionId}
              pagination={list.pagination}
            />
          </div>
        ))}
    </div>
  );
}
