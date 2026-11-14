import { Eye, Pencil } from 'lucide-react';
import { ColumnDef } from '../../../../../components/ui/data-table';
import {
  approvalStatusMap,
  facilityClassificationMap,
  FacilityRecordStatus,
  facilityRecordStatusMap,
  FacilityStatus,
  facilityStatusMap,
} from '../../../../../lib/constant/enum.constant';
import { FacilityInRowType } from '../../../../../lib/features/facility/types/facility.type';

export const getMyFacilityColumns = ({
  onEdit,
}: {
  onEdit: (facilityId: string) => void;
}): ColumnDef<FacilityInRowType>[] => [
  {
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
  },
  {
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
        {facilityRecordStatusMap[
          row.facilityRecordStatus as FacilityRecordStatus
        ] ?? 'Không xác định'}
      </span>
    ),
  },
  {
    header: 'Trạng thái cơ sở',
    align: 'center',
    width: '150px',
    cell: (row) => (
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
          row.facilityStatus === FacilityStatus.ACTIVE
            ? 'bg-cyan-500/10 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400'
            : row.facilityStatus === FacilityStatus.INACTIVE
              ? 'bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400'
              : row.facilityStatus === FacilityStatus.TEMPORARILY_SUSPENDED
                ? 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                : 'bg-slate-500/10 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400'
        }`}
      >
        {facilityStatusMap[row.facilityStatus]}
      </span>
    ),
  },
  {
    header: 'Mã PC07 / Mã Trung tâm chỉ huy',
    align: 'center',
    width: '250px',
    cell: (row) => (
      <div className="w-full space-y-1 text-left whitespace-nowrap">
        <p className="font-medium">{row.pc07RecordCode || '—'}</p>
        <p className="text-muted-foreground">{row.commandCenterCode || '—'}</p>
      </div>
    ),
  },
  {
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
    header: 'Năm thành lập',
    align: 'center',
    width: '120px',
    cell: (row) => (
      <span className="whitespace-nowrap">{row.establishedYear ?? '—'}</span>
    ),
  },
  {
    header: 'Tình trạng PCCC',
    width: '280px',
    align: 'center',
    cell: (row) => (
      <div className="flex w-full justify-center">
        <span className="bg-primary/10 text-primary inline-flex max-w-[260px] justify-center rounded-full px-3 py-1.5 text-center text-xs leading-relaxed font-medium whitespace-normal">
          {approvalStatusMap[row.fireSafetyApprovalStatus] ??
            row.fireSafetyApprovalStatus ??
            '—'}
        </span>
      </div>
    ),
  },
  {
    header: 'Phân loại cơ sở',
    width: '190px',
    align: 'center',
    cell: (row) => (
      <div className="w-full min-w-[170px]">
        {row.facilityClassifications?.length ? (
          <div className="flex flex-wrap justify-center gap-1">
            {row.facilityClassifications.map((item) => (
              <span
                key={item}
                className="bg-muted text-foreground inline-flex rounded-md px-2 py-1 text-xs font-medium"
              >
                {facilityClassificationMap[item] ?? item}
              </span>
            ))}
          </div>
        ) : (
          '—'
        )}
      </div>
    ),
  },
  {
    header: 'Bảo hiểm cháy, nổ',
    align: 'center',
    width: '160px',
    cell: (row) => (
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
          row.subjectToInsurance
            ? 'bg-success/10 text-success'
            : 'bg-muted text-muted-foreground'
        }`}
      >
        {row.subjectToInsurance ? 'Có' : 'Không'}
      </span>
    ),
  },
  {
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
    header: 'Cán bộ quản lý',
    width: '160px',
    align: 'left',
    cell: (row) => (
      <span className="block w-full text-left whitespace-nowrap">
        {row.managementOfficer || '—'}
      </span>
    ),
  },
  {
    header: 'Thao tác',
    align: 'center',
    width: '110px',
    cell: (row) => (
      <div className="flex w-full items-center justify-center gap-1">
        <button
          type="button"
          title="Chỉnh sửa"
          onClick={() => onEdit(row.id)}
          className="text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg p-2 transition"
        >
          <Pencil size={17} />
        </button>
      </div>
    ),
  },
];
export const getAllFacilityColumns = ({
  onView,
}: {
  onView: (facilityId: string) => void;
}): ColumnDef<FacilityInRowType>[] => [
  {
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
  },
  {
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
        {row.facilityRecordStatus === 'ACTIVE'
          ? 'Hoạt động'
          : row.facilityRecordStatus === 'NEW'
            ? 'Cơ sở mới'
            : 'Đã kết thúc'}
      </span>
    ),
  },
  {
    header: 'Trạng thái cơ sở',
    align: 'center',
    width: '150px',
    cell: (row) => (
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
          row.facilityStatus === FacilityStatus.ACTIVE
            ? 'bg-cyan-500/10 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400'
            : row.facilityStatus === FacilityStatus.INACTIVE
              ? 'bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400'
              : row.facilityStatus === FacilityStatus.TEMPORARILY_SUSPENDED
                ? 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                : 'bg-slate-500/10 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400'
        }`}
      >
        {facilityStatusMap[row.facilityStatus]}
      </span>
    ),
  },
  {
    header: 'Mã PC07 / Mã Trung tâm chỉ huy',
    align: 'center',
    width: '250px',
    cell: (row) => (
      <div className="w-full space-y-1 text-left whitespace-nowrap">
        <p className="font-medium">{row.pc07RecordCode || '—'}</p>
        <p className="text-muted-foreground">{row.commandCenterCode || '—'}</p>
      </div>
    ),
  },
  {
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
    header: 'Năm thành lập',
    align: 'center',
    width: '120px',
    cell: (row) => (
      <span className="whitespace-nowrap">{row.establishedYear ?? '—'}</span>
    ),
  },
  {
    header: 'Tình trạng PCCC',
    width: '280px',
    align: 'center',
    cell: (row) => (
      <div className="flex w-full justify-center">
        <span className="bg-primary/10 text-primary inline-flex max-w-[260px] justify-center rounded-full px-3 py-1.5 text-center text-xs leading-relaxed font-medium whitespace-normal">
          {approvalStatusMap[row.fireSafetyApprovalStatus] ??
            row.fireSafetyApprovalStatus ??
            '—'}
        </span>
      </div>
    ),
  },
  {
    header: 'Phân loại cơ sở',
    width: '190px',
    align: 'center',
    cell: (row) => (
      <div className="w-full min-w-[170px]">
        {row.facilityClassifications?.length ? (
          <div className="flex flex-wrap justify-center gap-1">
            {row.facilityClassifications.map((item) => (
              <span
                key={item}
                className="bg-muted text-foreground inline-flex rounded-md px-2 py-1 text-xs font-medium"
              >
                {facilityClassificationMap[item] ?? item}
              </span>
            ))}
          </div>
        ) : (
          '—'
        )}
      </div>
    ),
  },
  {
    header: 'Bảo hiểm cháy, nổ',
    align: 'center',
    width: '160px',
    cell: (row) => (
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
          row.subjectToInsurance
            ? 'bg-success/10 text-success'
            : 'bg-muted text-muted-foreground'
        }`}
      >
        {row.subjectToInsurance ? 'Có' : 'Không'}
      </span>
    ),
  },
  {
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
    header: 'Cán bộ quản lý',
    width: '160px',
    align: 'left',
    cell: (row) => (
      <span className="block w-full text-left whitespace-nowrap">
        {row.managementOfficer || '—'}
      </span>
    ),
  },
  {
    header: 'Thao tác',
    align: 'center',
    width: '110px',
    cell: (row) => (
      <div className="flex w-full items-center justify-center gap-1">
        <button
          type="button"
          title="Xem chi tiết"
          onClick={() => onView(row.id)}
          className="text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg p-2 transition"
        >
          <Eye size={17} />
        </button>
      </div>
    ),
  },
];
