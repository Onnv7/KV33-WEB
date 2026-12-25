import { Workbook } from 'exceljs';
import { inspectionTypeLabels } from '@/features/inspection/labels';
import {
  facilityStatusMap,
  ownerTypeMap,
} from '@/shared/constants/enum.constant';
import {
  downloadExcelWorkbook,
  styleExportSheet,
} from '@/shared/excel/excel-export';
import { dateOnly } from './date-ranges';
import {
  officerCountKeys,
  officerCountLabels,
  summaryBreakdowns,
  totalKeys,
  totalLabels,
} from './summary-labels';
import {
  coordinatingAgencyLabels,
  type Report,
  type ReportFilter,
  type ReportSummary,
} from './types/report.types';

function dateCell(value: string | null | undefined) {
  if (!value) return null;
  return value.length === 10
    ? dateOnly(value)
    : new Date(Date.parse(value) + 7 * 3_600_000);
}

function answer(value: boolean | null) {
  return value === null ? null : value ? 'Có' : 'Không';
}

export function buildReportWorkbook(
  filters: ReportFilter,
  reports: Report[],
  summary: ReportSummary,
) {
  const workbook = new Workbook();
  const list = workbook.addWorksheet('Đã báo cáo');
  const hasLastUpdate = reports.some(({ lastUpdate }) => lastUpdate);
  list.columns = [
    { header: 'Cơ sở', width: 38 },
    { header: 'Địa chỉ', width: 40 },
    { header: 'Phường', width: 22 },
    { header: 'Mã hồ sơ PC07', width: 20 },
    { header: 'Loại chủ sở hữu', width: 20 },
    { header: 'Nhóm', width: 12 },
    { header: 'Cán bộ', width: 26 },
    { header: 'Loại kiểm tra', width: 18 },
    { header: 'Ngày theo lịch', width: 17, style: { numFmt: 'dd/mm/yyyy' } },
    { header: 'Ngày kiểm tra', width: 17, style: { numFmt: 'dd/mm/yyyy' } },
    {
      header: 'Ngày báo cáo',
      width: 20,
      style: { numFmt: 'dd/mm/yyyy hh:mm' },
    },
    { header: 'Đã dời lịch', width: 15 },
    { header: 'Báo bù', width: 12 },
    { header: 'Trạng thái cơ sở', width: 26 },
    { header: 'Thuộc diện mua bảo hiểm', width: 24 },
    { header: 'Đã mua bảo hiểm', width: 20 },
    { header: 'Cơ quan phối hợp', width: 38 },
    { header: 'Số hướng dẫn', width: 16 },
    { header: 'Ghi chú', width: 44 },
    { header: 'Có xử phạt', width: 15 },
    ...(hasLastUpdate
      ? [
          { header: 'Người cập nhật', width: 25 },
          {
            header: 'Cập nhật lần cuối',
            width: 22,
            style: { numFmt: 'dd/mm/yyyy hh:mm' },
          },
        ]
      : []),
  ];
  for (const row of reports) {
    const { facility } = row;
    const line = list.addRow([
      facility.name,
      facility.address,
      facility.ward,
      facility.pc07RecordCode,
      facility.ownerType && ownerTypeMap[facility.ownerType],
      facility.group,
      row.officerName,
      inspectionTypeLabels[row.type],
      dateCell(row.scheduledOn),
      dateCell(row.inspectedOn),
      dateCell(row.reportedOn),
      answer(row.postponed),
      answer(row.late),
      facilityStatusMap[row.facilityStatus],
      answer(row.insuranceRequired),
      answer(row.hasInsurance),
      row.coordinatingAgency &&
        coordinatingAgencyLabels[row.coordinatingAgency],
      row.guidelineCount,
      row.note,
      answer(row.hasPenalty),
      ...(row.lastUpdate
        ? [row.lastUpdate.by, dateCell(row.lastUpdate.at)]
        : []),
    ]);
    if (row.reportedOn.length === 10) line.getCell(11).numFmt = 'dd/mm/yyyy';
  }

  const totals = workbook.addWorksheet('Tổng hợp');
  totals.columns = [
    { width: 37 },
    { width: 22 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
  ];
  totals.addRow(['Chỉ tiêu', 'Giá trị']);
  totals.addRow(['Từ ngày', dateCell(filters.from)]).getCell(2).numFmt =
    'dd/mm/yyyy';
  totals.addRow(['Đến ngày', dateCell(filters.to)]).getCell(2).numFmt =
    'dd/mm/yyyy';
  if (filters.keyword || filters.onlyLate) {
    totals.addRow(['Phạm vi tổng hợp', 'Theo khoảng ngày và cán bộ']);
    totals.addRow(['Từ khóa trong danh sách', filters.keyword ?? null]);
    totals.addRow(['Danh sách chỉ báo bù', answer(Boolean(filters.onlyLate))]);
  }
  for (const key of totalKeys) totals.addRow([totalLabels[key], summary[key]]);
  for (const { title, rows } of summaryBreakdowns(summary)) {
    totals.addRow([]);
    totals.addRow([title, 'Số lượt']).font = { bold: true };
    for (const { label, value } of rows) totals.addRow([label, value]);
  }
  totals.addRow([]);
  totals.addRow([
    'Cán bộ',
    ...officerCountKeys.map((key) => officerCountLabels[key]),
  ]).font = { bold: true };
  for (const officer of summary.officers) {
    totals.addRow([
      officer.officerName,
      ...officerCountKeys.map((key) => officer[key]),
    ]);
  }

  styleExportSheet(list);
  styleExportSheet(totals);
  totals.autoFilter = undefined;
  return workbook;
}

export async function downloadReportWorkbook(
  filters: ReportFilter,
  reports: Report[],
  summary: ReportSummary,
) {
  await downloadExcelWorkbook(
    buildReportWorkbook(filters, reports, summary),
    `Bao_cao_ngay_${filters.from}_${filters.to}.xlsx`,
  );
}
