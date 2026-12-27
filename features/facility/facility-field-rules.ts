import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { defaultFieldMaxLength } from '@/features/table-column/builtin-fields';

export type FacilityFieldKey =
  | 'name'
  | 'pc07RecordCode'
  | 'commandCenterCode'
  | 'streetName'
  | 'neighborhood'
  | 'ward'
  | 'industryId';

export type FacilityFieldRule = {
  required: boolean;
  maxLength: number | null;
};

export type FacilityFieldRules = Record<FacilityFieldKey, FacilityFieldRule>;

const textRule = { required: true, maxLength: defaultFieldMaxLength };
const selectRule = { required: true, maxLength: null };

export const defaultFacilityFieldRules: FacilityFieldRules = {
  name: textRule,
  pc07RecordCode: textRule,
  commandCenterCode: textRule,
  streetName: textRule,
  neighborhood: textRule,
  ward: selectRule,
  industryId: selectRule,
};

export function facilityFieldRules(
  columns: TableColumn[] = [],
): FacilityFieldRules {
  const rules = { ...defaultFacilityFieldRules };
  for (const { key, required, maxLength } of columns.flatMap(
    (column) => column.fields,
  )) {
    if (key in rules) rules[key as FacilityFieldKey] = { required, maxLength };
  }
  return rules;
}
