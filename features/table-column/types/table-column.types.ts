export type ManagedTable =
  'facility' | 'report' | 'penalty' | 'outreach' | 'figures';

export type ColumnType =
  | 'TEXT'
  | 'LONG_TEXT'
  | 'PHONE'
  | 'EMAIL'
  | 'URL'
  | 'LOCATION'
  | 'INTEGER'
  | 'NUMBER'
  | 'MONEY'
  | 'PERCENT'
  | 'DATE'
  | 'TIME'
  | 'DATETIME'
  | 'ENUM'
  | 'SELECT'
  | 'MULTI_DROPLIST'
  | 'BOOLEAN'
  | 'MULTI_SELECT';

export type ColumnShade =
  'red' | 'orange' | 'amber' | 'green' | 'teal' | 'blue' | 'violet' | 'pink';

export type ColumnColor = 'auto' | ColumnShade;

export type ColumnOption = { id: string; label: string; hidden: boolean };

export type ColumnRules = {
  unique?: boolean;
  min?: number;
  max?: number;
  maxLength?: number;
};

export type ColumnConstraint = 'required' | 'maxLength';

export type ColumnField = {
  key: string;
  label: string;
  required: boolean;
  unique: boolean;
  maxLength: number | null;
  editable: ColumnConstraint[];
};

export type ColumnFieldChange = {
  key: string;
  required?: boolean;
  maxLength?: number | null;
};

export type ColumnGroup = { id: string; name: string };

export type ColumnGroupLayout = { id: string; columnIds: string[] };

export type TableColumn = {
  groupId: string | null;
  id: string;
  builtin: boolean;
  role:
    | 'insurance'
    | 'ownerType'
    | 'appendix2'
    | 'appendix'
    | 'approval'
    | 'facilityStatus'
    | 'outreachAddress'
    | null;
  linkedRole: 'ownerType' | 'appendix2' | 'appendix' | 'facilityStatus' | null;
  label: string;
  type: ColumnType | null;
  required: boolean;
  rules: ColumnRules;
  options: ColumnOption[];
  hidden: boolean;
  locked: boolean;
  fields: ColumnField[];
  color: ColumnColor | null;
  sourceKey: string | null;
};

export type ManagedTableColumn = TableColumn & {
  usageCount: number;
  emptyCount: number;
  usedOptionIds: string[];
};

export type ColumnDraft = {
  label: string;
  type: ColumnType;
  required: boolean;
  rules: ColumnRules;
  options: { id?: string; label: string; hidden: boolean }[];
  groupId?: string | null;
  color?: ColumnColor | null;
  sourceKey?: string;
};

export type ColumnChange = Partial<ColumnDraft> & {
  hidden?: boolean;
  fields?: ColumnFieldChange[];
};

export type CustomValue = string | number | boolean | string[];
export type CustomValues = Record<string, CustomValue>;
export type CustomValueChanges = Record<string, CustomValue | null>;

export type ColumnStatistics = {
  id: string;
  label: string;
  multiple: boolean;
  role: TableColumn['role'];
  rows: { id: string; name: string; count: number }[];
};
