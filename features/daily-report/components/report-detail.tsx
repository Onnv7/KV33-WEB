import { editableColumns } from '@/features/table-column/custom-values';
import { CustomValueView } from '@/features/table-column/components/custom-value';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { inspectionTypeTone } from '@/features/inspection/inspection-type';
import type { ReactNode } from 'react';
import {
  inspectionStatusTones,
  lateBadgeTone,
} from '@/features/inspection/labels';
import { useAuth } from '@/features/auth/context/use-auth';
import {
  FacilityAppendix,
  Role,
  facilityAppendixTones,
  facilityStatusMap,
  facilityStatusTones,
  ownerTypeMap,
  ownerTypeTones,
} from '@/shared/constants/enum.constant';
import { Badge, type BadgeTone } from '@/shared/ui/badge';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { Modal } from '@/shared/ui/modal';
import { reportDate, vietnamTime } from '../date-ranges';
import { penaltyDescription } from '../penalty-breakdowns';
import { fineText } from '../penalty-values';
import { agencyNames, reportText, yesNo } from '../report-values';
import type { Report } from '../types/report.types';

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-border overflow-hidden rounded-lg border">
      <h3 className="bg-muted px-3 py-2 font-semibold">{title}</h3>
      <dl className="divide-border divide-y">{children}</dl>
    </section>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1 px-3 py-2.5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 font-medium wrap-anywhere whitespace-pre-wrap">
        {children}
      </dd>
    </div>
  );
}

function BooleanBadge({
  value,
  tone = 'emerald',
}: {
  value: boolean | null;
  tone?: BadgeTone;
}) {
  return <Badge tone={value ? tone : 'neutral'}>{yesNo(value)}</Badge>;
}

function PenaltyCustomRows({
  penalty,
}: {
  penalty: NonNullable<Report['penalty']>;
}) {
  const layout = useTableLayout('penalty');
  const columns = layout.data ? editableColumns(layout.data) : [];
  if (columns.length === 0) return null;
  return columns.map((column) => (
    <DetailRow key={column.id} label={column.label}>
      <CustomValueView
        column={column}
        value={penalty.customValues?.[column.id]}
      />
    </DetailRow>
  ));
}

export function ReportDetail({
  row,
  onClose,
}: {
  row: Report;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const reportLayout = useTableLayout('report');
  const reportCustomColumns = reportLayout.data
    ? editableColumns(reportLayout.data)
    : [];
  const { facility } = row;
  const group =
    facility.group === 1
      ? FacilityAppendix.APPENDIX_2_GROUP_1
      : FacilityAppendix.APPENDIX_2_GROUP_2;
  const reportedDate = reportDate(row.reportedOn);
  return (
    <Modal
      open
      title="Chi tiết báo cáo"
      maxWidth="max-w-3xl"
      fitContent
      onClose={onClose}
    >
      <div className="space-y-4 text-sm">
        <DetailSection title="Cơ sở">
          <DetailRow label="Tên cơ sở">{reportText(facility.name)}</DetailRow>
          <DetailRow label="Địa chỉ">{reportText(facility.address)}</DetailRow>
          <DetailRow label="Phường">{reportText(facility.ward)}</DetailRow>
          <DetailRow label="Mã hồ sơ PC07">
            {reportText(facility.pc07RecordCode)}
          </DetailRow>
          <DetailRow label="Loại chủ sở hữu">
            {facility.ownerType ? (
              <Badge tone={ownerTypeTones[facility.ownerType]}>
                {ownerTypeMap[facility.ownerType]}
              </Badge>
            ) : (
              'Không'
            )}
          </DetailRow>
          <DetailRow label="Nhóm">
            {facility.group ? (
              <Badge tone={facilityAppendixTones[group]}>
                {facility.group === 1 ? 'Nhóm I' : 'Nhóm II'}
              </Badge>
            ) : (
              'Không'
            )}
          </DetailRow>
        </DetailSection>
        <DetailSection title="Lịch kiểm tra">
          <DetailRow label="Cán bộ">{reportText(row.officerName)}</DetailRow>
          <DetailRow label="Loại kiểm tra">
            <Badge tone={inspectionTypeTone(row.type.id)}>
              {row.type.name}
            </Badge>
          </DetailRow>
          <DetailRow label="Ngày đăng ký kiểm tra">
            {reportDate(row.scheduledOn)}
          </DetailRow>
          <DetailRow label="Ngày báo cáo">
            {row.reportedOn.length > 10
              ? `${reportedDate} ${vietnamTime(new Date(row.reportedOn))}`
              : reportedDate}
          </DetailRow>
          <DetailRow label="Dời lịch">
            <BooleanBadge
              value={row.postponed}
              tone={inspectionStatusTones.RESCHEDULED}
            />
          </DetailRow>
          <DetailRow label="Báo cáo trễ hạn">
            <BooleanBadge value={row.late} tone={lateBadgeTone} />
          </DetailRow>
        </DetailSection>
        <DetailSection title="Kết quả">
          <DetailRow label="Trạng thái cơ sở">
            <Badge tone={facilityStatusTones[row.facilityStatus]}>
              {facilityStatusMap[row.facilityStatus]}
            </Badge>
          </DetailRow>
          <DetailRow label="Thuộc diện mua bảo hiểm">
            <BooleanBadge value={row.insuranceRequired} tone="sky" />
          </DetailRow>
          <DetailRow label="Đã mua bảo hiểm">
            <BooleanBadge value={row.hasInsurance} />
          </DetailRow>
          <DetailRow label="Cơ quan phối hợp">
            {agencyNames(row.coordinatingAgencies)}
          </DetailRow>
          <DetailRow label="Số hướng dẫn">
            {row.guidelineCount || 'Không'}
          </DetailRow>
          <DetailRow label="Có xử phạt">
            <BooleanBadge value={row.hasPenalty} tone="red" />
          </DetailRow>
          <DetailRow label="Ghi chú">{reportText(row.note)}</DetailRow>
          {reportCustomColumns.map((column) => (
            <DetailRow key={column.id} label={column.label}>
              <CustomValueView
                column={column}
                value={row.customValues?.[column.id]}
              />
            </DetailRow>
          ))}
        </DetailSection>
        {row.penalty && (
          <DetailSection title="Xử phạt">
            <DetailRow label="Số tồn tại, thiếu sót được kiến nghị khắc phục">
              {row.penalty.shortcomingCount}
            </DetailRow>
            <DetailRow label="Số hành vi vi phạm">
              {row.penalty.violationCount}
            </DetailRow>
            <DetailRow label="Số tiền phạt">
              {fineText(row.penalty.fineMillions)}
            </DetailRow>
            <DetailRow label="Ngày báo cáo xử phạt">
              {reportDate(row.penalty.reportedOn)}
            </DetailRow>
            <DetailRow label="Mô tả lỗi">
              <span className="wrap-anywhere whitespace-pre-wrap">
                {penaltyDescription(row.penalty.violationDescription)}
              </span>
            </DetailRow>
            <PenaltyCustomRows penalty={row.penalty} />
          </DetailSection>
        )}
        {user?.role === Role.ADMIN && row.lastUpdate && (
          <p className="text-muted-foreground text-xs">
            Cập nhật lần cuối · <LastUpdateInfo value={row.lastUpdate} inline />
          </p>
        )}
      </div>
    </Modal>
  );
}
