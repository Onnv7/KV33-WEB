import { Workbook } from 'exceljs';
import { customValueText } from '@/features/table-column/custom-values';
import { sourceCellText } from '@/features/table-column/source-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import {
  downloadExcelWorkbook,
  styleExportSheet,
} from '@/shared/excel/excel-export';
import type {
  Outreach,
  OutreachFilter,
  OutreachSummary,
} from './types/outreach.types';

export function buildOutreachWorkbook(
  filters: OutreachFilter,
  rows: Outreach[],
  summary: OutreachSummary,
  layout: TableColumn[] = [],
  facilityLayout: TableColumn[] = [],
) {
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('Tuyên truyền');
  const columns = layout.filter((column) => !column.hidden);
  sheet.columns = columns.map((column) => ({
    header: column.label,
    width: 25,
  }));
  for (const row of rows)
    sheet.addRow(
      columns.map((column) => {
        if (column.sourceKey)
          return sourceCellText(column, facilityLayout, row.facilityValues);
        if (!column.builtin) {
          const value = row.customValues?.[column.id];
          return typeof value === 'number'
            ? value
            : customValueText(column, value);
        }
        switch (column.id) {
          case 'officer':
            return row.officerName;
          case 'organisation':
            return row.organisationName;
          case 'ward':
            return row.ward;
          case 'date':
            return row.day;
          case 'updated':
            return row.lastUpdate
              ? `${row.lastUpdate.by} · ${row.lastUpdate.at}`
              : '';
          default:
            return '';
        }
      }),
    );
  const totals = workbook.addWorksheet('Tổng hợp');
  totals.columns = [
    { width: 35 },
    { width: 25 },
    { width: 25 },
    ...summary.sumColumns.map(() => ({ width: 25 })),
  ];
  totals.addRow(['Từ ngày', filters.from]);
  totals.addRow(['Đến ngày', filters.to]);
  if (filters.search)
    totals.addRow([
      'Tìm kiếm',
      filters.search,
      'Số liệu tổng hợp không lọc theo tên',
    ]);
  totals.addRow(['Số lượt', summary.totals.rows]);
  totals.addRow(['Số cơ sở', summary.totals.facilities]);
  summary.sumColumns.forEach((column) =>
    totals.addRow([column.label, summary.totals.sums[column.id] ?? 0]),
  );
  for (const [label, items] of [
    [
      'Cán bộ',
      summary.byOfficer.map((row) => ({ ...row, name: row.officerName })),
    ],
    [
      'Phường',
      summary.byWard.map((row) => ({
        ...row,
        name: row.ward ?? 'Chưa phân loại',
      })),
    ],
    ['Ngày', summary.byDay.map((row) => ({ ...row, name: row.day }))],
    ...summary.columnFacets.map((facet) => [facet.label, facet.rows] as const),
  ] as const) {
    totals.addRow([]);
    totals.addRow([
      label,
      'Lượt',
      'Cơ sở',
      ...summary.sumColumns.map((column) => column.label),
    ]);
    items.forEach((row) =>
      totals.addRow([
        row.name,
        row.rows,
        row.facilities,
        ...summary.sumColumns.map((column) => row.sums[column.id] ?? 0),
      ]),
    );
  }
  styleExportSheet(sheet);
  styleExportSheet(totals);
  totals.autoFilter = undefined;
  return workbook;
}
export async function downloadOutreachWorkbook(
  filters: OutreachFilter,
  rows: Outreach[],
  summary: OutreachSummary,
  layout: TableColumn[] = [],
  facilityLayout: TableColumn[] = [],
) {
  await downloadExcelWorkbook(
    buildOutreachWorkbook(filters, rows, summary, layout, facilityLayout),
    `Tuyen_truyen_${filters.from}_${filters.to}.xlsx`,
  );
}
