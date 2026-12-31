import { facilityRoleColumn } from '../facility-column-rules';
import { readBoolean } from './excel-row';
import type { TableColumn } from '@/features/table-column/types/table-column.types';

export const normalizeHeader = (value: unknown) =>
  String(value ?? '')
    .trim()
    .replace(/\s*\*\s*$/, '')
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('vi');

const legacyHeaders = {
  status: 'Trạng thái cơ sở',
  owner: 'Loại chủ sở hữu',
  group: 'Phụ lục II',
  group1: 'Phụ lục II - Nhóm 1',
  group2: 'Phụ lục II - Nhóm 2',
  third: 'Thuộc Phụ lục III?',
  seventh: 'Thuộc Phụ lục VII?',
  approval: 'Tình trạng thẩm duyệt, nghiệm thu',
};

const legacyOptions: Record<string, string> = {
  [normalizeHeader('Đang hoạt động')]: 'ACTIVE',
  [normalizeHeader('Tạm ngưng hoạt động')]: 'TEMPORARILY_SUSPENDED',
  [normalizeHeader('Ngưng hoạt động')]: 'INACTIVE',
  [normalizeHeader('Giải thể')]: 'DISSOLVED',
  [normalizeHeader('Tổ chức')]: 'ORGANIZATION',
  [normalizeHeader('Cá nhân')]: 'INDIVIDUAL',
  [normalizeHeader('Phụ lục II - Nhóm 1')]: 'APPENDIX_2_GROUP_1',
  [normalizeHeader('Phụ lục II - Nhóm 2')]: 'APPENDIX_2_GROUP_2',
  [normalizeHeader('Chưa thẩm duyệt, chưa nghiệm thu')]:
    'NOT_APPROVED_NOT_ACCEPTED',
  [normalizeHeader('Đã thẩm duyệt, chưa nghiệm thu')]: 'APPROVED_NOT_ACCEPTED',
  [normalizeHeader('Đã thẩm duyệt, đã nghiệm thu')]: 'APPROVED_AND_ACCEPTED',
};

export function legacyHeaderIndexes(headers: unknown[]) {
  return new Map(
    Object.entries(legacyHeaders).flatMap(([key, label]) => {
      const positions = headers.flatMap((value, index) =>
        normalizeHeader(value) === normalizeHeader(label) ? [index] : [],
      );
      if (positions.length > 1)
        throw new Error(`Tiêu đề cột "${label}" bị lặp.`);
      return positions.length ? [[key, positions[0]] as const] : [];
    }),
  );
}

export function mergeLegacyCells(
  cells: unknown[],
  columns: TableColumn[],
  matches: Map<string, number>,
  legacy: Map<string, number>,
) {
  const result = [...cells];
  const headers = new Map(matches);
  const errors: string[] = [];
  const read = (key: string) =>
    legacy.has(key) ? String(cells[legacy.get(key)!] ?? '').trim() : '';
  const legacyKeys = {
    facilityStatus: 'status',
    ownerType: 'owner',
    appendix2: 'group',
    appendix: 'appendix',
    approval: 'approval',
  } as const;
  for (const role of [
    'facilityStatus',
    'ownerType',
    'appendix2',
    'appendix',
    'approval',
  ] as const) {
    const column = facilityRoleColumn(columns, role);
    if (!column || matches.has(column.id)) continue;
    const key = legacyKeys[role];
    if (
      role === 'appendix'
        ? !['third', 'seventh'].some((key) => legacy.has(key))
        : role === 'appendix2'
          ? !['group', 'group1', 'group2'].some((key) => legacy.has(key))
          : !legacy.has(key)
    )
      continue;
    let value = read(key);
    if (role === 'appendix2') {
      const oldGroup = read('group');
      const selected = (['group1', 'group2'] as const).flatMap((key, index) => {
        const text = read(key);
        const checked = readBoolean(text);
        if (checked)
          return [index === 0 ? 'APPENDIX_2_GROUP_1' : 'APPENDIX_2_GROUP_2'];
        if (text && checked === undefined)
          errors.push(`${legacyHeaders[key]}: vui lòng chọn Có hoặc Không.`);
        return [];
      });
      const oldGroupId = legacyOptions[normalizeHeader(oldGroup)];
      if (oldGroupId) selected.push(oldGroupId);
      if (selected.length > 1)
        errors.push(`${column.label}: chỉ được chọn một nhóm Phụ lục II.`);
      value = selected[0] ?? '';
    } else if (role === 'appendix') {
      const ids: string[] = [];
      for (const [key, id] of [
        ['third', 'APPENDIX_3'],
        ['seventh', 'APPENDIX_7'],
      ]) {
        const text = read(key);
        const selected = readBoolean(text);
        if (selected) ids.push(id);
        else if (text && selected === undefined)
          errors.push(
            `${legacyHeaders[key as 'third' | 'seventh']}: phải chọn Có hoặc Không.`,
          );
      }
      value = ids.join('; ');
    } else if (column.type === 'SELECT' || column.type === 'ENUM') {
      value = legacyOptions[normalizeHeader(value)] ?? value;
    }
    headers.set(column.id, result.length);
    result.push(value);
  }
  return { cells: result, headers, errors };
}
