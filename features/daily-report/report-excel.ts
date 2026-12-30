import { facilityRoleColumn } from '@/features/facility/facility-column-rules';
import { Workbook } from 'exceljs';
import {
  customValueText,
  visibleCustomColumns,
} from '@/features/table-column/custom-values';
import { sourceCellText } from '@/features/table-column/source-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import {
  downloadExcelWorkbook,
  styleExportSheet,
} from '@/shared/excel/excel-export';
import { dateOnly } from './date-ranges';
import { facetDimensions, facetRows, facetName } from './facets';
import { hasStatusColumn, reportText, yesNo } from './report-values';
import {
  insuranceLabels,
  officerCountKeys,
  officerCountLabels,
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
  facilityLayout: TableColumn[] = [],
) {
  const customColumns = visibleCustomColumns(layout);
  const showStatus = hasStatusColumn(layout);
  const roleColumns = (['ownerType', 'appendix2', 'appendix'] as const).flatMap(
    (role) => {
      const column = facilityRoleColumn(facilityLayout, role);
      return column ? [column] : [];
    },
  );
  const workbook = new Workbook();
  const list = workbook.addWorksheet('Đã báo cáo');
  const hasLastUpdate = reports.some(({ lastUpdate }) => lastUpdate);
  list.columns = [
    { header: 'Cơ sở', width: 38 },
    { header: 'Địa chỉ', width: 40 },
    { header: 'Phường', width: 22 },
    { header: 'Mã hồ sơ PC07', width: 20 },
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
    ...(showStatus ? [{ header: 'Trạng thái cơ sở', width: 26 }] : []),
    { header: 'Thuộc diện mua bảo hiểm', width: 24 },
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
    ...roleColumns.map((column) => ({ header: column.label, width: 30 })),
    ...customColumns.map((column) => ({
      header: column.label,
      width: 24,
      style: column.type === 'MONEY' ? { numFmt: '#,##0' } : {},
    })),
  ];
  for (const row of reports) {
    const { facility } = row;
    const line = list.addRow([
      reportText(facility.name),
      reportText(facility.address),
      reportText(facility.ward),
      reportText(facility.pc07RecordCode),
      reportText(row.officerName),
      row.type.name,
      dateCell(row.scheduledOn),
      dateCell(row.reportedOn),
      yesNo(row.postponed),
      yesNo(row.late),
      ...(showStatus ? [row.facilityStatus?.label ?? '—'] : []),
      yesNo(row.insuranceRequired),
      reportText(row.note),
      yesNo(row.hasPenalty),
      ...(hasLastUpdate
        ? row.lastUpdate
          ? [reportText(row.lastUpdate.by), dateCell(row.lastUpdate.at)]
          : ['', '']
        : []),
      ...roleColumns.map((column) =>
        customValueText(column, row.facilityValues?.[column.id]),
      ),
      ...customColumns.map((column) => {
        if (column.sourceKey)
          return sourceCellText(column, facilityLayout, row.facilityValues);
        const value = row.customValues?.[column.id];
        if (typeof value === 'number') return value;
        return customValueText(column, value);
      }),
    ]);
    if (row.reportedOn.length === 10) line.getCell(8).numFmt = 'dd/mm/yyyy';
  }

  if (
    Object.entries(filters.headerFilters ?? {}).some(
      ([key, values]) =>
        ['penalty', 'postponed', 'facilityStatus'].includes(key) &&
        values.length,
    )
  ) {
    styleExportSheet(list);
    return workbook;
  }

  const totals = workbook.addWorksheet('Tổng hợp');
  totals.columns = [
    { width: 37 },
    ...Array.from(
      { length: officerCountKeys.length + summary.sumColumns.length },
      () => ({ width: 22 }),
    ),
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
  if (summary.insurance) {
    for (const [key, label] of Object.entries(insuranceLabels)) {
      totals.addRow([
        label,
        summary.insurance[key as keyof typeof summary.insurance],
      ]);
    }
  }
  for (const column of summary.sumColumns) {
    const row = totals.addRow([column.label, summary.sums[column.id] ?? 0]);
    if (column.type === 'MONEY') row.getCell(2).numFmt = '#,##0';
  }

  totals.addRow([]);
  totals.addRow([
    'Cán bộ',
    ...officerCountKeys.map((key) => officerCountLabels[key]),
    ...summary.sumColumns.map(({ label }) => label),
  ]).font = { bold: true };
  for (const officer of summary.officers) {
    const row = totals.addRow([
      officer.officerName,
      ...officerCountKeys.map((key) => officer[key]),
      ...summary.sumColumns.map(({ id }) => officer.sums[id] ?? 0),
    ]);
    summary.sumColumns.forEach((column, index) => {
      if (column.type === 'MONEY')
        row.getCell(index + officerCountKeys.length + 2).numFmt = '#,##0';
    });
  }
  const addSumRows = (
    label: string,
    rows: { name: string; visits: number; sums: Record<string, number> }[],
  ) => {
    totals.addRow([]);
    totals.addRow([
      label,
      totalLabels.visits,
      ...summary.sumColumns.map(({ label }) => label),
    ]).font = { bold: true };
    for (const figures of rows) {
      const row = totals.addRow([
        figures.name,
        figures.visits,
        ...summary.sumColumns.map(({ id }) => figures.sums[id] ?? 0),
      ]);
      summary.sumColumns.forEach((column, index) => {
        if (column.type === 'MONEY') row.getCell(index + 3).numFmt = '#,##0';
      });
    }
  };
  addSumRows(
    'Theo ngày báo cáo',
    summary.byDay.map((row) => ({ ...row, name: row.day })),
  );
  for (const { key, label } of facetDimensions(summary)) {
    addSumRows(
      label,
      facetRows(summary, key).map((row) => ({
        ...row,
        name: facetName(key, row),
      })),
    );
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
  facilityLayout: TableColumn[] = [],
) {
  await downloadExcelWorkbook(
    buildReportWorkbook(filters, reports, summary, layout, facilityLayout),
    `Bao_cao_ngay_${filters.from}_${filters.to}.xlsx`,
  );
}
