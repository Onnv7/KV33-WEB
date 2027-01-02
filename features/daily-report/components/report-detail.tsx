import { FacilityRoleValues } from '@/features/facility/components/facility-role-values';
import { visibleCustomColumns } from '@/features/table-column/custom-values';
import { SourceValueView } from '@/features/table-column/components/source-value';
import { isNumeric } from '@/features/table-column/column-types';
import { CustomValueView } from '@/features/table-column/components/custom-value';
import { useColumnSections } from '@/features/table-column/hooks/use-column-sections';
import type {
  CustomValues,
  ManagedTable,
  TableColumn,
} from '@/features/table-column/types/table-column.types';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { inspectionTypeTone } from '@/features/inspection/inspection-type';
import { Fragment, type ReactNode } from 'react';
import {
  inspectionStatusTones,
  lateBadgeTone,
} from '@/features/inspection/labels';
import { FacilityStatusBadge } from '@/features/facility/components/facility-status-badge';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { Badge, type BadgeTone } from '@/shared/ui/badge';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { Modal } from '@/shared/ui/modal';
import { reportDate, vietnamTime } from '../date-ranges';
import { hasStatusColumn, reportText, yesNo } from '../report-values';
import { FacilityChangesDetail } from './facility-changes';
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
  numeric = false,
}: {
  label: string;
  children: ReactNode;
  numeric?: boolean;
}) {
  return (
    <div className="grid gap-1 px-3 py-2.5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={`min-w-0 font-medium wrap-anywhere whitespace-pre-wrap ${numeric ? 'text-right tabular-nums' : ''}`}
      >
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

function CustomRows({
  table,
  columns,
  values,
  facilityValues,
  snapshot,
  alignNumbers,
}: {
  table: ManagedTable;
  columns: TableColumn[];
  values?: CustomValues | null;
  facilityValues: CustomValues | null;
  snapshot?: CustomValues | null;
  alignNumbers?: boolean;
}) {
  const { sections, grouped } = useColumnSections(table, columns);
  const facilityLayout = useTableLayout('facility');
  return sections.map((section) => (
    <Fragment key={section.id}>
      {grouped && (
        <div className="bg-muted/50 px-3 py-1.5 text-xs font-semibold">
          {section.title}
        </div>
      )}
      {section.columns.map((column) => (
        <DetailRow
          key={column.id}
          label={column.label}
          numeric={alignNumbers && isNumeric(column.type)}
        >
          {column.sourceKey ? (
            <SourceValueView
              column={column}
              facilityColumns={facilityLayout.data ?? []}
              facilityValues={facilityValues}
              snapshot={snapshot}
            />
          ) : (
            <CustomValueView column={column} value={values?.[column.id]} />
          )}
        </DetailRow>
      ))}
    </Fragment>
  ));
}

function PenaltyCustomRows({
  penalty,
  facilityValues,
}: {
  penalty: NonNullable<Report['penalty']>;
  facilityValues: CustomValues | null;
}) {
  const layout = useTableLayout('penalty');
  const columns = layout.data ? visibleCustomColumns(layout.data) : [];
  return (
    <CustomRows
      table="penalty"
      columns={columns}
      values={penalty.customValues}
      facilityValues={facilityValues}
      snapshot={penalty.sourceSnapshot}
      alignNumbers
    />
  );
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
    ? visibleCustomColumns(reportLayout.data)
    : [];
  const { facility } = row;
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
        <FacilityChangesDetail changes={facility.changes} />
        <DetailSection title="Cơ sở">
          <DetailRow label="Tên cơ sở">{reportText(facility.name)}</DetailRow>
          <DetailRow label="Địa chỉ">{reportText(facility.address)}</DetailRow>
          <DetailRow label="Phường">{reportText(facility.ward)}</DetailRow>
          <DetailRow label="Mã hồ sơ PC07">
            {reportText(facility.pc07RecordCode)}
          </DetailRow>
          <FacilityRoleValues values={row.facilityValues} />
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
          {hasStatusColumn(reportLayout.data) && (
            <DetailRow label="Trạng thái cơ sở">
              <FacilityStatusBadge status={row.facilityStatus} />
            </DetailRow>
          )}
          <DetailRow label="Thuộc diện mua bảo hiểm">
            <BooleanBadge value={row.insuranceRequired} tone="sky" />
          </DetailRow>
          <DetailRow label="Có xử phạt">
            <BooleanBadge value={row.hasPenalty} tone="red" />
          </DetailRow>
          <DetailRow label="Ghi chú">{reportText(row.note)}</DetailRow>
          <CustomRows
            table="report"
            columns={reportCustomColumns}
            values={row.customValues}
            facilityValues={row.facilityValues}
            snapshot={row.sourceSnapshot}
          />
        </DetailSection>
        {row.penalty && (
          <DetailSection title="Xử phạt">
            <DetailRow label="Ngày báo cáo xử phạt">
              {reportDate(row.penalty.reportedOn)}
            </DetailRow>
            <PenaltyCustomRows
              penalty={row.penalty}
              facilityValues={row.facilityValues}
            />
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
