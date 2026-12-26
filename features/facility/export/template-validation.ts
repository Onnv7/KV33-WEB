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
  addDropdown(worksheet, 'J', 'WardLabels');
  addDropdown(worksheet, 'L', 'AppendixIILabels');

  addDropdown(worksheet, 'E', 'YesNoLabels', true);
  addDropdown(worksheet, 'F', 'YesNoLabels', true);
  addDropdown(worksheet, 'G', 'YesNoLabels', true);

  addDropdown(worksheet, 'M', 'YesNoLabels');
  addDropdown(worksheet, 'N', 'YesNoLabels');

  addApprovalStatusDropdown(worksheet);

  addDropdown(worksheet, 'P', 'FieldLabels');

  addDropdown(worksheet, 'U', 'FacilityStatusLabels');

  addDependentIndustryDropdown(worksheet, industryGroups);
  columns.forEach((column, index) => {
    const letter = worksheet.getColumn(22 + index).letter;
    if (column.type === 'SELECT' || column.type === 'ENUM')
      addDropdown(worksheet, letter, `CustomLabels${index}`, !column.required);
    if (column.type === 'BOOLEAN')
      addDropdown(worksheet, letter, 'YesNoLabels', true);
  });
}

function addApprovalStatusDropdown(worksheet: ExcelJS.Worksheet): void {
  for (let row = 2; row <= MAX_ROWS; row++) {
    worksheet.getCell(`O${row}`).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: [
        `=INDIRECT(IF($M${row}="Có","ApprovalStatusLabels","EmptyLabels"))`,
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
      `MATCH(P${row},` +
      `'${LOOKUP_SHEET_NAME}'!$K$2:$K$${lastFieldRow},0)))`;

    worksheet.getCell(`Q${row}`).dataValidation = {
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

// ======================================================
// NUMBER VALIDATIONS
// ======================================================

export function addNumberValidations(worksheet: ExcelJS.Worksheet): void {
  const startRow = 2;
  const endRow = MAX_ROWS;

  addIntegerValidation(worksheet, 'K', startRow, endRow, {
    min: 1,
    max: 9999,
    errorTitle: 'Năm thành lập không hợp lệ',
    errorMessage: 'Năm thành lập chỉ được nhập số nguyên.',
  });

  addIntegerValidation(worksheet, 'R', startRow, endRow, {
    min: 0,
    max: 999,
    errorTitle: 'Số tầng không hợp lệ',
    errorMessage: 'Số tầng chỉ được nhập số nguyên không âm.',
  });

  addDecimalValidation(worksheet, 'S', startRow, endRow, {
    min: 0,
    errorTitle: 'Diện tích không hợp lệ',
    errorMessage: 'Tổng diện tích chỉ được nhập số lớn hơn hoặc bằng 0.',
  });

  addDecimalValidation(worksheet, 'T', startRow, endRow, {
    min: 0,
    errorTitle: 'Thể tích không hợp lệ',
    errorMessage: 'Thể tích chỉ được nhập số lớn hơn hoặc bằng 0.',
  });
}

function addIntegerValidation(
  worksheet: ExcelJS.Worksheet,
  column: string,
  startRow: number,
  endRow: number,
  options?: {
    min?: number;
    max?: number;
    errorTitle?: string;
    errorMessage?: string;
  },
): void {
  for (let row = startRow; row <= endRow; row++) {
    const cell = worksheet.getCell(`${column}${row}`);

    cell.dataValidation = {
      type: 'whole',
      operator: 'between',
      formulae: [options?.min ?? 0, options?.max ?? 2147483647],
      allowBlank: true,
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: options?.errorTitle ?? 'Dữ liệu không hợp lệ',
      error:
        options?.errorMessage ??
        'Trường này chỉ được nhập số nguyên. Vui lòng nhập lại.',
      showInputMessage: true,
      promptTitle: 'Chỉ nhập số nguyên',
      prompt: 'Không nhập chữ cái hoặc ký tự đặc biệt.',
    };
  }
}

function addDecimalValidation(
  worksheet: ExcelJS.Worksheet,
  column: string,
  startRow: number,
  endRow: number,
  options?: {
    min?: number;
    max?: number;
    errorTitle?: string;
    errorMessage?: string;
  },
): void {
  for (let row = startRow; row <= endRow; row++) {
    const cell = worksheet.getCell(`${column}${row}`);

    cell.dataValidation = {
      type: 'decimal',
      operator: 'between',
      formulae: [options?.min ?? 0, options?.max ?? 999999999],
      allowBlank: true,
      showErrorMessage: true,
      errorStyle: 'stop',
      errorTitle: options?.errorTitle ?? 'Dữ liệu không hợp lệ',
      error:
        options?.errorMessage ??
        'Trường này chỉ được nhập số. Vui lòng không nhập chữ cái hoặc ký tự đặc biệt.',
      showInputMessage: true,
      promptTitle: 'Chỉ nhập số',
      prompt: 'Có thể nhập số thập phân.',
    };
  }
}
