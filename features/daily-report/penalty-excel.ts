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
import {
  appendixName,
  appendixNote,
  facetLabels,
  facetName,
  facets,
} from './facets';
import { penaltyDescription } from './penalty-breakdowns';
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

function summarizeList(rows: Penalty[]) {
  let shortcomingCount = 0;
  let violationCount = 0;
  let fine = 0;
  for (const row of rows) {
    shortcomingCount += row.shortcomingCount;
    violationCount += row.violationCount;
    fine += Math.round(row.fineMillions * 1_000_000);
  }
  return {
    shortcomingCount,
    violationCount,
    fineMillions: fine / 1_000_000,
  };
}

export function buildPenaltyWorkbook(
  filters: PenaltyFilter,
  penalties: Penalty[],
  summary: PenaltySummary,
  layout: TableColumn[] = [],
) {
  const customColumns = editableColumns(layout);
  const workbook = new Workbook();
  const list = workbook.addWorksheet('Xử phạt');
  list.columns = [
    { header: 'STT', width: 8 },
    { header: 'Mã PC07', width: 20 },
    { header: 'Cơ sở', width: 38 },
    { header: 'Địa chỉ', width: 40 },
    { header: 'Phường', width: 22 },
    { header: 'Tổ chức/Cá nhân', width: 20 },
    { header: 'Phụ lục', width: 36, style: { alignment: { wrapText: true } } },
    { header: 'Lĩnh vực', width: 26 },
    { header: 'Ngành nghề', width: 26 },
    { header: 'Trạng thái cơ sở', width: 26 },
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
    { header: 'Số tồn tại thiếu sót', width: 20 },
    { header: 'Số hành vi VPHC', width: 18 },
    { header: 'Tiền phạt (đồng)', width: 22, style: { numFmt: '#,##0' } },
    {
      header: 'Mô tả lỗi',
      width: 42,
      style: { alignment: { wrapText: true, vertical: 'top' } },
    },
    ...customColumns.map((column) => ({ header: column.label, width: 24 })),
  ];

  penalties.forEach((row, index) => {
    const { facility } = row;
    list.addRow([
      index + 1,
      reportText(facility.pc07RecordCode),
      reportText(facility.name),
      reportText(facility.address),
      reportText(facility.ward),
      facility.ownerType ? ownerTypeMap[facility.ownerType] : 'Không',
      facility.appendices.map(appendixName).join(', '),
      reportText(facility.field),
      reportText(facility.industry),
      facility.status ? facilityStatusMap[facility.status] : 'Chưa phân loại',
      reportText(row.inspectionType?.name),
      reportText(row.officerName),
      dateCell(row.inspectionReportedOn),
      dateCell(row.penaltyReportedOn),
      row.shortcomingCount,
      row.violationCount,
      Math.round(row.fineMillions * 1_000_000),
      penaltyDescription(row.violationDescription),
      ...customColumns.map((column) => {
        const value = row.customValues?.[column.id];
        if (column.type === 'NUMBER' && typeof value === 'number') return value;
        return customValueText(column, value);
      }),
    ]);
  });
  const listTotals = summarizeList(penalties);
  const totalRow = list.addRow([
    'Tổng cộng',
    ...Array.from({ length: 13 }, () => ''),
    listTotals.shortcomingCount,
    listTotals.violationCount,
    Math.round(listTotals.fineMillions * 1_000_000),
  ]);
  totalRow.font = { bold: true };

  const totals = workbook.addWorksheet('Tổng hợp');
  totals.columns = [
    { width: 37 },
    ...Array.from({ length: 5 }, () => ({ width: 22 })),
  ];
  totals.addRow(['Chỉ tiêu', 'Giá trị']).font = { bold: true };
  totals.addRow(['Từ ngày', dateCell(filters.from)]).getCell(2).numFmt =
    'dd/mm/yyyy';
  totals.addRow(['Đến ngày', dateCell(filters.to)]).getCell(2).numFmt =
    'dd/mm/yyyy';
  for (const facet of facets) {
    const id = filters[facet];
    if (!id) continue;
    const item = summary.facets[facet].find((row) => row.id === id);
    totals.addRow([
      facetLabels[facet],
      facetName(facet, item ?? { id, name: id }),
    ]);
  }
  if (filters.keyword) {
    totals.addRow(['Từ khóa trong danh sách', reportText(filters.keyword)]);
    const note = totals.addRow([
      'Tổng hợp theo ngày, cán bộ và các mục phân loại đã chọn.',
    ]);
    totals.mergeCells(note.number, 1, note.number, 6);
  }
  totals.addRow(['Số lượt xử phạt', summary.penalties]);
  totals.addRow(['Số cơ sở', summary.facilities]);
  totals.addRow(['Số tồn tại thiếu sót', summary.shortcomingCount]);
  totals.addRow(['Số hành vi VPHC', summary.violationCount]);
  totals
    .addRow(['Tiền phạt (đồng)', Math.round(summary.fineMillions * 1_000_000)])
    .getCell(2).numFmt = '#,##0';
  for (const facet of facets) {
    totals.addRow([]);
    if (facet === 'appendix') {
      const note = totals.addRow([appendixNote]);
      totals.mergeCells(note.number, 1, note.number, 6);
    }
    totals.addRow([
      facetLabels[facet],
      'Cơ sở',
      'Lượt',
      'Tồn tại',
      'Hành vi',
      'Tiền phạt (đồng)',
    ]).font = { bold: true };
    for (const figures of summary.facets[facet]) {
      const row = totals.addRow([
        reportText(facetName(facet, figures)),
        figures.facilities,
        figures.penalties,
        figures.shortcomingCount,
        figures.violationCount,
        Math.round(figures.fineMillions * 1_000_000),
      ]);
      row.getCell(6).numFmt = '#,##0';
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
) {
  await downloadExcelWorkbook(
    buildPenaltyWorkbook(filters, penalties, summary, layout),
    `Xu_phat_${filters.from}_${filters.to}.xlsx`,
  );
}
