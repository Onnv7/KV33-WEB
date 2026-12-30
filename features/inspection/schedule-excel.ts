import type { CatalogItem } from '@/features/catalog/types/catalog.types';
import type { Officer } from '@/features/account/account.api';
import { isNumeric } from '@/features/table-column/column-types';
import { sourceCellText } from '@/features/table-column/source-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { defaultInspectionType } from './inspection-type';
import { Workbook, type DataValidation } from 'exceljs';
import { styleExportSheet } from '@/shared/excel/excel-export';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';
import { facilitySourceValues } from './facility-source-values';
import {
  officerLabels,
  scheduleFacilityLabels,
  scheduleHeaders,
  scheduleTemplateColumns,
} from './schedule-import';

const templateRows = 500;

function columnLetter(index: number): string {
  const rest = Math.floor((index - 1) / 26);
  return (
    (rest ? columnLetter(rest) : '') +
    String.fromCharCode(65 + ((index - 1) % 26))
  );
}

function inputValidation(
  column: TableColumn,
  choices: string | undefined,
): DataValidation | undefined {
  const base = {
    allowBlank: true,
    showErrorMessage: true,
    error: `Giá trị không hợp lệ cho cột “${column.label}”.`,
  };
  if (choices) return { ...base, type: 'list', formulae: [choices] };
  if (column.type === 'DATE')
    return {
      ...base,
      type: 'date',
      operator: 'greaterThan',
      formulae: [new Date(Date.UTC(1900, 0, 1))],
    };
  if (!isNumeric(column.type)) return;
  const type =
    column.type === 'INTEGER' || column.type === 'MONEY' ? 'whole' : 'decimal';
  const min = column.rules.min ?? (column.type === 'MONEY' ? 0 : -1e15);
  const max = column.rules.max ?? 1e15;
  return { ...base, type, operator: 'between', formulae: [min, max] };
}

export async function buildScheduleTemplate(
  facilities: FacilityItemType[],
  types: readonly CatalogItem[],
  {
    layout = [],
    facilityLayout = [],
    officers,
  }: {
    layout?: TableColumn[];
    facilityLayout?: TableColumn[];
    officers?: readonly Officer[];
  } = {},
) {
  const workbook = new Workbook();
  workbook.calcProperties.fullCalcOnLoad = true;
  const sheet = workbook.addWorksheet('Đăng ký lịch');
  const lookup = workbook.addWorksheet('Danh mục loại kiểm tra', {
    state: 'hidden',
  });
  const list = workbook.addWorksheet('Danh sách cơ sở', { state: 'hidden' });
  const choiceSheet = workbook.addWorksheet('Danh mục lựa chọn', {
    state: 'hidden',
  });
  let choiceCount = 0;
  const addChoices = (name: string, values: string[]) => {
    if (!values.length) return;
    const letter = columnLetter(++choiceCount);
    values.forEach((value, index) => {
      choiceSheet.getCell(letter + (index + 1)).value = value;
    });
    workbook.definedNames.add(
      `'${choiceSheet.name}'!$${letter}$1:$${letter}$${values.length}`,
      name,
    );
    return name;
  };
  const defaultName = defaultInspectionType(types)?.name;
  if (types.length) {
    lookup.addRows(types.map(({ name }) => [name]));
    workbook.definedNames.add(
      "'" + lookup.name + "'!$A$1:$A$" + types.length,
      'InspectionTypeNames',
    );
  }

  const labels = scheduleFacilityLabels(facilities);
  const { sources, inputs } = scheduleTemplateColumns(layout);
  const officerList = officers && officerLabels(officers);
  list.addRow([
    scheduleHeaders.facility,
    scheduleHeaders.facilityId,
    scheduleHeaders.officer,
    ...sources.map(({ header }) => header),
  ]);
  facilities.forEach((facility, index) => {
    const values = facilitySourceValues(facility);
    list.addRow([
      labels[index],
      facility.id,
      officerList?.find(({ id }) => id === facility.managementOfficerId)?.label,
      ...sources.map(({ column }) =>
        sourceCellText(column, facilityLayout, values),
      ),
    ]);
  });
  const lastRow = Math.max(2, facilities.length + 1);
  const listRange = (column: string) =>
    "'" + list.name + "'!$" + column + '$2:$' + column + '$' + lastRow;
  workbook.definedNames.add(listRange('A'), 'FacilityChoices');
  const officerChoices =
    officerList &&
    addChoices(
      'OfficerChoices',
      officerList.map(({ label }) => label),
    );
  const lookupFormula = (row: number, column: string) => {
    const match = `INDEX(${listRange(column)},MATCH($B${row},FacilityChoices,0))`;
    return `IF($B${row}="","",IFERROR(IF(${match}="","",${match}),""))`;
  };

  type Spec = {
    header: string;
    width: number;
    input?: boolean;
    source?: string;
    numFmt?: string;
    validation?: DataValidation;
  };
  const specs: Spec[] = [
    { header: scheduleHeaders.number, width: 7 },
    {
      header: scheduleHeaders.facility,
      width: 52,
      input: true,
      validation: {
        type: 'list',
        allowBlank: true,
        formulae: ['FacilityChoices'],
        showErrorMessage: true,
        error: 'Vui lòng chọn cơ sở trong danh sách.',
      },
    },
    ...sources.map(({ header }, index) => ({
      header,
      width: 26,
      source: columnLetter(index + 4),
    })),
    {
      header: scheduleHeaders.date,
      width: 18,
      input: true,
      numFmt: 'dd/mm/yyyy',
      validation: {
        type: 'date',
        operator: 'greaterThan',
        allowBlank: true,
        formulae: [new Date(Date.UTC(2000, 0, 1))],
        showErrorMessage: true,
        error: 'Vui lòng nhập ngày theo dạng dd/mm/yyyy.',
      },
    },
    ...(officerList
      ? [
          {
            header: scheduleHeaders.officer,
            width: 28,
            input: true,
            source: 'C',
            validation: officerChoices
              ? ({
                  type: 'list',
                  allowBlank: true,
                  formulae: [officerChoices],
                  showErrorMessage: true,
                  error: 'Vui lòng chọn cán bộ trong danh sách.',
                } as DataValidation)
              : undefined,
          },
        ]
      : []),
    {
      header: scheduleHeaders.type,
      width: 24,
      input: true,
      validation: types.length
        ? {
            type: 'list',
            allowBlank: true,
            formulae: ['InspectionTypeNames'],
            showErrorMessage: true,
            error: 'Vui lòng chọn loại kiểm tra trong danh sách.',
          }
        : undefined,
    },
    { header: scheduleHeaders.note, width: 36, input: true },
    ...inputs.map(({ column, header }, index) => {
      const labelsOfColumn =
        column.type === 'BOOLEAN'
          ? ['Có', 'Không']
          : column.type === 'SELECT' || column.type === 'ENUM'
            ? column.options
                .filter((option) => !option.hidden)
                .map((option) => option.label)
            : [];
      return {
        header,
        width: 24,
        input: true,
        numFmt:
          column.type === 'DATE'
            ? 'dd/mm/yyyy'
            : column.type === 'MONEY'
              ? '#,##0'
              : isNumeric(column.type)
                ? undefined
                : '@',
        validation: inputValidation(
          column,
          addChoices(`CustomChoices${index + 1}`, labelsOfColumn),
        ),
      };
    }),
    { header: scheduleHeaders.facilityId, width: 40, source: 'B' },
  ];
  sheet.columns = specs.map(({ width }) => ({ width }));
  sheet.addRow(specs.map(({ header }) => header));
  styleExportSheet(sheet);

  const border = { style: 'thin', color: { argb: 'FFD1D5DB' } } as const;
  for (let number = 2; number <= templateRows + 1; number++) {
    const row = sheet.getRow(number);
    specs.forEach((spec, index) => {
      const cell = row.getCell(index + 1);
      const input = Boolean(spec.input);
      cell.style = {
        alignment: {
          vertical: 'middle',
          horizontal: index === 1 ? 'left' : 'center',
        },
        border: { top: border, left: border, bottom: border, right: border },
        protection: { locked: !input },
        ...(!input
          ? {
              fill: {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFF3F4F6' },
              },
            }
          : {}),
      };
      if (spec.numFmt) cell.numFmt = spec.numFmt;
      if (spec.source)
        cell.value = { formula: lookupFormula(number, spec.source) };
      if (spec.validation) cell.dataValidation = spec.validation;
    });
    row.getCell(1).value = {
      formula: 'IF($B' + number + '="","",ROW()-1)',
    };
  }
  sheet.getColumn(specs.length).hidden = true;
  sheet.autoFilter = {
    from: 'A1',
    to: { row: templateRows + 1, column: specs.length },
  };
  const password = Array.from(crypto.getRandomValues(new Uint32Array(4))).join(
    '-',
  );
  await sheet.protect(password, {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatColumns: true,
    autoFilter: true,
    spinCount: 1000,
  });

  const guide = workbook.addWorksheet('Hướng dẫn');
  guide.getColumn(1).width = 105;
  guide.addRows([
    ['Hướng dẫn đăng ký lịch kiểm tra'],
    [
      '1. Chọn cơ sở ở cột “Cơ sở” (Excel 365 cho phép gõ để tìm trong danh sách). Các cột màu xám tự điền theo cơ sở và đã khóa.',
    ],
    [
      '2. Nhập ngày kiểm tra theo dạng ngày Excel, dd/mm/yyyy. Bỏ trống ngày để bỏ qua.',
    ],
    [
      defaultName
        ? '3. Chọn loại kiểm tra. Ô trống dùng loại mặc định: ' +
          defaultName +
          '. Ghi chú tối đa 1.000 ký tự.'
        : '3. Danh mục chưa có loại kiểm tra đang hiện. Ghi chú tối đa 1.000 ký tự.',
    ],
    [
      '4. Lưu tệp .xlsx tối đa 5 MB, tối đa 500 dòng có ngày. Xem lại các dòng hợp lệ rồi xác nhận nhập.',
    ],
    [
      officerList
        ? 'Cột “Cán bộ kiểm tra” tự điền cán bộ quản lý cơ sở; có thể chọn cán bộ khác. Bỏ trống sẽ dùng cán bộ quản lý.'
        : 'Lịch được đăng ký cho chính tài khoản đang nhập.',
    ],
    [
      'Cột có dấu * là bắt buộc. Cột chọn nhiều giá trị: nhập các lựa chọn, cách nhau bằng dấu chấm phẩy.',
    ],
  ]);
  guide.getRow(1).font = { bold: true, size: 14 };
  return workbook;
}
