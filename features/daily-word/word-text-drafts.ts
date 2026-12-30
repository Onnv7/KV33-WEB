import type { TextEdit, TextPath } from './types/daily-word.types';

export type TextDrafts = Record<string, TextEdit>;

export function pathKey(path: TextPath) {
  return path.kind === 'paragraph'
    ? `p${path.body}`
    : `c${path.body}-${path.row}-${path.cell}`;
}

export function changeDraft(drafts: TextDrafts, edit: TextEdit): TextDrafts {
  const next = { ...drafts, [pathKey(edit.path)]: edit };
  if (edit.text === edit.expected) delete next[pathKey(edit.path)];
  return next;
}
