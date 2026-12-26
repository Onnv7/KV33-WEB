import { Workbook } from 'exceljs';
import {
  customValueText,
  editableColumns,
} from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import {
  facilityStatusMap,
  ownerTypeMap,
} from '@/shared/constants/enum.constant';
import {
  downloadExcelWorkbook,
  styleExportSheet,
} from '@/shared/excel/excel-export';
import { dateOnly } from './date-ranges';
import { agencyNames, reportText, yesNo } from './report-values';
import {
  officerCountKeys,
  officerCountLabels,
  summaryBreakdowns,
  totalKeys,
  totalLabels,
} from './summary-labels';
import {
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

export function buildReportWorkbook(
  filters: ReportFilter,
  reports: Report[],
  summary: ReportSummary,
  layout: TableColumn[] = [],
) {
  const customColumns = editableColumns(layout);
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
    {
      header: 'Ngày đăng ký kiểm tra',
      width: 24,
      style: { numFmt: 'dd/mm/yyyy' },
    },
    {
      header: 'Ngày báo cáo',
      width: 20,
      style: { numFmt: 'dd/mm/yyyy hh:mm' },
    },
    { header: 'Đã dời lịch', width: 15 },
    { header: 'Báo cáo trễ hạn', width: 12 },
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
    ...customColumns.map((column) => ({ header: column.label, width: 24 })),
  ];
  for (const row of reports) {
    const { facility } = row;
    const line = list.addRow([
      reportText(facility.name),
      reportText(facility.address),
      reportText(facility.ward),
      reportText(facility.pc07RecordCode),
      facility.ownerType ? ownerTypeMap[facility.ownerType] : 'Không',
      facility.group ?? 'Không',
      reportText(row.officerName),
      row.type.name,
      dateCell(row.scheduledOn),
      dateCell(row.reportedOn),
      yesNo(row.postponed),
      yesNo(row.late),
      facilityStatusMap[row.facilityStatus],
      yesNo(row.insuranceRequired),
      yesNo(row.hasInsurance),
      agencyNames(row.coordinatingAgencies),
      row.guidelineCount ?? 0,
      reportText(row.note),
      yesNo(row.hasPenalty),
      ...(hasLastUpdate
        ? row.lastUpdate
          ? [reportText(row.lastUpdate.by), dateCell(row.lastUpdate.at)]
          : ['', '']
        : []),
      ...customColumns.map((column) => {
        const value = row.customValues?.[column.id];
        if (column.type === 'NUMBER' && typeof value === 'number') return value;
        return customValueText(column, value);
      }),
    ]);
    if (row.reportedOn.length === 10) line.getCell(10).numFmt = 'dd/mm/yyyy';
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
    totals.addRow(['Từ khóa trong danh sách', reportText(filters.keyword)]);
    totals.addRow([
      'Danh sách chỉ báo cáo trễ hạn',
      yesNo(Boolean(filters.onlyLate)),
    ]);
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
  layout: TableColumn[] = [],
) {
  await downloadExcelWorkbook(
    buildReportWorkbook(filters, reports, summary, layout),
    `Bao_cao_ngay_${filters.from}_${filters.to}.xlsx`,
  );
}
