import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { isMultiple } from '@/features/table-column/column-types';
import ExcelJS from 'exceljs';

import {
  OwnerType,
  ownerTypeMap,
  FacilityAppendix,
  facilityAppendixMap,
  facilityStatusMap,
} from '@/shared/constants/enum.constant';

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
}

const headers: ExcelColumn[] = [
  { header: 'Tên cơ sở *', key: 'name', width: 30 },
  { header: 'Loại chủ sở hữu *', key: 'ownerType', width: 22 },
  { header: 'Mã hồ sơ PC07 *', key: 'pc07RecordCode', width: 22 },

  {
    header: 'Mã trung tâm chỉ huy (13 số) *',
    key: 'commandCenterCode',
    width: 27,
  },
  {
    header: 'Đã khai báo CSDL trung tâm chỉ huy?',
    key: 'isDbDeclared',
    width: 30,
  },
  {
    header: 'Đã cam kết truyền tin?',
    key: 'isTransmissionCommitted',
    width: 25,
  },
  {
    header: 'Đã lắp đặt thiết bị truyền tin?',
    key: 'hasInstalledTransmission',
    width: 30,
  },

  { header: 'Tên đường *', key: 'streetName', width: 22 },
  { header: 'Khu phố *', key: 'neighborhood', width: 18 },
  { header: 'Phường *', key: 'ward', width: 20 },
  { header: 'Năm thành lập *', key: 'establishedYear', width: 16 },
  { header: 'Phụ lục II *', key: 'appendixII', width: 25 },
  { header: 'Thuộc Phụ lục III? *', key: 'appendixIII', width: 22 },
  { header: 'Thuộc Phụ lục VII? *', key: 'appendixVII', width: 22 },
  {
    header: 'Tình trạng thẩm duyệt, nghiệm thu',
    key: 'fireSafetyApprovalStatus',
    width: 35,
  },
  { header: 'Lĩnh vực hoạt động *', key: 'field', width: 35 },
  { header: 'Ngành nghề hoạt động *', key: 'industry', width: 45 },
  { header: 'Số tầng *', key: 'numberOfFloors', width: 12 },
  { header: 'Tổng diện tích (m²) *', key: 'totalArea', width: 22 },
  { header: 'Thể tích (m³) *', key: 'volume', width: 20 },
  { header: 'Trạng thái cơ sở *', key: 'facilityStatus', width: 24 },
];

export function createMainWorksheet(
  worksheet: ExcelJS.Worksheet,
  fields: GetIndustryListResponse['field'][],
  industries: ExcelIndustryWithField[],
  columns: TableColumn[],
): void {
  worksheet.columns = headers.map((item) => ({
    header: item.header,
    key: item.key,
    width: item.width,
  }));

  columns.forEach((column, index) => {
    const excelColumn = worksheet.getColumn(22 + index);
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
      worksheet.getCell(1, 22 + index).note =
        `Định dạng: ${formats[column.type]}`;
  });

  const sampleField = fields[0];

  const sampleIndustry = industries.find(
    (item) => item.fieldId === sampleField?.id,
  );

  worksheet.addRow({
    name: 'Kho hàng A',
    ownerType: ownerTypeMap[OwnerType.ORGANIZATION],
    pc07RecordCode: 'PC07-001',

    commandCenterCode: '1234567890123',
    isDbDeclared: 'Có',
    isTransmissionCommitted: 'Có',
    hasInstalledTransmission: 'Không',

    streetName: 'Đường số 1',
    neighborhood: 'Khu phố 1',
    ward: 'Dĩ An',
    establishedYear: 2020,
    appendixII: facilityAppendixMap[FacilityAppendix.APPENDIX_2_GROUP_1],
    appendixIII: 'Không',
    appendixVII: 'Không',
    fireSafetyApprovalStatus: '',
    field: sampleField?.name ?? '',
    industry: sampleIndustry?.name ?? '',
    numberOfFloors: 1,
    totalArea: 500,
    volume: 2000,

    facilityStatus:
      facilityStatusMap[
        Object.keys(facilityStatusMap)[0] as keyof typeof facilityStatusMap
      ],
  });

  worksheet.getColumn('C').numFmt = '@';
  worksheet.getColumn('D').numFmt = '@';

  worksheet.getColumn('E').numFmt = '@';
  worksheet.getColumn('F').numFmt = '@';
  worksheet.getColumn('G').numFmt = '@';

  worksheet.getColumn('K').numFmt = '0';
  worksheet.getColumn('R').numFmt = '0';
  worksheet.getColumn('S').numFmt = '#,##0.##';
  worksheet.getColumn('T').numFmt = '#,##0.##';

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
    to: `${worksheet.getColumn(21 + columns.length).letter}501`,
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
      '5. Các trường "Đã khai báo CSDL trung tâm chỉ huy", "Đã cam kết truyền tin" và "Đã lắp đặt thiết bị truyền tin" chọn Có hoặc Không; có thể để trống nếu chưa có thông tin.',
    ],
    ['6. Phụ lục II bắt buộc chọn một trong hai nhóm.'],
    ['7. Phụ lục III và Phụ lục VII chọn Có hoặc Không.'],
    [
      '8. Tình trạng thẩm duyệt, nghiệm thu chỉ áp dụng khi cơ sở thuộc Phụ lục III.',
    ],
    [
      '9. Chọn lĩnh vực trước, sau đó chọn ngành nghề tương ứng với lĩnh vực đó.',
    ],
    [
      '10. Trạng thái cơ sở phải được chọn trong danh sách dropdown. Hồ sơ tạo mới luôn có trạng thái hồ sơ là Mới.',
    ],
    ['11. Không sửa tên cột, thứ tự cột hoặc xóa các sheet trong file Excel.'],
  ];

  if (columns.some((column) => isMultiple(column.type))) {
    instructions.push([
      '12. Với cột chọn nhiều mục, nhập các lựa chọn cách nhau bằng dấu chấm phẩy (;).',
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
