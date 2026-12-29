import { RowAction } from '@/shared/ui/row-action';
import { Pencil, Eye, Share2 } from 'lucide-react';
import { ColumnDef } from '@/shared/ui/data-table';
import { Badge } from '@/shared/ui/badge';
import {
  facilityRecordStatusMap,
  facilityRecordStatusTones,
} from '@/shared/constants/enum.constant';
import { FacilityInRowType } from '@/features/facility/types/facility.types';

import { commonDetailColumns } from './facility-detail-columns';
const nameColumn: ColumnDef<FacilityInRowType> = {
  id: 'name',
  header: 'Tên cơ sở',
  sort: { key: 'name' },
  width: '260px',
  cell: (row) => (
    <div className="w-full min-w-[220px] text-left">
      <p className="text-foreground font-semibold">{row.name}</p>
    </div>
  ),
};

const recordStatusColumn: ColumnDef<FacilityInRowType> = {
  id: 'facilityRecordStatus',
  header: 'Trạng thái hồ sơ',
  sort: { key: 'status' },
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
  onShare,
}: {
  onShare: (facility: FacilityInRowType) => void;
  onEdit: (facilityId: string) => void;
}): ColumnDef<FacilityInRowType>[] =>
  buildFacilityColumns({
    id: 'actions',
    header: 'Thao tác',
    align: 'center',
    width: '140px',
    hideable: false,
    cell: (row) => (
      <div className="flex w-full items-center justify-center gap-1">
        <RowAction
          icon={Pencil}
          label={`Chỉnh sửa ${row.name}`}
          hint="Chỉnh sửa"
          onClick={() => onEdit(row.id)}
        />
        <RowAction
          icon={Share2}
          label={`Chia sẻ ${row.name}`}
          hint="Chia sẻ"
          onClick={() => onShare(row)}
        />
      </div>
    ),
  });

export const getAllFacilityColumns = ({
  onView,
  onEdit,
  onShare,
}: {
  onShare: (facility: FacilityInRowType) => void;
  onView: (facilityId: string) => void;
  onEdit?: (facilityId: string) => void;
}): ColumnDef<FacilityInRowType>[] =>
  buildFacilityColumns({
    id: 'actions',
    header: 'Thao tác',
    align: 'center',
    width: '140px',
    hideable: false,
    cell: (row) => (
      <div className="flex w-full items-center justify-center gap-1">
        <RowAction
          icon={Eye}
          label={`Xem chi tiết ${row.name}`}
          hint="Xem chi tiết"
          tone="neutral"
          onClick={() => onView(row.id)}
        />
        {onEdit && (
          <RowAction
            icon={Pencil}
            label={`Chỉnh sửa ${row.name}`}
            hint="Chỉnh sửa"
            onClick={() => onEdit(row.id)}
          />
        )}
        <RowAction
          icon={Share2}
          label={`Chia sẻ ${row.name}`}
          hint="Chia sẻ"
          onClick={() => onShare(row)}
        />
      </div>
    ),
  });
