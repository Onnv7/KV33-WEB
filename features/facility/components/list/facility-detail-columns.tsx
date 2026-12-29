import { ColumnDef } from '@/shared/ui/data-table';
import { FacilityInRowType } from '@/features/facility/types/facility.types';

export const commonDetailColumns: ColumnDef<FacilityInRowType>[] = [
  {
    id: 'facilityCodes',
    header: 'Mã PC07 / Mã Trung tâm chỉ huy',
    sort: { key: 'pc07RecordCode' },
    align: 'center',
    width: '250px',
    cell: (row) => (
      <div className="w-full space-y-1.5 text-left">
        <p className="font-medium whitespace-nowrap">
          {row.pc07RecordCode || '—'}
        </p>
        <p className="text-muted-foreground whitespace-nowrap">
          {row.commandCenter?.code || '—'}
        </p>
      </div>
    ),
  },
  {
    id: 'address',
    header: 'Địa chỉ',
    sort: { key: 'streetName' },
    align: 'center',
    width: '230px',
    cell: (row) => (
      <div className="w-full min-w-[180px] text-left">
        <p>{row.streetName || '—'}</p>
        <p className="text-muted-foreground mt-1 text-xs">
          {[row.neighborhood, row.ward].filter(Boolean).join(', ') || '—'}
        </p>
      </div>
    ),
  },

  {
    id: 'industry',
    header: 'Ngành nghề',
    sort: { key: 'industry' },
    align: 'left',
    width: '300px',
    cell: (row) => (
      <div className="w-full min-w-[220px] text-left">
        <p className="text-foreground font-medium">
          {row.industry?.name || '—'}
        </p>
      </div>
    ),
  },
  {
    id: 'field',
    header: 'Lĩnh vực',
    sort: { key: 'field' },
    width: '180px',
    cell: (row) => row.field?.name || '—',
  },
  {
    id: 'managementOfficer',
    header: 'Cán bộ quản lý',
    width: '160px',
    align: 'left',
    cell: (row) => (
      <span className="block w-full text-left whitespace-nowrap">
        {row.managementOfficer || '—'}
      </span>
    ),
  },
];
