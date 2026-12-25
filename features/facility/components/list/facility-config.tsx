import { Pencil, Eye } from 'lucide-react';
import { ColumnDef } from '@/shared/ui/data-table';
import { facilityRecordStatusMap } from '@/shared/constants/enum.constant';
import { FacilityInRowType } from '@/features/facility/types/facility.types';

import { commonDetailColumns } from './facility-detail-columns';
const nameColumn: ColumnDef<FacilityInRowType> = {
  id: 'name',
  header: 'Tên cơ sở',
  width: '260px',
  cell: (row) => (
    <div className="w-full min-w-[220px] text-left">
      <p className="text-foreground font-semibold">{row.name}</p>
      <p className="text-muted-foreground mt-1 text-xs">
        {row.ownerType === 'ORGANIZATION'
          ? 'Tổ chức'
          : 'Cá nhân / Hộ kinh doanh'}
      </p>
    </div>
  ),
};

const recordStatusColumn: ColumnDef<FacilityInRowType> = {
  id: 'facilityRecordStatus',
  header: 'Trạng thái hồ sơ',
  align: 'center',
  width: '150px',
  cell: (row) => (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
        row.facilityRecordStatus === 'ACTIVE'
          ? 'bg-blue-500/10 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400'
          : row.facilityRecordStatus === 'NEW'
            ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'
            : 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
      }`}
    >
      {facilityRecordStatusMap[row.facilityRecordStatus] ?? 'Không xác định'}
    </span>
  ),
};

const buildFacilityColumns = (
  actionsColumn: ColumnDef<FacilityInRowType>,
): ColumnDef<FacilityInRowType>[] => [
  nameColumn,
  recordStatusColumn,
  ...commonDetailColumns,
  actionsColumn,
];

export const getMyFacilityColumns = ({
  onEdit,
}: {
  onEdit: (facilityId: string) => void;
}): ColumnDef<FacilityInRowType>[] =>
  buildFacilityColumns({
    id: 'actions',
    header: 'Thao tác',
    align: 'center',
    width: '110px',
    hideable: false,
    cell: (row) => (
      <div className="flex w-full items-center justify-center gap-1">
        <button
          type="button"
          title="Chỉnh sửa"
          aria-label="Chỉnh sửa"
          onClick={() => onEdit(row.id)}
          className="text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg p-2 transition"
        >
          <Pencil size={17} />
        </button>
      </div>
    ),
  });

export const getAllFacilityColumns = ({
  onView,
  onEdit,
}: {
  onView: (facilityId: string) => void;
  onEdit?: (facilityId: string) => void;
}): ColumnDef<FacilityInRowType>[] =>
  buildFacilityColumns({
    id: 'actions',
    header: 'Thao tác',
    align: 'center',
    width: '110px',
    hideable: false,
    cell: (row) => (
      <div className="flex w-full items-center justify-center gap-1">
        <button
          type="button"
          title="Xem chi tiết"
          aria-label="Xem chi tiết"
          onClick={() => onView(row.id)}
          className="text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg p-2 transition"
        >
          <Eye size={17} />
        </button>
        {onEdit && (
          <button
            type="button"
            title="Chỉnh sửa"
            aria-label="Chỉnh sửa"
            onClick={() => onEdit(row.id)}
            className="text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg p-2 transition"
          >
            <Pencil size={17} />
          </button>
        )}
      </div>
    ),
  });
