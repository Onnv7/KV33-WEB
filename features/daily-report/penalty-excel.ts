import { Workbook } from 'exceljs';
import { ownerTypeMap } from '@/shared/constants/enum.constant';
import {
  downloadExcelWorkbook,
  styleExportSheet,
} from '@/shared/excel/excel-export';
import { dateOnly } from './date-ranges';
import {
  dimensions,
  groupKey,
  groupLabels,
  penaltyBreakdowns,
  penaltyDescription,
  type PenaltyDimension,
} from './penalty-breakdowns';
import { reportText } from './report-values';
import type {
  Penalty,
  PenaltyFilter,
  PenaltySummary,
  PenaltyTotals,
} from './types/penalty.types';

function dateCell(value: string | null | undefined) {
  if (!value) return null;
  return value.length === 10
    ? dateOnly(value)
    : new Date(Date.parse(value) + 7 * 3_600_000);
}

function summarize(rows: Penalty[]): PenaltyTotals {
  const facilities = new Set<string>();
  let shortcomingCount = 0;
  let violationCount = 0;
  let fine = 0;
  for (const row of rows) {
    facilities.add(row.facility.id);
    shortcomingCount += row.shortcomingCount;
    violationCount += row.violationCount;
    fine += Math.round(row.fineMillions * 1_000_000);
  }
  return {
    facilities: facilities.size,
    penalties: rows.length,
    shortcomingCount,
    violationCount,
    fineMillions: fine / 1_000_000,
  };
}

function summarizeBy<T extends object, K>(
  rows: Penalty[],
  key: (row: Penalty) => K,
  category: (row: Penalty) => T,
) {
  const groups = new Map<K, Penalty[]>();
  for (const row of rows) {
    const id = key(row);
    const group = groups.get(id);
    if (group) group.push(row);
    else groups.set(id, [row]);
  }
  return Array.from(groups.values(), (group) => ({
    ...category(group[0]),
    ...summarize(group),
  }));
}

export function summarizePenaltyRows(rows: Penalty[]): PenaltySummary {
  return {
    ...summarize(rows),
    byDay: [],
    byGroup: summarizeBy(
      rows,
      (row) => row.facility.group,
      (row) => ({ group: row.facility.group }),
    ),
    byType: summarizeBy(
      rows,
      (row) => row.inspectionType.id,
      (row) => row.inspectionType,
    ),
    byOwnerType: summarizeBy(
      rows,
      (row) => row.facility.ownerType,
      (row) => ({ ownerType: row.facility.ownerType }),
    ),
    officers: summarizeBy(
      rows,
      (row) => row.officerId,
      ({ officerId, officerName }) => ({ officerId, officerName }),
    ),
  };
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
    { header: 'Nhóm cơ sở', width: 20 },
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
      groupLabels[groupKey(facility.group)],
      reportText(row.inspectionType?.name),
      reportText(row.officerName),
      dateCell(row.inspectionReportedOn),
      dateCell(row.penaltyReportedOn),
      row.shortcomingCount,
      row.violationCount,
      Math.round(row.fineMillions * 1_000_000),
      penaltyDescription(row.violationDescription),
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
    '',
    '',
    summary.shortcomingCount,
    summary.violationCount,
    Math.round(summary.fineMillions * 1_000_000),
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
  if (filters.group) totals.addRow(['Nhóm cơ sở', groupLabels[filters.group]]);
  if (filters.keyword)
    totals.addRow(['Từ khóa trong danh sách', reportText(filters.keyword)]);
  totals.addRow(['Số lượt xử phạt', summary.penalties]);
  totals.addRow(['Số cơ sở', summary.facilities]);
  totals.addRow(['Số tồn tại thiếu sót', summary.shortcomingCount]);
  totals.addRow(['Số hành vi VPHC', summary.violationCount]);
  totals
    .addRow(['Tiền phạt (đồng)', Math.round(summary.fineMillions * 1_000_000)])
    .getCell(2).numFmt = '#,##0';
  const breakdowns = penaltyBreakdowns(summary);
  for (const dimension of Object.keys(dimensions) as PenaltyDimension[]) {
    totals.addRow([]);
    totals.addRow([
      dimensions[dimension],
      'Cơ sở',
      'Lượt',
      'Tồn tại',
      'Hành vi',
      'Tiền phạt (đồng)',
    ]).font = { bold: true };
    for (const { name, totals: figures } of breakdowns[dimension]) {
      const row = totals.addRow([
        reportText(name),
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
) {
  await downloadExcelWorkbook(
    buildPenaltyWorkbook(filters, penalties, summary),
    `Xu_phat_${filters.from}_${filters.to}.xlsx`,
  );
}
