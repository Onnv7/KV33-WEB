export type SourceId = 'inspection' | 'penalty' | 'outreach' | 'figures';

export type FieldType =
  'number' | 'money' | 'text' | 'boolean' | 'date' | 'select' | 'multi';

export type Filter =
  | { fieldId: string; op: 'includes'; optionIds: string[] }
  | { fieldId: string; op: 'isTrue' }
  | { fieldId: string; op: 'isFalse' }
  | { fieldId: string; op: 'nonEmpty' }
  | { fieldId: string; op: 'contains'; text: string };

export type NumberFormat = 'plain' | 'pad2' | 'thousands' | 'money';

export type PlaceholderSource =
  | { kind: 'date'; format: 'report' | 'previous' | 'long' }
  | { kind: 'text'; text: string }
  | { kind: 'count'; source: SourceId; filters: Filter[]; format: NumberFormat }
  | {
      kind: 'sum';
      source: SourceId;
      fieldId: string;
      filters: Filter[];
      format: NumberFormat;
    }
  | {
      kind: 'list';
      source: SourceId;
      filters: Filter[];
      item: string;
      fallbackItem: { whenZero: string; item: string } | null;
      separator: string;
      lastSeparator: string;
      empty: string;
    };

export type TableCell =
  | { kind: 'template'; text: string }
  | { kind: 'mark'; filters: Filter[]; mark: string };

export type TableSource = {
  source: SourceId;
  filters: Filter[];
  sortBy: string[];
  cells: TableCell[];
  whenEmpty: 'remove' | 'keep';
};

export type DailyWordConfig = {
  placeholders: Record<string, PlaceholderSource>;
  tables: Record<string, TableSource>;
};

export type TemplateView = {
  fileName: string;
  uploadedAt: string;
  keys: string[];
  tables: string[];
  config: DailyWordConfig;
  red: boolean;
  dropZeroLines: boolean;
  outputName: string;
  lastAutoRun: string | null;
  hasPrevious: boolean;
  previousUploadedAt: string | null;
};

export type TextPath =
  | { kind: 'paragraph'; body: number }
  | { kind: 'cell'; body: number; row: number; cell: number };

export type TextEdit = { path: TextPath; expected: string; text: string };

export type ReportFile = {
  id: string;
  reportDate: string;
  fileName: string;
  createdAt: string;
  size: number;
  automatic: boolean;
};

export type SourceField = {
  id: string;
  label: string;
  type: FieldType;
  options?: { id: string; label: string }[];
};

export type Source = {
  id: SourceId;
  label: string;
  fields: SourceField[];
};

export type TemplateSettings = Pick<
  TemplateView,
  'config' | 'red' | 'dropZeroLines' | 'outputName'
>;

export type OutlineSegment =
  | { text: string }
  | { key: string; value: string; zero: boolean; configured: boolean };

export type OutlineParagraph = {
  kind: 'paragraph';
  segments: OutlineSegment[];
  dropped: boolean;
  path: TextPath;
  text: string;
  locked: string | null;
};

export type OutlineCell = OutlineSegment[];

export type OutlineTable = {
  kind: 'table';
  key: string | null;
  removed: boolean;
  body: number;
  rows: {
    cells: OutlineCell[];
    generated: boolean;
    row: number | null;
    texts: string[] | null;
    locked: (string | null)[] | null;
  }[];
};

export type OutlineBlock = OutlineParagraph | OutlineTable;

export type Outline = {
  date: string;
  blocks: OutlineBlock[];
  warnings: string[];
  error: string | null;
};
