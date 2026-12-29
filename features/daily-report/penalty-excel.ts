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
import { reportText } from './report-values';
import type {
  Penalty,
  PenaltyFilter,
  PenaltySummary,
} from './types/penalty.types';

function dateCell(value: string | null | undefined) {
  if (!value) return null;
  return value.length === 10
    ? dateOnly(value)
    : new Date(Date.parse(value) + 7 * 3_600_000);
}

export function buildPenaltyWorkbook(
  filters: PenaltyFilter,
  penalties: Penalty[],
  summary: PenaltySummary,
  layout: TableColumn[] = [],
  facilityLayout: TableColumn[] = [],
) {
  const customColumns = visibleCustomColumns(layout);
  const statusColumn = facilityRoleColumn(facilityLayout, 'facilityStatus');
  const roleColumns = [
    ...(statusColumn ? [statusColumn] : []),
    ...layout
      .filter((column) => !column.hidden && column.linkedRole)
      .flatMap((column) => {
        const source = facilityRoleColumn(facilityLayout, column.linkedRole!);
        return source ? [{ ...source, label: column.label }] : [];
      }),
  ];
  const workbook = new Workbook();
  const list = workbook.addWorksheet('Xử phạt');
  list.columns = [
    { header: 'STT', width: 8 },
    { header: 'Mã PC07', width: 20 },
    { header: 'Cơ sở', width: 38 },
    { header: 'Địa chỉ', width: 40 },
    { header: 'Phường', width: 22 },
    { header: 'Lĩnh vực', width: 26 },
    { header: 'Ngành nghề', width: 26 },
    { header: 'Loại kiểm tra', width: 26 },
    { header: 'Cán bộ', width: 26 },
    {
      header: 'Ngày báo cáo kiểm tra',
      width: 24,
      style: { numFmt: 'dd/mm/yyyy hh:mm' },
    },
    {
      header: 'Ngày báo cáo xử phạt',
      width: 24,
      style: { numFmt: 'dd/mm/yyyy hh:mm' },
    },
    ...roleColumns.map((column) => ({ header: column.label, width: 30 })),
    ...customColumns.map((column) => ({
      header: column.label,
      width: 24,
      style: column.type === 'MONEY' ? { numFmt: '#,##0' } : {},
    })),
  ];

  penalties.forEach((row, index) => {
    const { facility } = row;
    list.addRow([
      index + 1,
      reportText(facility.pc07RecordCode),
      reportText(facility.name),
      reportText(facility.address),
      reportText(facility.ward),
      reportText(facility.field),
      reportText(facility.industry),
      reportText(row.inspectionType?.name),
      reportText(row.officerName),
      dateCell(row.inspectionReportedOn),
      dateCell(row.penaltyReportedOn),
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
  });
  const totalRow = list.addRow([
    'Tổng cộng',
    ...Array.from({ length: 11 + roleColumns.length }, () => ''),
    ...customColumns.map((column) =>
      summary.sumColumns.some(({ id }) => id === column.id)
        ? penalties.reduce((sum, row) => {
            const value = row.customValues?.[column.id];
            return sum + (typeof value === 'number' ? value : 0);
          }, 0)
        : '',
    ),
  ]);
  totalRow.font = { bold: true };
  customColumns.forEach((column, index) => {
    if (column.type === 'MONEY')
      totalRow.getCell(index + 12 + roleColumns.length).numFmt = '#,##0';
  });

  const totals = workbook.addWorksheet('Tổng hợp');
  totals.columns = [
    { width: 37 },
    ...Array.from(
      { length: Math.max(1, summary.sumColumns.length + 2) },
      () => ({ width: 22 }),
    ),
  ];
  totals.addRow(['Chỉ tiêu', 'Giá trị']).font = { bold: true };
  totals.addRow(['Từ ngày', dateCell(filters.from)]).getCell(2).numFmt =
    'dd/mm/yyyy';
  totals.addRow(['Đến ngày', dateCell(filters.to)]).getCell(2).numFmt =
    'dd/mm/yyyy';
  for (const { key: facet, label } of facetDimensions(summary)) {
    const id = filters[facet];
    if (!id) continue;
    const item = facetRows(summary, facet).find((row) => row.id === id);
    totals.addRow([label, facetName(facet, item ?? { id, name: id })]);
  }
  if (filters.keyword) {
    totals.addRow(['Từ khóa trong danh sách', reportText(filters.keyword)]);
    const note = totals.addRow([
      'Tổng hợp theo ngày, cán bộ và các mục phân loại đã chọn.',
    ]);
    totals.mergeCells(
      note.number,
      1,
      note.number,
      Math.max(2, summary.sumColumns.length + 3),
    );
  }
  totals.addRow(['Số lượt xử phạt', summary.penalties]);
  totals.addRow(['Số cơ sở', summary.facilities]);
  for (const column of summary.sumColumns) {
    const row = totals.addRow([column.label, summary.sums[column.id] ?? 0]);
    if (column.type === 'MONEY') row.getCell(2).numFmt = '#,##0';
  }
  for (const { key: facet, label, note } of facetDimensions(summary)) {
    totals.addRow([]);
    if (note) {
      const noteRow = totals.addRow([note]);
      totals.mergeCells(
        noteRow.number,
        1,
        noteRow.number,
        Math.max(2, summary.sumColumns.length + 3),
      );
    }
    totals.addRow([
      label,
      'Cơ sở',
      'Lượt',
      ...summary.sumColumns.map(({ label }) => label),
    ]).font = { bold: true };
    for (const figures of facetRows(summary, facet)) {
      const row = totals.addRow([
        reportText(facetName(facet, figures)),
        figures.facilities,
        figures.penalties,
        ...summary.sumColumns.map(({ id }) => figures.sums[id] ?? 0),
      ]);
      summary.sumColumns.forEach((column, index) => {
        if (column.type === 'MONEY') row.getCell(index + 4).numFmt = '#,##0';
      });
    }
  }

  styleExportSheet(list);
  styleExportSheet(totals);
  totals.autoFilter = undefined;
  return workbook;
}

export async function downloadPenaltyWorkbook(
  filters: PenaltyFilter,
  penalties: Penalty[],
  summary: PenaltySummary,
  layout: TableColumn[] = [],
  facilityLayout: TableColumn[] = [],
) {
  await downloadExcelWorkbook(
    buildPenaltyWorkbook(filters, penalties, summary, layout, facilityLayout),
    `Xu_phat_${filters.from}_${filters.to}.xlsx`,
  );
}
