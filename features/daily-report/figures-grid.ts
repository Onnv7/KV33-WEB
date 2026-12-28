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

export type FigureEdit = {
  officerId?: string;
  draft?: CustomDraft;
  removed?: boolean;
};

export type FigureEdits = {
  rows: Record<string, FigureEdit>;
  added: string[];
};

export const noEdits: FigureEdits = { rows: {}, added: [] };

export type FigureGridRow = {
  key: string;
  saved?: FigureRow;
  officerId: string;
  draft: CustomDraft;
  removed: boolean;
  editable: boolean;
  removable: boolean;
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
      key: row.officerId,
      saved: row as FigureRow | undefined,
      officerId: row.officerId,
      name: row.officerName ?? names.get(row.officerId) ?? '',
    })),
    ...data.officers
      .filter(({ id }) => !saved.has(id))
      .map(({ id, name }) => ({
        key: id,
        saved: undefined,
        officerId: id,
        name,
      })),
  ].sort((left, right) => left.name.localeCompare(right.name, 'vi'));
  const added = edits.added.map((key) => ({
    key,
    saved: undefined,
    officerId: '',
  }));
  return [...base, ...added].map(({ key, saved, officerId }) => {
    const own = isAdmin || officerId === accountId;
    const editable = data.canWrite && (saved ? saved.canEdit : own);
    const edit = edits.rows[key];
    const original = customDraft(columns, saved?.customValues);
    const applied = editable ? edit : undefined;
    const draft = applied?.draft ?? original;
    const nextOfficer = applied?.officerId ?? officerId;
    const removed =
      data.canWrite && (!saved || saved.canDelete) && Boolean(edit?.removed);
    return {
      key,
      saved,
      officerId: nextOfficer,
      draft,
      removed,
      editable,
      removable: data.canWrite && (saved ? saved.canDelete : isAdmin),
      changed:
        removed ||
        nextOfficer !== officerId ||
        !sameDraft(columns, draft, original),
      empty: isEmptyDraft(columns, draft),
    };
  });
}

export function figuresSaveBody(
  rows: FigureGridRow[],
  columns: TableColumn[],
  officerName: (id: string) => string,
): { body: FiguresSaveBody; error?: string } {
  const body: FiguresSaveBody = { rows: [], removed: [] };
  const present = new Set(
    rows
      .filter((row) => !row.removed && !(row.changed && row.empty))
      .filter((row) => row.saved || !row.empty)
      .map(({ officerId }) => officerId),
  );
  for (const row of rows) {
    if (!row.changed) continue;
    if (!row.removed && !row.empty) {
      if (!row.officerId)
        return { body, error: 'Vui lòng chọn cán bộ cho dòng đã nhập.' };
      const { values, error } = parseCustomDraft(columns, row.draft);
      if (error)
        return { body, error: `${officerName(row.officerId)} – ${error}` };
      body.rows.push({ officerId: row.officerId, customValues: values });
    }
    if (row.saved && !present.has(row.saved.officerId))
      body.removed.push(row.saved.officerId);
  }
  return { body };
}

export function columnTotal(rows: FigureGridRow[], column: TableColumn) {
  if (!isNumeric(column.type)) return null;
  return rows.reduce((total, { draft, removed }) => {
    const value = draft[column.id];
    if (removed || typeof value !== 'string') return total;
    return total + (parseVietnameseNumber(value.trim()) ?? 0);
  }, 0);
}
