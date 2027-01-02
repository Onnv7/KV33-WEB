import { FacilityRoleValues } from '@/features/facility/components/facility-role-values';
import type { ColumnDef } from '@/shared/ui/data-table';
import type { Penalty } from '../types/penalty.types';
import { reportDate } from '../date-ranges';
import { reportText } from '../report-values';
import { FacilityChangedBadge } from './facility-changes';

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
          <FacilityChangedBadge changes={facility.changes} />
        </div>
      ),
    },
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
    cell: ({ facility, facilityValues }) => (
      <div className="space-y-1 whitespace-normal">
        <p className="font-medium">{reportText(facility.name)}</p>
        <p className="text-muted-foreground">{reportText(facility.address)}</p>
        <FacilityChangedBadge changes={facility.changes} />
        <div className="flex flex-wrap gap-1">
          <FacilityRoleValues values={facilityValues} />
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
