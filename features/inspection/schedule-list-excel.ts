import { Workbook } from 'exceljs';
import { facilityRoleColumn } from '@/features/facility/facility-column-rules';
import { customValueText } from '@/features/table-column/custom-values';
import { sourceCellText } from '@/features/table-column/source-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { styleExportSheet } from '@/shared/excel/excel-export';
import {
  inspectionStatusLabels,
  lateBadgeLabel,
  postponedBadgeLabel,
} from './labels';
import type { InspectionSchedule } from './types/inspection.types';

type Cell = string | number | Date | null | undefined;

const widths: Record<string, number> = {
  facilityName: 36,
  streetName: 30,
  officer: 26,
  status: 26,
  note: 40,
};

function excelDate(value: string | null) {
  return value ? new Date(`${value.slice(0, 10)}T00:00:00Z`) : null;
}

function statusText(row: InspectionSchedule) {
  return [
    row.inspectionStatus && inspectionStatusLabels[row.inspectionStatus],
    row.postponed && row.inspectionStatus !== 'RESCHEDULED'
      ? postponedBadgeLabel
      : null,
    row.late ? lateBadgeLabel : null,
  ]
    .filter(Boolean)
    .join(', ');
}

const builtinCells: Record<string, (row: InspectionSchedule) => Cell> = {
  facilityName: ({ facility }) => facility.name,
  pc07Code: ({ facility }) => facility.pc07RecordCode,
  streetName: ({ facility }) => facility.streetName,
  neighborhood: ({ facility }) => facility.neighborhood,
  ward: ({ facility }) => facility.ward,
  officer: ({ officerName }) => officerName,
  inspectionDate: ({ inspectionDay }) => excelDate(inspectionDay),
  inspectionType: ({ type }) => type?.name,
  status: statusText,
  note: ({ registrationNote }) => registrationNote,
};

export function buildScheduleListExport(
  rows: InspectionSchedule[],
  layout: TableColumn[],
  facilityLayout: TableColumn[],
  isManager: boolean,
) {
  const columns = layout
    .filter(
      (column) => !column.hidden && (isManager || column.id !== 'officer'),
    )
    .map((column) => ({
      id: column.id,
      header: column.label,
      value: (row: InspectionSchedule): Cell => {
        if (column.builtin) return builtinCells[column.id]?.(row);
        if (column.sourceKey)
          return sourceCellText(column, facilityLayout, row.facilityValues);
        const value = row.scheduleValues?.[column.id];
        return typeof value === 'number'
          ? value
          : customValueText(column, value);
      },
      numberFormat: column.type === 'MONEY' ? '#,##0' : undefined,
    }));
  const roles = (['ownerType', 'appendix2', 'appendix'] as const).flatMap(
    (role) => {
      const column = facilityRoleColumn(facilityLayout, role);
      return column
        ? [
            {
              id: column.id,
              header: column.label,
              value: (row: InspectionSchedule): Cell =>
                customValueText(column, row.facilityValues?.[column.id]),
              numberFormat: undefined,
            },
          ]
        : [];
    },
  );
  const all = [...columns, ...roles];
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('Lịch kiểm tra');
  sheet.columns = [
    { width: 7 },
    ...all.map(({ id }) => ({ width: widths[id] ?? 20 })),
  ];
  sheet.addRow(['STT', ...all.map(({ header }) => header)]);
  rows.forEach((row, index) => {
    sheet.addRow([index + 1, ...all.map(({ value }) => value(row))]);
  });
  styleExportSheet(sheet);
  all.forEach(({ id, numberFormat }, index) => {
    const format = id === 'inspectionDate' ? 'dd/mm/yyyy' : numberFormat;
    if (format) sheet.getColumn(index + 2).numFmt = format;
  });
  return workbook;
}
