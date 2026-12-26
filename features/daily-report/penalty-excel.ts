import { Workbook } from 'exceljs';
import { ownerTypeMap } from '@/shared/constants/enum.constant';
import {
  downloadExcelWorkbook,
  styleExportSheet,
} from '@/shared/excel/excel-export';
import { dateOnly } from './date-ranges';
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
) {
  const workbook = new Workbook();
  const list = workbook.addWorksheet('Xử phạt');
  list.columns = [
    { header: 'STT', width: 8 },
    { header: 'Mã PC07', width: 20 },
    { header: 'Cơ sở', width: 38 },
    { header: 'Địa chỉ', width: 40 },
    { header: 'Phường', width: 22 },
    { header: 'Tổ chức/Cá nhân', width: 20 },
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
      reportText(row.officerName),
      dateCell(row.inspectionReportedOn),
      dateCell(row.penaltyReportedOn),
      row.shortcomingCount,
      row.violationCount,
      Math.round(row.fineMillions * 1_000_000),
    ]);
  });
  const totalRow = list.addRow([
    'Tổng cộng',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    summary.shortcomingCount,
    summary.violationCount,
    Math.round(summary.fineMillions * 1_000_000),
  ]);
  totalRow.font = { bold: true };

  const totals = workbook.addWorksheet('Tổng hợp');
  totals.columns = [{ width: 37 }, { width: 22 }];
  totals.addRow(['Chỉ tiêu', 'Giá trị']).font = { bold: true };
  totals.addRow(['Từ ngày', dateCell(filters.from)]).getCell(2).numFmt =
    'dd/mm/yyyy';
  totals.addRow(['Đến ngày', dateCell(filters.to)]).getCell(2).numFmt =
    'dd/mm/yyyy';
  if (filters.keyword)
    totals.addRow(['Từ khóa trong danh sách', reportText(filters.keyword)]);
  totals.addRow(['Số lượt xử phạt', summary.penalties]);
  totals.addRow(['Số cơ sở', summary.facilities]);
  totals.addRow(['Số tồn tại thiếu sót', summary.shortcomingCount]);
  totals.addRow(['Số hành vi VPHC', summary.violationCount]);
  totals
    .addRow(['Tiền phạt (đồng)', Math.round(summary.fineMillions * 1_000_000)])
    .getCell(2).numFmt = '#,##0';
  totals.addRow([]);
  totals.addRow([
    'Cán bộ',
    'Số lượt xử phạt',
    'Số tồn tại thiếu sót',
    'Số hành vi VPHC',
    'Tiền phạt (đồng)',
  ]).font = { bold: true };
  for (const officer of summary.officers) {
    const row = totals.addRow([
      reportText(officer.officerName),
      officer.penalties,
      officer.shortcomingCount,
      officer.violationCount,
      Math.round(officer.fineMillions * 1_000_000),
    ]);
    row.getCell(5).numFmt = '#,##0';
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
) {
  await downloadExcelWorkbook(
    buildPenaltyWorkbook(filters, penalties, summary),
    `Xu_phat_${filters.from}_${filters.to}.xlsx`,
  );
}
