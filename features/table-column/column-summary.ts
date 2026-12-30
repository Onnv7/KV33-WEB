import { defaultFieldMaxLength } from './builtin-fields';
import type {
  ManagedTable,
  ManagedTableColumn,
  TableColumn,
} from './types/table-column.types';

const builtinTypeLabels: Record<ManagedTable, Record<string, string>> = {
  facility: {
    name: 'Chữ ngắn',
    facilityRecordStatus: 'Trạng thái',
    pc07Code: 'Mã số',
    commandCenterCode: 'Mã số',
    streetName: 'Chữ ngắn',
    neighborhood: 'Chữ ngắn',
    ward: 'Droplist',
    field: 'Danh mục',
    industry: 'Danh mục',
    managementOfficer: 'Cán bộ',
  },
  report: {
    facility: 'Cơ sở',
    officer: 'Cán bộ',
    type: 'Danh mục',
    'report-dates': 'Ngày',
    penalty: 'Có/Không',
    postponed: 'Có/Không',
    status: 'Droplist',
  },
  outreach: {
    officer: 'Cán bộ',
    organisation: 'Chữ ngắn',
    ward: 'Droplist',
    date: 'Ngày',
    updated: 'Ngày giờ',
  },
  figures: {
    officer: 'Cán bộ',
  },
  penalty: {
    facility: 'Cơ sở',
    owner: 'Droplist',
    appendix: 'Droplist nhiều mục',
    officer: 'Cán bộ',
    date: 'Ngày',
    updated: 'Ngày giờ',
  },
  schedule: {
    facilityName: 'Cơ sở',
    pc07Code: 'Mã số',
    streetName: 'Chữ ngắn',
    neighborhood: 'Chữ ngắn',
    ward: 'Droplist',
    officer: 'Cán bộ',
    inspectionDate: 'Ngày',
    inspectionType: 'Danh mục',
    status: 'Trạng thái',
    note: 'Đoạn văn',
  },
};

const formatLimit = (value: number) =>
  value.toLocaleString('vi-VN', {
    useGrouping: 'min2',
    maximumFractionDigits: 20,
  });

export function builtinTypeLabel(table: ManagedTable, column: TableColumn) {
  return builtinTypeLabels[table][column.id] ?? '—';
}

export function sourceLabel({ builtin, linkedRole, sourceKey }: TableColumn) {
  if (linkedRole || sourceKey) return 'Từ bảng Cơ sở';
  return builtin ? 'Có sẵn' : 'Tự thêm';
}

export function requiredLabel({ builtin, required, fields }: TableColumn) {
  if (!builtin) return required ? 'Có' : 'Không';
  if (fields.length === 0) return '—';
  const optional = fields.filter((field) => !field.required);
  if (optional.length === 0) return 'Có';
  if (optional.length === fields.length) return 'Không';
  return `Có, trừ ${optional.map(({ label }) => label).join(', ')}`;
}

export function constraintLabels({ builtin, rules, fields }: TableColumn) {
  if (builtin) {
    const labels = fields.flatMap(({ label, maxLength }) =>
      maxLength !== null && maxLength !== defaultFieldMaxLength
        ? [
            `${fields.length > 1 ? `${label}: tối đa` : 'Tối đa'} ${maxLength} ký tự`,
          ]
        : [],
    );
    return fields.some(({ unique }) => unique)
      ? ['Duy nhất', ...labels]
      : labels;
  }
  const { unique, min, max, maxLength } = rules ?? {};
  const labels: string[] = [];
  if (unique) labels.push('Duy nhất');
  if (min !== undefined && max !== undefined)
    labels.push(`Từ ${formatLimit(min)} đến ${formatLimit(max)}`);
  else if (min !== undefined) labels.push(`Từ ${formatLimit(min)} trở lên`);
  else if (max !== undefined) labels.push(`Tối đa ${formatLimit(max)}`);
  if (maxLength !== undefined) labels.push(`Tối đa ${maxLength} ký tự`);
  return labels;
}

export function usageLabel({
  builtin,
  usageCount,
  sourceKey,
}: ManagedTableColumn) {
  if (builtin || sourceKey) return '—';
  return usageCount > 0
    ? `${usageCount.toLocaleString('vi-VN')} dòng`
    : 'Trống';
}
