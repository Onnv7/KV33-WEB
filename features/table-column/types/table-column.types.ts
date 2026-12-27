export type ManagedTable = 'facility' | 'report' | 'penalty';

export type ColumnType =
  | 'TEXT'
  | 'LONG_TEXT'
  | 'PHONE'
  | 'EMAIL'
  | 'URL'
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

export type ColumnOption = { id: string; label: string; hidden: boolean };

export type ColumnRules = {
  unique?: boolean;
  min?: number;
  max?: number;
  maxLength?: number;
};

export type TableColumn = {
  id: string;
  builtin: boolean;
  role: 'insurance' | 'ownerType' | 'appendix' | 'approval' | null;
  linkedRole: 'ownerType' | 'appendix' | null;
  label: string;
  type: ColumnType | null;
  required: boolean;
  rules: ColumnRules;
  options: ColumnOption[];
  hidden: boolean;
  locked: boolean;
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
};

export type ColumnChange = Partial<ColumnDraft> & { hidden?: boolean };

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
