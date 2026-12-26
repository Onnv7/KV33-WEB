import {
  ownerTypeMap,
  ownerTypeTones,
  type OwnerType,
} from '@/shared/constants/enum.constant';
import { Badge } from '@/shared/ui/badge';
import type { ColumnDef } from '@/shared/ui/data-table';
import { reportDate } from '../date-ranges';
import {
  groupKey,
  groupLabels,
  penaltyDescription,
} from '../penalty-breakdowns';
import { fineText } from '../penalty-values';
import { reportText } from '../report-values';
import type { FacilityGroup, Penalty } from '../types/penalty.types';

function GroupBadge({ group }: { group: FacilityGroup }) {
  return (
    <Badge tone={group === 1 ? 'sky' : group === 2 ? 'amber' : 'neutral'}>
      {groupLabels[groupKey(group)]}
    </Badge>
  );
}

function OwnerBadge({ ownerType }: { ownerType: OwnerType | null }) {
  return ownerType ? (
    <Badge tone={ownerTypeTones[ownerType]}>{ownerTypeMap[ownerType]}</Badge>
  ) : (
    'Chưa rõ loại'
  );
}

const group: ColumnDef<Penalty> = {
  id: 'group',
  header: 'Nhóm',
  hidden: true,
  cell: ({ facility }) => <GroupBadge group={facility.group} />,
};

export function penaltyColumns(): ColumnDef<Penalty>[] {
  return [
    {
      id: 'facility',
      header: 'Cơ sở',
      width: '18rem',
      cell: ({ facility }) => (
        <div className="whitespace-normal">
          <p className="font-medium">{reportText(facility.name)}</p>
          <p className="text-muted-foreground">
            {reportText(facility.address)}
          </p>
        </div>
      ),
    },
    {
      id: 'owner',
      header: 'Tổ chức/Cá nhân',
      cell: ({ facility }) => <OwnerBadge ownerType={facility.ownerType} />,
    },
    group,
    {
      id: 'officer',
      header: 'Cán bộ',
      cell: (row) => reportText(row.officerName),
    },
    {
      id: 'date',
      header: 'Ngày báo cáo',
      cell: (row) => (
        <div className="space-y-0.5 whitespace-nowrap tabular-nums">
          <div className="font-semibold">
            Xử phạt: {reportDate(row.penaltyReportedOn)}
          </div>
          <div className="text-muted-foreground">
            Kiểm tra: {reportDate(row.inspectionReportedOn)}
          </div>
        </div>
      ),
    },
    {
      id: 'shortcomings',
      header: 'Tồn tại thiếu sót',
      align: 'right',
      cell: (row) => row.shortcomingCount.toLocaleString('vi-VN'),
    },
    {
      id: 'violations',
      header: 'Hành vi VPHC',
      align: 'right',
      cell: (row) => row.violationCount.toLocaleString('vi-VN'),
    },
    {
      id: 'fine',
      header: 'Tiền phạt',
      align: 'right',
      cell: (row) => (
        <span className="whitespace-nowrap tabular-nums">
          {fineText(row.fineMillions)}
        </span>
      ),
    },
    {
      id: 'description',
      header: 'Mô tả lỗi',
      width: '16rem',
      cell: ({ violationDescription }) => {
        const description = penaltyDescription(violationDescription);
        return (
          <span
            title={description}
            className="line-clamp-2 w-64 max-w-[65vw] wrap-anywhere whitespace-pre-wrap"
          >
            {description}
          </span>
        );
      },
    },
  ];
}

export const penaltyDetailColumns: ColumnDef<Penalty>[] = [
  {
    id: 'facility',
    header: 'Cơ sở',
    width: '17rem',
    cell: ({ facility }) => (
      <div className="space-y-1 whitespace-normal">
        <p className="font-medium">{reportText(facility.name)}</p>
        <p className="text-muted-foreground">{reportText(facility.address)}</p>
        <div className="flex flex-wrap gap-1">
          <GroupBadge group={facility.group} />
          <OwnerBadge ownerType={facility.ownerType} />
        </div>
      </div>
    ),
  },
  {
    id: 'officer',
    header: 'Cán bộ / ngày',
    cell: (row) => (
      <>
        <p>{reportText(row.officerName)}</p>
        <p className="text-muted-foreground tabular-nums">
          {reportDate(row.penaltyReportedOn)}
        </p>
      </>
    ),
  },
  {
    id: 'shortcomings',
    header: 'Tồn tại',
    align: 'right',
    cell: (row) => row.shortcomingCount.toLocaleString('vi-VN'),
  },
  {
    id: 'violations',
    header: 'Hành vi',
    align: 'right',
    cell: (row) => row.violationCount.toLocaleString('vi-VN'),
  },
  {
    id: 'fine',
    header: 'Tiền phạt',
    align: 'right',
    cell: (row) => (
      <span className="font-semibold whitespace-nowrap tabular-nums">
        {fineText(row.fineMillions)}
      </span>
    ),
  },
  {
    id: 'description',
    header: 'Mô tả lỗi',
    width: '15rem',
    cell: ({ violationDescription }) => (
      <span className="block w-56 max-w-[65vw] wrap-anywhere whitespace-pre-wrap">
        {penaltyDescription(violationDescription)}
      </span>
    ),
  },
];
