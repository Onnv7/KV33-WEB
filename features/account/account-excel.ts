import { Workbook, type Worksheet } from 'exceljs';
import { Role, roleLabels } from '@/shared/constants/enum.constant';
import {
  downloadExcelWorkbook,
  styleExportSheet,
} from '@/shared/excel/excel-export';
import { accountApi, type Account, type ImportAccountRow } from './account.api';
import { RANK_SUGGESTIONS } from '@/features/profile/ranks';

export const MAX_IMPORT_ROWS = 500;

const columns = [
  { key: 'username', header: 'Tên đăng nhập', width: 22 },
  { key: 'lastName', header: 'Họ', width: 24 },
  { key: 'firstName', header: 'Tên', width: 16 },
  { key: 'email', header: 'Email', width: 30 },
  { key: 'phoneNumber', header: 'Số điện thoại', width: 18 },
  { key: 'birthDate', header: 'Ngày sinh', width: 16 },
  { key: 'rank', header: 'Cấp bậc', width: 16 },
  { key: 'role', header: 'Vai trò', width: 22 },
] as const;

type ColumnKey = (typeof columns)[number]['key'];

export type ParsedAccountRow = {
  number: number;
  values: Record<ColumnKey, string>;
  data: ImportAccountRow;
  error?: string;
};

export class AccountFileError extends Error {}

function addAccountSheet(workbook: Workbook) {
  const sheet = workbook.addWorksheet('Tài khoản');
  sheet.columns = columns.map(({ header, width }) => ({
    header,
    width,
    style: { numFmt: '@' },
  }));
  return sheet;
}

function formatBirthDate(value: string | null) {
  return value ? value.slice(0, 10).split('-').reverse().join('/') : '';
}

export async function downloadAccountWorkbook(accounts: Account[]) {
  const workbook = new Workbook();
  const sheet = addAccountSheet(workbook);
  for (const account of accounts)
    sheet.addRow([
      account.username,
      account.lastName ?? '',
      account.firstName ?? '',
      account.email ?? '',
      account.phoneNumber ?? '',
      formatBirthDate(account.birthDate),
      account.rank ?? '',
      account.role ? roleLabels[account.role] : '',
    ]);
  styleExportSheet(sheet);
  const now = new Date();
  const date = [now.getDate(), now.getMonth() + 1, now.getFullYear()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
  await downloadExcelWorkbook(workbook, `tai-khoan-${date}.xlsx`);
}

export async function downloadAccountTemplate() {
  const workbook = new Workbook();
  const sheet = addAccountSheet(workbook);
  styleExportSheet(sheet);
  const guide = workbook.addWorksheet('Giá trị hợp lệ');
  guide.columns = [
    { header: 'Vai trò', width: 24 },
    { header: 'Cấp bậc', width: 18 },
  ];
  const roles = Object.values(roleLabels);
  const lines = Math.max(roles.length, RANK_SUGGESTIONS.length);
  for (let index = 0; index < lines; index++)
    guide.addRow([roles[index] ?? null, RANK_SUGGESTIONS[index] ?? null]);
  workbook.definedNames.add(
    `'Giá trị hợp lệ'!$A$2:$A$${roles.length + 1}`,
    'AccountRoles',
  );
  workbook.definedNames.add(
    `'Giá trị hợp lệ'!$B$2:$B$${RANK_SUGGESTIONS.length + 1}`,
    'AccountRanks',
  );
  guide.getCell('C1').value = 'Ghi chú';
  guide.getColumn(3).width = 100;
  guide.getCell('C2').value =
    'Mật khẩu mặc định của tài khoản mới là mật khẩu mặc định của hệ thống; người dùng phải đổi khi đăng nhập lần đầu.';
  const roleColumn = columns.findIndex(({ key }) => key === 'role') + 1;
  const rankColumn = columns.findIndex(({ key }) => key === 'rank') + 1;
  for (let row = 2; row <= 501; row++) {
    sheet.getCell(row, rankColumn).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: ['AccountRanks'],
      showErrorMessage: true,
      errorTitle: 'Cấp bậc không hợp lệ',
      error: 'Chọn cấp bậc trong danh sách.',
    };
    sheet.getCell(row, roleColumn).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: ['AccountRoles'],
      showErrorMessage: true,
    };
  }
  styleExportSheet(guide);
  await downloadExcelWorkbook(workbook, 'mau-nhap-tai-khoan.xlsx');
}

export async function loadAllAccounts(filters: {
  keyword: string;
  role: string;
  status: string;
}) {
  const list = await accountApi.listAll(filters);
  const accounts: Account[] = [];
  for (let start = 0; start < list.length; start += 8)
    accounts.push(
      ...(await Promise.all(
        list.slice(start, start + 8).map((item) => accountApi.get(item.id)),
      )),
    );
  return accounts;
}

const normalize = (value: string) =>
  value.normalize('NFC').trim().toLocaleLowerCase('vi');

function findByLabel<T extends string>(
  labels: Record<T, string>,
  label: string,
) {
  return (Object.keys(labels) as T[]).find(
    (key) => normalize(labels[key]) === normalize(label),
  );
}

function parseDate(value: unknown, text: string) {
  if (value instanceof Date)
    return Number.isNaN(value.getTime())
      ? undefined
      : value.toISOString().slice(0, 10);
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (!match) return undefined;
  const [, day, month, year] = match;
  const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso)
    ? iso
    : undefined;
}

function headerPositions(sheet: Worksheet) {
  const positions = new Map<ColumnKey, number>();
  sheet.getRow(1).eachCell((cell, number) => {
    const column = columns.find(
      ({ header }) => normalize(header) === normalize(cell.text),
    );
    if (column) positions.set(column.key, number);
  });
  if (!positions.has('username'))
    throw new AccountFileError(
      'Không tìm thấy cột “Tên đăng nhập”. Vui lòng dùng file mẫu.',
    );
  return positions;
}

export async function parseAccountFile(file: File) {
  if (!file.name.toLowerCase().endsWith('.xlsx') || file.size > 5 * 1024 * 1024)
    throw new AccountFileError('Vui lòng chọn tệp .xlsx không quá 5 MB.');
  const workbook = new Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());
  const sheet = workbook.worksheets[0];
  if (!sheet) throw new AccountFileError('Tệp Excel không có dữ liệu.');
  const positions = headerPositions(sheet);
  const rows: ParsedAccountRow[] = [];
  sheet.eachRow((row, number) => {
    if (number === 1) return;
    const values = Object.fromEntries(
      columns.map(({ key }) => {
        const position = positions.get(key);
        return [key, position ? row.getCell(position).text.trim() : ''];
      }),
    ) as Record<ColumnKey, string>;
    if (Object.values(values).every((value) => !value)) return;
    const errors: string[] = [];
    const data: ImportAccountRow = { username: values.username };
    if (!values.username) errors.push('Thiếu tên đăng nhập');
    if (values.lastName) data.lastName = values.lastName;
    if (values.firstName) data.firstName = values.firstName;
    if (values.email) data.email = values.email;
    if (values.phoneNumber) data.phoneNumber = values.phoneNumber;
    if (values.birthDate) {
      const position = positions.get('birthDate')!;
      const iso = parseDate(row.getCell(position).value, values.birthDate);
      if (iso) {
        data.birthDate = iso;
        values.birthDate = formatBirthDate(iso);
      } else errors.push('Ngày sinh không hợp lệ (dd/mm/yyyy)');
    }
    if (values.rank) {
      const rank = RANK_SUGGESTIONS.find(
        (item) => normalize(item) === normalize(values.rank),
      );
      if (rank) {
        data.rank = rank;
        values.rank = rank;
      } else errors.push('Cấp bậc không hợp lệ');
    }
    if (values.role) {
      const role =
        findByLabel<Role>(roleLabels, values.role) ??
        Object.values(Role).find(
          (value) => normalize(value) === normalize(values.role),
        );
      if (role) data.role = role;
      else errors.push('Vai trò không hợp lệ');
    }
    rows.push({
      number,
      values,
      data,
      error: errors.join('; ') || undefined,
    });
  });
  if (!rows.length)
    throw new AccountFileError('Tệp không có dòng dữ liệu nào.');
  if (rows.length > MAX_IMPORT_ROWS)
    throw new AccountFileError(
      `Mỗi lần chỉ nhập tối đa ${MAX_IMPORT_ROWS} dòng.`,
    );
  const usernames = rows.map((row) => normalize(row.values.username));
  return rows.map((row, index) =>
    usernames[index] &&
    usernames.indexOf(usernames[index]) !==
      usernames.lastIndexOf(usernames[index])
      ? { ...row, error: 'Trùng tên đăng nhập trong tệp' }
      : row,
  );
}
