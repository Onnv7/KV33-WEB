import { Workbook, type Worksheet } from 'exceljs';
import {
  downloadExcelWorkbook,
  styleExportSheet,
} from '@/shared/excel/excel-export';
import { formatDate } from '@/shared/format-date';
import { generatedNote } from './generated-note';
import type { FigureValues, FiguresSummary } from './types/figures.types';
import type { DateRange } from './types/report.types';

function addTable(
  sheet: Worksheet,
  title: string,
  rows: { name: string; values: FigureValues }[],
  summary: FiguresSummary,
) {
  sheet.columns = [
    { header: title, width: 30 },
    ...summary.columns.map(({ label }) => ({ header: label, width: 25 })),
  ];
  for (const { name, values } of rows)
    sheet.addRow([name, ...summary.columns.map(({ id }) => values[id] ?? 0)]);
  sheet.addRow([
    'Tổng cộng',
    ...summary.columns.map(({ id }) => summary.totals[id] ?? 0),
  ]).font = { bold: true };
  styleExportSheet(sheet);
  sheet.autoFilter = undefined;
}

export function buildFiguresWorkbook(
  range: DateRange,
  summary: FiguresSummary,
) {
  const workbook = new Workbook();
  addTable(
    workbook.addWorksheet('Theo cán bộ'),
    'Cán bộ',
    summary.byOfficer.map(({ officerName, values }) => ({
      name: officerName ?? '',
      values,
    })),
    summary,
  );
  addTable(
    workbook.addWorksheet('Theo ngày'),
    'Ngày',
    summary.byDay.map(({ day, values }) => ({
      name: formatDate(day),
      values,
    })),
    summary,
  );
  if (summary.generatedCells > 0)
    for (const sheet of workbook.worksheets) {
      sheet.addRow([]);
      sheet.addRow([generatedNote(summary.generatedCells)]).font = {
        italic: true,
      };
    }
  workbook.title = `Số liệu ngày ${formatDate(range.from)} - ${formatDate(range.to)}`;
  return workbook;
}

export async function downloadFiguresWorkbook(
  range: DateRange,
  summary: FiguresSummary,
) {
  await downloadExcelWorkbook(
    buildFiguresWorkbook(range, summary),
    `So_lieu_ngay_${range.from}_${range.to}.xlsx`,
  );
}
