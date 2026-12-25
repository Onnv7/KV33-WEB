import { Badge } from '@/shared/ui/badge';
import { ColumnDef } from '@/shared/ui/data-table';
import {
  facilityStatusTones,
  approvalStatusTones,
  facilityAppendixTones,
  facilityStatusMap,
  approvalStatusMap,
  facilityAppendixMap,
} from '@/shared/constants/enum.constant';
import { FacilityInRowType } from '@/features/facility/types/facility.types';

export const commonDetailColumns: ColumnDef<FacilityInRowType>[] = [
  {
    id: 'facilityStatus',
    header: 'Trạng thái cơ sở',
    align: 'center',
    width: '150px',
    cell: (row) => (
      <Badge tone={facilityStatusTones[row.facilityStatus]}>
        {facilityStatusMap[row.facilityStatus]}
      </Badge>
    ),
  },
  {
    id: 'facilityCodes',
    header: 'Mã PC07 / Mã Trung tâm chỉ huy',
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
    align: 'center',
    width: '230px',
    cell: (row) => (
      <div className="w-full min-w-[180px] text-left">
        <p>{row.streetName || '—'}</p>
        <p className="text-muted-foreground mt-1 text-xs">
          {row.neighborhood || '—'}, {row.ward || '—'}
        </p>
      </div>
    ),
  },
  {
    id: 'establishedYear',
    header: 'Năm thành lập',
    align: 'center',
    width: '120px',
    cell: (row) => (
      <span className="whitespace-nowrap">{row.establishedYear ?? '—'}</span>
    ),
  },
  {
    id: 'fireSafetyApprovalStatus',
    header: 'Tình trạng PCCC',
    width: '280px',
    align: 'center',
    cell: (row) => (
      <div className="flex w-full justify-center">
        {row.fireSafetyApprovalStatus ? (
          <Badge tone={approvalStatusTones[row.fireSafetyApprovalStatus]}>
            {approvalStatusMap[row.fireSafetyApprovalStatus] ??
              row.fireSafetyApprovalStatus}
          </Badge>
        ) : (
          '—'
        )}
      </div>
    ),
  },
  {
    id: 'facilityAppendixList',
    header: 'Phân loại cơ sở',
    width: '190px',
    align: 'center',
    cell: (row) => (
      <div className="w-full min-w-[170px]">
        {row.facilityAppendixList?.length ? (
          <div className="flex flex-wrap justify-center gap-1">
            {row.facilityAppendixList.map((item) => (
              <Badge key={item} tone={facilityAppendixTones[item]}>
                {facilityAppendixMap[item] ?? item}
              </Badge>
            ))}
          </div>
        ) : (
          '—'
        )}
      </div>
    ),
  },

  {
    id: 'numberOfFloors',
    header: 'Số tầng',
    align: 'center',
    width: '100px',
    cell: (row) => (
      <span className="whitespace-nowrap">
        {row.facilityScale?.numberOfFloors?.toLocaleString('vi-VN') ?? '—'}
      </span>
    ),
  },
  {
    id: 'totalArea',
    header: 'Tổng diện tích',
    align: 'center',
    width: '140px',
    cell: (row) => (
      <span className="font-semibold whitespace-nowrap">
        {row.facilityScale?.totalArea != null
          ? `${row.facilityScale.totalArea.toLocaleString('vi-VN')} m²`
          : '—'}
      </span>
    ),
  },
  {
    id: 'volume',
    header: 'Thể tích',
    align: 'center',
    width: '120px',
    cell: (row) => (
      <span className="whitespace-nowrap">
        {row.facilityScale?.volume != null
          ? `${row.facilityScale.volume.toLocaleString('vi-VN')} m³`
          : '—'}
      </span>
    ),
  },
  {
    id: 'industry',
    header: 'Ngành nghề',
    align: 'left',
    width: '300px',
    cell: (row) => (
      <div className="w-full min-w-[260px] text-left">
        <p className="text-foreground font-medium">
          {row.industry?.name || '—'}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">
          {row.field?.name || '—'}
        </p>
      </div>
    ),
  },
  {
    id: 'commandCenterStatus',
    header: 'Thông tin Trung tâm chỉ huy',
    align: 'center',
    width: '190px',
    cell: (row) => {
      const getStatusLabel = (value?: boolean) => {
        if (value === true) return 'Có';
        if (value === false) return 'Không';
        return 'Chưa cập nhật';
      };

      return (
        <div className="w-full space-y-1.5 text-left text-xs">
          <p>
            Khai báo CSDL:{' '}
            <span className="font-medium">
              {getStatusLabel(row.commandCenter.isDbDeclared)}
            </span>
          </p>

          <p>
            Cam kết truyền tin:{' '}
            <span className="font-medium">
              {getStatusLabel(row.commandCenter.isTransmissionCommitted)}
            </span>
          </p>

          <p>
            Lắp đặt thiết bị:{' '}
            <span className="font-medium">
              {getStatusLabel(row.commandCenter.hasInstalledTransmission)}
            </span>
          </p>
        </div>
      );
    },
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
