import { facilityRoleColumn } from '../facility-column-rules';
import { parseCustomCells } from '../import/custom-columns';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { isMultiple } from '@/features/table-column/column-types';
import ExcelJS from 'exceljs';
import { customColumnExample } from './template-custom-example';
import type {
  FacilityFieldKey,
  FacilityFieldRules,
} from '../facility-field-rules';

import { facilityStatusMap } from '@/shared/constants/enum.constant';

import { GetIndustryListResponse } from '@/features/industry/types/industry-response.types';
import {
  MAX_ROWS,
  INSTRUCTION_SHEET_NAME,
  type ExcelIndustryWithField,
} from './template-settings';
interface ExcelColumn {
  header: string;
  key: string;
  width: number;
  field?: FacilityFieldKey;
}

const headers: ExcelColumn[] = [
  { header: 'Tên cơ sở', key: 'name', width: 30, field: 'name' },
  {
    header: 'Mã hồ sơ PC07',
    key: 'pc07RecordCode',
    width: 22,
    field: 'pc07RecordCode',
  },

  {
    header: 'Mã trung tâm chỉ huy (13 số)',
    key: 'commandCenterCode',
    width: 27,
    field: 'commandCenterCode',
  },

  { header: 'Tên đường', key: 'streetName', width: 22, field: 'streetName' },
  { header: 'Khu phố', key: 'neighborhood', width: 18, field: 'neighborhood' },
  { header: 'Phường', key: 'ward', width: 20, field: 'ward' },
  {
    header: 'Lĩnh vực hoạt động',
    key: 'field',
    width: 35,
    field: 'industryId',
  },
  {
    header: 'Ngành nghề hoạt động',
    key: 'industry',
    width: 45,
    field: 'industryId',
  },
  { header: 'Trạng thái cơ sở', key: 'facilityStatus', width: 24 },
];

export function createMainWorksheet(
  worksheet: ExcelJS.Worksheet,
  fields: GetIndustryListResponse['field'][],
  industries: ExcelIndustryWithField[],
  columns: TableColumn[],
  rules: FacilityFieldRules,
): void {
  worksheet.columns = headers.map((item) => ({
    header: `${item.header}${!item.field || rules[item.field].required ? ' *' : ''}`,
    key: item.key,
    width: item.width,
  }));

  columns.forEach((column, index) => {
    const excelColumn = worksheet.getColumn(headers.length + 1 + index);
    excelColumn.header = `${column.label}${column.required ? ' *' : ''}`;
    excelColumn.width = 25;
    if (
      [
        'TEXT',
        'LONG_TEXT',
        'PHONE',
        'EMAIL',
        'URL',
        'DATE',
        'TIME',
        'DATETIME',
      ].includes(column.type ?? '')
    ) {
      excelColumn.numFmt = '@';
    }
    const formats: Record<string, string> = {
      DATE: 'dd/MM/yyyy',
      TIME: 'HH:mm',
      DATETIME: 'dd/MM/yyyy HH:mm',
    };
    if (column.type && formats[column.type])
      worksheet.getCell(1, headers.length + 1 + index).note =
        `Định dạng: ${formats[column.type]}`;
  });

  const sampleField = fields[0];

  const sampleIndustry = industries.find(
    (item) => item.fieldId === sampleField?.id,
  );

  worksheet.addRow({
    name: 'Kho hàng A',
    pc07RecordCode: 'PC07-001',

    commandCenterCode: '1234567890123',

    streetName: 'Đường số 1',
    neighborhood: 'Khu phố 1',
    ward: 'Dĩ An',
    field: sampleField?.name ?? '',
    industry: sampleIndustry?.name ?? '',

    facilityStatus:
      facilityStatusMap[
        Object.keys(facilityStatusMap)[0] as keyof typeof facilityStatusMap
      ],
  });

  const examples = columns.map((column) =>
    customColumnExample(
      column.role === 'approval' && column.type === 'SELECT'
        ? { ...column, required: false }
        : column,
    ),
  );
  const appendix = facilityRoleColumn(columns, 'appendix');
  if (appendix?.type === 'MULTI_DROPLIST') {
    const options = appendix.options.filter((option) => !option.hidden);
    const group = options.find((option) =>
      ['APPENDIX_2_GROUP_1', 'APPENDIX_2_GROUP_2'].includes(option.id),
    );
    const option =
      group ??
      options.find((option) => option.id !== 'APPENDIX_3') ??
      options[0];
    examples[columns.indexOf(appendix)] = option?.label ?? '';
    const approval = facilityRoleColumn(columns, 'approval');
    if (
      approval?.type === 'SELECT' &&
      options.some((option) => option.id === 'APPENDIX_3')
    )
      examples[columns.indexOf(approval)] =
        option?.id === 'APPENDIX_3'
          ? customColumnExample({
              ...approval,
              required: approval.options.some((option) => !option.hidden),
            })
          : '';
  }
  const validation = parseCustomCells(
    examples,
    columns,
    new Map(columns.map((column, index) => [column.id, index])),
    false,
  );
  if (validation.errors.length) throw new Error(validation.errors.join(' '));
  columns.forEach((column, index) => {
    worksheet.getCell(2, headers.length + 1 + index).value = examples[index];
  });

  worksheet.getColumn('B').numFmt = '@';
  worksheet.getColumn('C').numFmt = '@';

  const headerRow = worksheet.getRow(1);

  headerRow.height = 42;

  headerRow.eachCell((cell) => {
    cell.font = {
      name: 'Arial',
      bold: true,
      color: { argb: 'FFFFFFFF' },
      size: 10,
    };

    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFB91C1C' },
    };

    cell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true,
    };
  });

  for (let row = 2; row <= MAX_ROWS; row++) {
    worksheet.getRow(row).height = 24;

    worksheet.getRow(row).eachCell({ includeEmpty: true }, (cell) => {
      cell.alignment = {
        vertical: 'middle',
        wrapText: true,
      };
    });
  }

  worksheet.views = [
    {
      state: 'frozen',
      ySplit: 1,
    },
  ];

  worksheet.autoFilter = {
    from: 'A1',
    to: `${worksheet.getColumn(headers.length + columns.length).letter}501`,
  };
}

export function createInstructionsSheet(
  workbook: ExcelJS.Workbook,
  columns: TableColumn[],
): void {
  const sheet = workbook.addWorksheet(INSTRUCTION_SHEET_NAME);

  const instructions = [
    ['HƯỚNG DẪN NHẬP DANH SÁCH CƠ SỞ'],
    ['1. Mỗi dòng tương ứng với một cơ sở. Nhập dữ liệu từ dòng 2.'],
    ['2. Các cột có dấu * là thông tin bắt buộc.'],
    ['3. Các trường có danh sách lựa chọn phải chọn giá trị trong dropdown.'],
    ['4. Mã trung tâm chỉ huy phải gồm đúng 13 chữ số.'],
    [
      '5. Chọn lĩnh vực trước, sau đó chọn ngành nghề tương ứng với lĩnh vực đó.',
    ],
    [
      '6. Trạng thái cơ sở phải được chọn trong danh sách dropdown. Hồ sơ tạo mới luôn có trạng thái hồ sơ là Mới.',
    ],
    ['7. Giữ nguyên tiêu đề cột và các sheet trong file Excel.'],
  ];

  const appendix = facilityRoleColumn(columns, 'appendix');
  if (appendix?.type === 'MULTI_DROPLIST') {
    const options = appendix.options.filter((option) => !option.hidden);
    const groups = options.filter((option) =>
      ['APPENDIX_2_GROUP_1', 'APPENDIX_2_GROUP_2'].includes(option.id),
    );
    if (groups.length)
      instructions.push([
        `${appendix.label}: bắt buộc chọn một trong các mục ${groups.map((option) => option.label).join(', ')}.`,
      ]);
    const third = options.find((option) => option.id === 'APPENDIX_3');
    const approval = facilityRoleColumn(columns, 'approval');
    if (third && approval?.type === 'SELECT')
      instructions.push([
        `${approval.label}: chỉ nhập khi chọn ${third.label} trong cột ${appendix.label}.`,
      ]);
  }

  if (columns.some((column) => isMultiple(column.type))) {
    instructions.push([
      'Với cột chọn nhiều mục, nhập các lựa chọn cách nhau bằng dấu chấm phẩy (;).',
    ]);
  }

  instructions.forEach((item) => {
    sheet.addRow(item);
  });

  sheet.mergeCells('A1:B1');

  const title = sheet.getCell('A1');

  title.font = {
    bold: true,
    size: 14,
    color: { argb: 'FFFFFFFF' },
  };

  title.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFB91C1C' },
  };

  title.alignment = {
    vertical: 'middle',
    horizontal: 'left',
  };

  sheet.getColumn('A').width = 110;
  sheet.getColumn('B').width = 20;
  sheet.getRow(1).height = 32;

  for (let row = 2; row <= sheet.rowCount; row++) {
    sheet.getRow(row).height = 28;

    sheet.getCell(`A${row}`).alignment = {
      vertical: 'middle',
      wrapText: true,
    };
  }

  sheet.views = [
    {
      state: 'frozen',
      ySplit: 1,
    },
  ];
}
