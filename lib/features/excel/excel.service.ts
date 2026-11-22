import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

import {
  OwnerType,
  ownerTypeMap,
  FacilityAppendix,
  facilityAppendixMap,
  FireSafetyApprovalStatus,
  approvalStatusMap,
  facilityStatusMap,
  facilityRecordStatusMap,
} from '../../constant/enum.constant';

import { GetIndustryListResponse } from '../industry/types/industry-response.types';

interface LookupOption {
  label: string;
  value: string;
}

interface ExcelColumn {
  header: string;
  key: string;
  width: number;
}

interface ExcelIndustryWithField {
  id: string;
  name: string;
  code: string;
  fieldId: string;
  fieldCode: string;
}

const EXCEL_FILE_NAME = 'Mau_tao_co_so.xlsx';
const MAX_ROWS = 501;

const SHEET_NAME = 'Danh sách cơ sở';
const LOOKUP_SHEET_NAME = 'Danh mục';
const INSTRUCTION_SHEET_NAME = 'Hướng dẫn';

class ExcelService {
  private readonly headers: ExcelColumn[] = [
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
    { header: 'Trạng thái hoạt động *', key: 'facilityStatus', width: 24 },
    { header: 'Trạng thái hồ sơ *', key: 'facilityRecordStatus', width: 22 },
  ];

  private readonly wards = ['Dĩ An', 'Tân Đông Hiệp', 'Đông Hòa'];

  private readonly yesNoOptions: LookupOption[] = [
    { label: 'Có', value: 'true' },
    { label: 'Không', value: 'false' },
  ];

  async downloadFacilityTemplate(
    industryGroups: GetIndustryListResponse[],
  ): Promise<void> {
    const workbook = new ExcelJS.Workbook();

    workbook.creator = 'PCCC';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet(SHEET_NAME);
    const lookupSheet = workbook.addWorksheet(LOOKUP_SHEET_NAME);

    lookupSheet.state = 'veryHidden';

    const fields = industryGroups.map((group) => group.field);

    const industries: ExcelIndustryWithField[] = industryGroups.flatMap(
      (group) =>
        group.industries.map((item) => ({
          ...item,
          fieldId: group.field.id,
          fieldCode: group.field.code,
        })),
    );

    this.createLookupData(
      workbook,
      lookupSheet,
      industryGroups,
      fields,
      industries,
    );

    this.createMainWorksheet(worksheet, fields, industries);
    this.createDropdowns(worksheet, industryGroups);
    this.createInstructionsSheet(workbook);

    this.addCommandCenterCodeValidation(worksheet, 2, MAX_ROWS);
    this.addNumberValidations(worksheet);

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer as unknown as BlobPart], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    saveAs(blob, EXCEL_FILE_NAME);
  }

  private createLookupData(
    workbook: ExcelJS.Workbook,
    sheet: ExcelJS.Worksheet,
    industryGroups: GetIndustryListResponse[],
    fields: GetIndustryListResponse['field'][],
    industries: ExcelIndustryWithField[],
  ): void {
    this.addLookupList(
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

    this.addLookupList(
      workbook,
      sheet,
      3,
      'Ward',
      this.wards.map((value) => ({
        label: value,
        value,
      })),
      'WardLabels',
    );

    const appendixIIOptions = [
      FacilityAppendix.APPENDIX_2_GROUP_1,
      FacilityAppendix.APPENDIX_2_GROUP_2,
    ];

    this.addLookupList(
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

    this.addLookupList(
      workbook,
      sheet,
      7,
      'Boolean',
      this.yesNoOptions,
      'YesNoLabels',
    );

    this.addLookupList(
      workbook,
      sheet,
      9,
      'ApprovalStatus',
      (
        Object.values(FireSafetyApprovalStatus) as FireSafetyApprovalStatus[]
      ).map((value) => ({
        label: approvalStatusMap[value],
        value,
      })),
      'ApprovalStatusLabels',
    );

    // K-M: Lĩnh vực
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
      this.addNamedRange(workbook, 'FieldLabels', 'K', fields.length);
    }

    // N-P: Ngành nghề
    sheet.getCell('N1').value = 'Ngành nghề - Label';
    sheet.getCell('O1').value = 'Ngành nghề - ID';
    sheet.getCell('P1').value = 'Lĩnh vực - ID';

    industries.forEach((industry, index) => {
      const row = index + 2;

      sheet.getCell(`N${row}`).value = industry.name;
      sheet.getCell(`O${row}`).value = industry.id;
      sheet.getCell(`P${row}`).value = industry.fieldId;
    });

    // Q-R: Trạng thái hồ sơ
    this.addLookupList(
      workbook,
      sheet,
      17,
      'FacilityRecordStatus',
      Object.entries(facilityRecordStatusMap).map(([value, label]) => ({
        label,
        value,
      })),
      'FacilityRecordStatusLabels',
    );

    // S-T: Trạng thái hoạt động
    this.addLookupList(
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

    // U: Danh sách rỗng cho dropdown phụ thuộc
    sheet.getCell('U1').value = 'Empty';
    sheet.getCell('U2').value = '';

    this.addNamedRange(workbook, 'EmptyLabels', 'U', 1);

    // V trở đi: Danh sách ngành nghề theo từng lĩnh vực
    this.createIndustryNamedRanges(workbook, sheet, industryGroups);
  }

  private addLookupList(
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

      this.addNamedRange(workbook, rangeName, columnLetter, items.length);
    }
  }

  private addCommandCenterCodeValidation(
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

  private addNamedRange(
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

  private createIndustryNamedRanges(
    workbook: ExcelJS.Workbook,
    sheet: ExcelJS.Worksheet,
    industryGroups: GetIndustryListResponse[],
  ): void {
    const startColumn = 22;

    industryGroups.forEach((group, index) => {
      const columnNumber = startColumn + index;
      const columnLetter = sheet.getColumn(columnNumber).letter;
      const rangeName = this.getIndustryRangeName(group.field.code);

      sheet.getCell(1, columnNumber).value = rangeName;

      if (group.industries.length > 0) {
        group.industries.forEach((item, itemIndex) => {
          sheet.getCell(itemIndex + 2, columnNumber).value = item.name;
        });

        this.addNamedRange(
          workbook,
          rangeName,
          columnLetter,
          group.industries.length,
        );
      } else {
        sheet.getCell(2, columnNumber).value = '';

        this.addNamedRange(workbook, rangeName, columnLetter, 1);
      }
    });
  }

  private getIndustryRangeName(fieldCode: string): string {
    const safeCode = fieldCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, '_');

    return `IND_${safeCode}`;
  }

  private createMainWorksheet(
    worksheet: ExcelJS.Worksheet,
    fields: GetIndustryListResponse['field'][],
    industries: ExcelIndustryWithField[],
  ): void {
    worksheet.columns = this.headers.map((item) => ({
      header: item.header,
      key: item.key,
      width: item.width,
    }));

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

      facilityRecordStatus:
        facilityRecordStatusMap[
          Object.keys(
            facilityRecordStatusMap,
          )[0] as keyof typeof facilityRecordStatusMap
        ],
    });

    worksheet.getColumn('C').numFmt = '@';
    worksheet.getColumn('D').numFmt = '@';

    worksheet.getColumn('E').numFmt = '@';
    worksheet.getColumn('F').numFmt = '@';
    worksheet.getColumn('G').numFmt = '@';

    worksheet.getColumn('K').numFmt = '0';
    worksheet.getColumn('S').numFmt = '0';
    worksheet.getColumn('T').numFmt = '#,##0.##';
    worksheet.getColumn('U').numFmt = '#,##0.##';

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
      to: 'W501',
    };
  }

  private createDropdowns(
    worksheet: ExcelJS.Worksheet,
    industryGroups: GetIndustryListResponse[],
  ): void {
    this.addDropdown(worksheet, 'B', 'OwnerTypeLabels');
    this.addDropdown(worksheet, 'I', 'WardLabels');
    this.addDropdown(worksheet, 'K', 'AppendixIILabels');

    // Trung tâm chỉ huy
    this.addDropdown(worksheet, 'E', 'YesNoLabels', true);
    this.addDropdown(worksheet, 'F', 'YesNoLabels', true);
    this.addDropdown(worksheet, 'G', 'YesNoLabels', true);

    // Phụ lục III, VII
    this.addDropdown(worksheet, 'L', 'YesNoLabels');
    this.addDropdown(worksheet, 'M', 'YesNoLabels');

    this.addApprovalStatusDropdown(worksheet);

    // Lĩnh vực
    this.addDropdown(worksheet, 'P', 'FieldLabels');

    // Trạng thái hoạt động
    this.addDropdown(worksheet, 'U', 'FacilityStatusLabels');

    // Trạng thái hồ sơ
    this.addDropdown(worksheet, 'V', 'FacilityRecordStatusLabels');

    this.addDependentIndustryDropdown(worksheet, industryGroups);
  }

  private addApprovalStatusDropdown(worksheet: ExcelJS.Worksheet): void {
    for (let row = 2; row <= MAX_ROWS; row++) {
      worksheet.getCell(`O${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [
          `=INDIRECT(IF($L${row}="Có","ApprovalStatusLabels","EmptyLabels"))`,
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

  private addDropdown(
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

  private addDependentIndustryDropdown(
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

  private addNumberValidations(worksheet: ExcelJS.Worksheet): void {
    const startRow = 2;
    const endRow = MAX_ROWS;

    this.addIntegerValidation(worksheet, 'H', startRow, endRow, {
      min: 1,
      max: 9999,
      errorTitle: 'Năm thành lập không hợp lệ',
      errorMessage: 'Năm thành lập chỉ được nhập số nguyên.',
    });

    this.addIntegerValidation(worksheet, 'P', startRow, endRow, {
      min: 0,
      max: 999,
      errorTitle: 'Số tầng không hợp lệ',
      errorMessage: 'Số tầng chỉ được nhập số nguyên không âm.',
    });

    this.addDecimalValidation(worksheet, 'Q', startRow, endRow, {
      min: 0,
      errorTitle: 'Diện tích không hợp lệ',
      errorMessage: 'Tổng diện tích chỉ được nhập số lớn hơn hoặc bằng 0.',
    });

    this.addDecimalValidation(worksheet, 'R', startRow, endRow, {
      min: 0,
      errorTitle: 'Thể tích không hợp lệ',
      errorMessage: 'Thể tích chỉ được nhập số lớn hơn hoặc bằng 0.',
    });
  }

  private addIntegerValidation(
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

  private addDecimalValidation(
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

  private createInstructionsSheet(workbook: ExcelJS.Workbook): void {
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
        '10. Trạng thái hoạt động và trạng thái hồ sơ phải được chọn trong danh sách dropdown.',
      ],
      [
        '11. Không sửa tên cột, thứ tự cột hoặc xóa các sheet trong file Excel.',
      ],
    ];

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
}

export const excelService = new ExcelService();
