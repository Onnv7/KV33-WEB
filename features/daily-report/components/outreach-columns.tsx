import type { ColumnDef } from '@/shared/ui/data-table';
import type { Outreach } from '../types/outreach.types';
import { reportDate } from '../date-ranges';

export function outreachColumns(): ColumnDef<Outreach>[] {
  return [
    { id: 'officer', header: 'Cán bộ', cell: (row) => row.officerName },
    {
      id: 'organisation',
      header: 'Cơ sở / đơn vị',
      cell: (row) => row.organisationName,
    },
    { id: 'ward', header: 'Phường', cell: (row) => row.ward || '—' },
    { id: 'date', header: 'Ngày', cell: (row) => reportDate(row.day) },
  ];
}
export const outreachDetailColumns = outreachColumns();
