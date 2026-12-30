import { isNumeric } from '@/features/table-column/column-types';
import {
  customDraft,
  parseCustomDraft,
  parseVietnameseNumber,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import type {
  FigureRow,
  FiguresDay,
  FiguresSaveBody,
} from './types/figures.types';

export type FigureEdits = Record<string, CustomDraft>;

export const noEdits: FigureEdits = {};

export type FigureGridRow = {
  saved?: FigureRow;
  officerId: string;
  name: string;
  draft: CustomDraft;
  editable: boolean;
  generatedKeys: string[];
  changed: boolean;
  empty: boolean;
};

const isEmptyDraft = (columns: TableColumn[], draft: CustomDraft) =>
  columns.every(({ id }) => {
    const value = draft[id];
    return Array.isArray(value) ? value.length === 0 : !value?.trim();
  });

const sameDraft = (
  columns: TableColumn[],
  left: CustomDraft,
  right: CustomDraft,
) =>
  columns.every(
    ({ id }) =>
      JSON.stringify(left[id] ?? '') === JSON.stringify(right[id] ?? ''),
  );

export function gridRows(
  data: FiguresDay,
  columns: TableColumn[],
  edits: FigureEdits,
  isAdmin: boolean,
  accountId: string,
): FigureGridRow[] {
  const names = new Map(data.officers.map(({ id, name }) => [id, name]));
  const saved = new Set(data.rows.map(({ officerId }) => officerId));
  const base = [
    ...data.rows.map((row) => ({
      saved: row as FigureRow | undefined,
      officerId: row.officerId,
      name: row.officerName ?? names.get(row.officerId) ?? '',
    })),
    ...data.officers
      .filter(({ id }) => !saved.has(id))
      .map(({ id, name }) => ({
        saved: undefined,
        officerId: id,
        name,
      })),
  ].sort((left, right) => left.name.localeCompare(right.name, 'vi'));
  return base.map(({ saved, officerId, name }) => {
    const own = isAdmin || officerId === accountId;
    const editable = data.canWrite && (saved ? saved.canEdit : own);
    const original = customDraft(columns, saved?.customValues);
    const draft = (editable ? edits[officerId] : undefined) ?? original;
    return {
      saved,
      officerId,
      name,
      draft,
      editable,
      generatedKeys: (saved?.generatedKeys ?? []).filter(
        (id) =>
          JSON.stringify(draft[id] ?? '') ===
          JSON.stringify(original[id] ?? ''),
      ),
      changed: !sameDraft(columns, draft, original),
      empty: isEmptyDraft(columns, draft),
    };
  });
}

export function figuresSaveBody(
  rows: FigureGridRow[],
  columns: TableColumn[],
): { body: FiguresSaveBody; error?: string } {
  const body: FiguresSaveBody = { rows: [], removed: [] };
  for (const row of rows) {
    if (!row.changed) continue;
    if (!row.empty) {
      const { values, error } = parseCustomDraft(columns, row.draft);
      if (error) return { body, error: `${row.name} – ${error}` };
      body.rows.push({ officerId: row.officerId, customValues: values });
    } else if (row.saved) body.removed.push(row.officerId);
  }
  return { body };
}

export function columnTotal(rows: FigureGridRow[], column: TableColumn) {
  if (!isNumeric(column.type)) return null;
  return rows.reduce((total, { draft }) => {
    const value = draft[column.id];
    if (typeof value !== 'string') return total;
    return total + (parseVietnameseNumber(value.trim()) ?? 0);
  }, 0);
}
