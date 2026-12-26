import {
  ownerTypeMap,
  ownerTypeTones,
  type OwnerType,
} from '@/shared/constants/enum.constant';
import { Badge } from '@/shared/ui/badge';
import type { ColumnDef } from '@/shared/ui/data-table';
import { reportDate } from '../date-ranges';
import { reportText } from '../report-values';
import type { Penalty } from '../types/penalty.types';
import { AppendixBadges } from './appendix-badges';

function OwnerBadge({ ownerType }: { ownerType: OwnerType | null }) {
  return ownerType ? (
    <Badge tone={ownerTypeTones[ownerType]}>{ownerTypeMap[ownerType]}</Badge>
  ) : (
    'Chưa rõ loại'
  );
}

const appendix: ColumnDef<Penalty> = {
  id: 'appendix',
  header: 'Phụ lục',
  hidden: true,
  cell: ({ facility }) => <AppendixBadges appendices={facility.appendices} />,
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
    appendix,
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
          <AppendixBadges appendices={facility.appendices} />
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
];
