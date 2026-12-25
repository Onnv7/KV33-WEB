import { Pencil, Eye } from 'lucide-react';
import { ColumnDef } from '@/shared/ui/data-table';
import { Badge } from '@/shared/ui/badge';
import {
  facilityRecordStatusMap,
  facilityRecordStatusTones,
  ownerTypeMap,
  ownerTypeTones,
  OwnerType,
} from '@/shared/constants/enum.constant';
import { FacilityInRowType } from '@/features/facility/types/facility.types';

import { commonDetailColumns } from './facility-detail-columns';
const nameColumn: ColumnDef<FacilityInRowType> = {
  id: 'name',
  header: 'Tên cơ sở',
  width: '260px',
  cell: (row) => (
    <div className="w-full min-w-[220px] text-left">
      <p className="text-foreground font-semibold">{row.name}</p>
      <div className="mt-1">
        <Badge tone={ownerTypeTones[row.ownerType]}>
          {row.ownerType !== OwnerType.ORGANIZATION
            ? 'Cá nhân / Hộ kinh doanh'
            : ownerTypeMap[row.ownerType]}
        </Badge>
      </div>
    </div>
  ),
};

const recordStatusColumn: ColumnDef<FacilityInRowType> = {
  id: 'facilityRecordStatus',
  header: 'Trạng thái hồ sơ',
  align: 'center',
  width: '150px',
  cell: (row) => (
    <Badge tone={facilityRecordStatusTones[row.facilityRecordStatus]}>
      {facilityRecordStatusMap[row.facilityRecordStatus] ?? 'Không xác định'}
    </Badge>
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
