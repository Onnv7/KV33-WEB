import type { TableColumn } from '@/features/table-column/types/table-column.types';
import ExcelJS from 'exceljs';

import { GetIndustryListResponse } from '@/features/industry/types/industry-response.types';
import { MAX_ROWS, LOOKUP_SHEET_NAME } from './template-settings';
export function addCommandCenterCodeValidation(
  worksheet: ExcelJS.Worksheet,
  startRow: number,
  endRow: number,
): void {
  for (let row = startRow; row <= endRow; row++) {
    const cell = worksheet.getCell(`D${row}`);

    cell.numFmt = '@';

    cell.dataValidation = {
      type: 'custom',
      allowBlank: true,
      formulae: [
        `=AND(LEN(D${row})=13,SUMPRODUCT(--ISNUMBER(FIND(MID(D${row},ROW($1:$13),1),"0123456789")))=13)`,
      ],
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: 'Mã trung tâm chỉ huy không hợp lệ',
      error:
        'Mã trung tâm chỉ huy phải gồm đúng 13 chữ số. Vui lòng kiểm tra và nhập lại.',
      showInputMessage: true,
      promptTitle: 'Nhập mã trung tâm chỉ huy',
      prompt: 'Mã phải có đúng 13 chữ số.',
    };
  }
}

export function createDropdowns(
  worksheet: ExcelJS.Worksheet,
  industryGroups: GetIndustryListResponse[],
  columns: TableColumn[],
): void {
  addDropdown(worksheet, 'B', 'OwnerTypeLabels');
  addDropdown(worksheet, 'G', 'WardLabels');
  addDropdown(worksheet, 'H', 'AppendixIILabels');

  addDropdown(worksheet, 'I', 'YesNoLabels');
  addDropdown(worksheet, 'J', 'YesNoLabels');

  addApprovalStatusDropdown(worksheet);

  addDropdown(worksheet, 'L', 'FieldLabels');

  addDropdown(worksheet, 'N', 'FacilityStatusLabels');

  addDependentIndustryDropdown(worksheet, industryGroups);
  columns.forEach((column, index) => {
    const letter = worksheet.getColumn(15 + index).letter;
    if (column.type === 'SELECT' || column.type === 'ENUM')
      addDropdown(worksheet, letter, `CustomLabels${index}`, !column.required);
    if (column.type === 'BOOLEAN')
      addDropdown(worksheet, letter, 'YesNoLabels', true);
  });
}

function addApprovalStatusDropdown(worksheet: ExcelJS.Worksheet): void {
  for (let row = 2; row <= MAX_ROWS; row++) {
    worksheet.getCell(`K${row}`).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: [
        `=INDIRECT(IF($I${row}="Có","ApprovalStatusLabels","EmptyLabels"))`,
      ],
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: 'Không được chọn tình trạng thẩm duyệt',
      error:
        'Chỉ cơ sở thuộc Phụ lục III mới được chọn tình trạng thẩm duyệt, nghiệm thu.',
      showInputMessage: true,
      promptTitle: 'Tình trạng thẩm duyệt, nghiệm thu',
      prompt: 'Chỉ chọn mục này khi Phụ lục III được chọn là Có.',
    };
  }
}

function addDropdown(
  worksheet: ExcelJS.Worksheet,
  column: string,
  rangeName: string,
  allowBlank = false,
): void {
  for (let row = 2; row <= MAX_ROWS; row++) {
    worksheet.getCell(`${column}${row}`).dataValidation = {
      type: 'list',
      allowBlank,
      formulae: [`=${rangeName}`],
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: 'Giá trị không hợp lệ',
      error: 'Vui lòng chọn giá trị trong danh sách.',
      showInputMessage: true,
      promptTitle: 'Chọn giá trị',
      prompt: 'Vui lòng chọn giá trị trong danh sách.',
    };
  }
}

function addDependentIndustryDropdown(
  worksheet: ExcelJS.Worksheet,
  industryGroups: GetIndustryListResponse[],
): void {
  if (industryGroups.length === 0) {
    return;
  }

  const lastFieldRow = industryGroups.length + 1;

  for (let row = 2; row <= MAX_ROWS; row++) {
    const formula =
      `=INDIRECT("IND_"&INDEX(` +
      `'${LOOKUP_SHEET_NAME}'!$M$2:$M$${lastFieldRow},` +
      `MATCH(L${row},` +
      `'${LOOKUP_SHEET_NAME}'!$K$2:$K$${lastFieldRow},0)))`;

    worksheet.getCell(`M${row}`).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: [formula],
      showErrorMessage: true,
      errorTitle: 'Ngành nghề không hợp lệ',
      error: 'Vui lòng chọn ngành nghề thuộc lĩnh vực đã chọn.',
      showInputMessage: true,
      promptTitle: 'Chọn ngành nghề',
      prompt: 'Chọn lĩnh vực trước, sau đó chọn ngành nghề.',
    };
  }
}
