import { ColumnDef } from '@/shared/ui/data-table';
import { FacilityInRowType } from '@/features/facility/types/facility.types';

export const commonDetailColumns: ColumnDef<FacilityInRowType>[] = [
  {
    id: 'pc07Code',
    header: 'Mã PC07',
    sort: { key: 'pc07RecordCode' },
    width: '180px',
    cell: (row) => (
      <span className="whitespace-nowrap">{row.pc07RecordCode || '—'}</span>
    ),
  },
  {
    id: 'commandCenterCode',
    header: 'Mã Trung tâm chỉ huy',
    sort: { key: 'commandCenterCode' },
    width: '180px',
    cell: (row) => (
      <span className="whitespace-nowrap">
        {row.commandCenter?.code || '—'}
      </span>
    ),
  },
  {
    id: 'streetName',
    header: 'Số nhà, đường',
    sort: { key: 'streetName' },
    width: '200px',
    cell: (row) => row.streetName || '—',
  },
  {
    id: 'neighborhood',
    header: 'Khu phố',
    sort: { key: 'neighborhood' },
    width: '140px',
    cell: (row) => row.neighborhood || '—',
  },
  {
    id: 'ward',
    header: 'Phường',
    sort: { key: 'ward' },
    width: '160px',
    cell: (row) => row.ward || '—',
  },
  {
    id: 'field',
    header: 'Lĩnh vực',
    sort: { key: 'field' },
    width: '180px',
    cell: (row) => row.field?.name || '—',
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
    id: 'managementOfficer',
    header: 'Cán bộ quản lý',
    sort: { key: 'managementOfficer' },
    width: '160px',
    align: 'left',
    cell: (row) => (
      <span className="block w-full text-left whitespace-nowrap">
        {row.managementOfficer || '—'}
      </span>
    ),
  },
];
