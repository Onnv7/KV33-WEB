import { inspectionTypeLabels } from '@/features/inspection/labels';
import {
  facilityStatusMap,
  ownerTypeMap,
} from '@/shared/constants/enum.constant';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { Modal } from '@/shared/ui/modal';
import { reportDate, vietnamTime } from '../date-ranges';
import { coordinatingAgencyLabels, type Report } from '../types/report.types';
import { missing } from './report-controls';

export function yesNo(value: boolean | null) {
  return value === null ? missing : value ? 'Có' : 'Không';
}

export function ReportDetail({
  row,
  onClose,
}: {
  row: Report;
  onClose: () => void;
}) {
  const { facility } = row;
  const fields = [
    ['Địa chỉ', facility.address],
    ['Phường', facility.ward],
    ['Mã hồ sơ PC07', facility.pc07RecordCode],
    ['Loại chủ sở hữu', facility.ownerType && ownerTypeMap[facility.ownerType]],
    [
      'Nhóm',
      facility.group === null
        ? null
        : facility.group === 1
          ? 'Nhóm I'
          : 'Nhóm II',
    ],
    ['Cán bộ', row.officerName],
    ['Loại kiểm tra', inspectionTypeLabels[row.type]],
    ['Ngày theo lịch', reportDate(row.scheduledOn)],
    ['Ngày kiểm tra', reportDate(row.inspectedOn)],
    [
      'Ngày báo cáo',
      row.reportedOn.length > 10
        ? `${reportDate(row.reportedOn)} ${vietnamTime(new Date(row.reportedOn))}`
        : reportDate(row.reportedOn),
    ],
    ['Đã dời lịch', yesNo(row.postponed)],
    ['Báo bù', yesNo(row.late)],
    ['Trạng thái cơ sở', facilityStatusMap[row.facilityStatus]],
    ['Thuộc diện mua bảo hiểm', yesNo(row.insuranceRequired)],
    ['Đã mua bảo hiểm', yesNo(row.hasInsurance)],
    [
      'Cơ quan phối hợp',
      row.coordinatingAgency &&
        coordinatingAgencyLabels[row.coordinatingAgency],
    ],
    ['Số hướng dẫn', row.guidelineCount],
    ['Có xử phạt', yesNo(row.hasPenalty)],
    ['Ghi chú', row.note],
  ];
  return (
    <Modal
      open
      title="Chi tiết báo cáo"
      maxWidth="max-w-2xl"
      fitContent
      onClose={onClose}
    >
      <h3 className="font-semibold">{facility.name}</h3>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <div
            key={label}
            className={label === 'Ghi chú' ? 'sm:col-span-2' : undefined}
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium break-words whitespace-pre-wrap">
              {value === '' ? missing : (value ?? missing)}
            </dd>
          </div>
        ))}
        {row.lastUpdate && (
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Cập nhật lần cuối</dt>
            <dd>
              <LastUpdateInfo value={row.lastUpdate} inline />
            </dd>
          </div>
        )}
      </dl>
    </Modal>
  );
}
