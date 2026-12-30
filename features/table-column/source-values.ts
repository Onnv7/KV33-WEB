import { customValueText } from './custom-values';
import type { CustomValues, TableColumn } from './types/table-column.types';

export const facilitySourceLabels: Record<string, string> = {
  name: 'Tên cơ sở',
  pc07Code: 'Mã PC07',
  commandCenterCode: 'Mã Trung tâm chỉ huy',
  streetName: 'Số nhà, đường',
  neighborhood: 'Khu phố',
  ward: 'Phường',
  field: 'Lĩnh vực',
  industry: 'Ngành nghề',
  managementOfficer: 'Cán bộ quản lý',
};

export function facilitySources(facilityColumns: TableColumn[]) {
  const builtins = Object.entries(facilitySourceLabels).map(([key, label]) => ({
    key,
    label:
      facilityColumns.find((column) => column.builtin && column.id === key)
        ?.label ?? label,
    type: 'TEXT' as const,
  }));
  const customs = facilityColumns.flatMap((column) =>
    !column.builtin && !column.hidden && column.type
      ? [{ key: column.id, label: column.label, type: column.type }]
      : [],
  );
  return [...builtins, ...customs];
}

export function customSource(
  column: TableColumn,
  facilityColumns: TableColumn[],
) {
  return facilityColumns.find(
    (source) => !source.builtin && source.id === column.sourceKey,
  );
}

export function sourceCellText(
  column: TableColumn,
  facilityColumns: TableColumn[],
  facilityValues: CustomValues | null | undefined,
): string | number {
  const source = customSource(column, facilityColumns);
  if (source) {
    const stored = facilityValues?.[source.id];
    return typeof stored === 'number'
      ? stored
      : customValueText(source, stored);
  }
  if (!column.sourceKey || !(column.sourceKey in facilitySourceLabels))
    return '';
  const value = facilityValues?.[column.sourceKey];
  return typeof value === 'string' ? value : '';
}
