import type { TableColumn } from '@/features/table-column/types/table-column.types';
import ExcelJS from 'exceljs';

import {
  OwnerType,
  ownerTypeMap,
  FacilityAppendix,
  facilityAppendixMap,
  FireSafetyApprovalStatus,
  approvalStatusMap,
  facilityStatusMap,
} from '@/shared/constants/enum.constant';

import { GetIndustryListResponse } from '@/features/industry/types/industry-response.types';
import {
  LOOKUP_SHEET_NAME,
  type ExcelIndustryWithField,
} from './template-settings';
interface LookupOption {
  label: string;
  value: string;
}

const wards = ['Dĩ An', 'Tân Đông Hiệp', 'Đông Hòa'];

const yesNoOptions: LookupOption[] = [
  { label: 'Có', value: 'true' },
  { label: 'Không', value: 'false' },
];

export function createLookupData(
  workbook: ExcelJS.Workbook,
  sheet: ExcelJS.Worksheet,
  industryGroups: GetIndustryListResponse[],
  fields: GetIndustryListResponse['field'][],
  industries: ExcelIndustryWithField[],
  columns: TableColumn[],
): void {
  addLookupList(
    workbook,
    sheet,
    1,
    'OwnerType',
    (Object.values(OwnerType) as OwnerType[]).map((value) => ({
      label: ownerTypeMap[value],
      value,
    })),
    'OwnerTypeLabels',
  );

  addLookupList(
    workbook,
    sheet,
    3,
    'Ward',
    wards.map((value) => ({
      label: value,
      value,
    })),
    'WardLabels',
  );

  const appendixIIOptions = [
    FacilityAppendix.APPENDIX_2_GROUP_1,
    FacilityAppendix.APPENDIX_2_GROUP_2,
  ];

  addLookupList(
    workbook,
    sheet,
    5,
    'AppendixII',
    appendixIIOptions.map((value) => ({
      label: facilityAppendixMap[value],
      value,
    })),
    'AppendixIILabels',
  );

  addLookupList(workbook, sheet, 7, 'Boolean', yesNoOptions, 'YesNoLabels');

  addLookupList(
    workbook,
    sheet,
    9,
    'ApprovalStatus',
    (Object.values(FireSafetyApprovalStatus) as FireSafetyApprovalStatus[]).map(
      (value) => ({
        label: approvalStatusMap[value],
        value,
      }),
    ),
    'ApprovalStatusLabels',
  );

  // K–M: Fields
  sheet.getCell('K1').value = 'Lĩnh vực - Label';
  sheet.getCell('L1').value = 'Lĩnh vực - ID';
  sheet.getCell('M1').value = 'Lĩnh vực - Code';

  fields.forEach((field, index) => {
    const row = index + 2;

    sheet.getCell(`K${row}`).value = field.name;
    sheet.getCell(`L${row}`).value = field.id;
    sheet.getCell(`M${row}`).value = field.code;
  });

  if (fields.length > 0) {
    addNamedRange(workbook, 'FieldLabels', 'K', fields.length);
  }

  // N–P: Industries
  sheet.getCell('N1').value = 'Ngành nghề - Label';
  sheet.getCell('O1').value = 'Ngành nghề - ID';
  sheet.getCell('P1').value = 'Lĩnh vực - ID';

  industries.forEach((industry, index) => {
    const row = index + 2;

    sheet.getCell(`N${row}`).value = industry.name;
    sheet.getCell(`O${row}`).value = industry.id;
    sheet.getCell(`P${row}`).value = industry.fieldId;
  });

  // S–T: Facility statuses
  addLookupList(
    workbook,
    sheet,
    19,
    'FacilityStatus',
    Object.entries(facilityStatusMap).map(([value, label]) => ({
      label,
      value,
    })),
    'FacilityStatusLabels',
  );

  // U: Empty list for the dependent dropdown
  sheet.getCell('U1').value = 'Empty';
  sheet.getCell('U2').value = '';

  addNamedRange(workbook, 'EmptyLabels', 'U', 1);

  // V onward: Industry lists by field
  createIndustryNamedRanges(workbook, sheet, industryGroups);
  columns.forEach((column, index) => {
    if (column.type !== 'SELECT' && column.type !== 'ENUM') return;
    const options = column.options.filter((option) => !option.hidden);
    addLookupList(
      workbook,
      sheet,
      22 + industryGroups.length + index * 2,
      `Custom${index}`,
      options.map((option) => ({ label: option.label, value: option.id })),
      `CustomLabels${index}`,
    );
    if (options.length === 0) {
      sheet.getCell(2, 22 + industryGroups.length + index * 2).value = '';
      addNamedRange(
        workbook,
        `CustomLabels${index}`,
        sheet.getColumn(22 + industryGroups.length + index * 2).letter,
        1,
      );
    }
  });
}

function addLookupList(
  workbook: ExcelJS.Workbook,
  sheet: ExcelJS.Worksheet,
  startColumn: number,
  title: string,
  items: LookupOption[],
  rangeName: string,
): void {
  const labelColumn = startColumn;
  const valueColumn = startColumn + 1;

  sheet.getCell(1, labelColumn).value = `${title} - Label`;
  sheet.getCell(1, valueColumn).value = `${title} - Value`;

  items.forEach((item, index) => {
    const row = index + 2;

    sheet.getCell(row, labelColumn).value = item.label;
    sheet.getCell(row, valueColumn).value = item.value;
  });

  if (items.length > 0) {
    const columnLetter = sheet.getColumn(labelColumn).letter;

    addNamedRange(workbook, rangeName, columnLetter, items.length);
  }
}

function addNamedRange(
  workbook: ExcelJS.Workbook,
  rangeName: string,
  column: string,
  itemCount: number,
): void {
  const lastRow = itemCount + 1;

  workbook.definedNames.add(
    `'${LOOKUP_SHEET_NAME}'!$${column}$2:$${column}$${lastRow}`,
    rangeName,
  );
}

function createIndustryNamedRanges(
  workbook: ExcelJS.Workbook,
  sheet: ExcelJS.Worksheet,
  industryGroups: GetIndustryListResponse[],
): void {
  const startColumn = 22;

  industryGroups.forEach((group, index) => {
    const columnNumber = startColumn + index;
    const columnLetter = sheet.getColumn(columnNumber).letter;
    const rangeName = getIndustryRangeName(group.field.code);

    sheet.getCell(1, columnNumber).value = rangeName;

    if (group.industries.length > 0) {
      group.industries.forEach((item, itemIndex) => {
        sheet.getCell(itemIndex + 2, columnNumber).value = item.name;
      });

      addNamedRange(workbook, rangeName, columnLetter, group.industries.length);
    } else {
      sheet.getCell(2, columnNumber).value = '';

      addNamedRange(workbook, rangeName, columnLetter, 1);
    }
  });
}

function getIndustryRangeName(fieldCode: string): string {
  const safeCode = fieldCode
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_]/g, '_');

  return `IND_${safeCode}`;
}
