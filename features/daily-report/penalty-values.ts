import type { PenaltyFields } from './types/penalty.types';

export type PenaltyDraft = Record<keyof PenaltyFields, string>;

const maxFineMillions = 999_999_999;
const maxCount = 1_000_000;

export function fineText(millions: number) {
  return `${Math.round(millions * 1_000_000).toLocaleString('vi-VN')} đ`;
}

export function penaltyDraft(penalty?: PenaltyFields | null): PenaltyDraft {
  return {
    shortcomingCount: String(penalty?.shortcomingCount ?? 0),
    violationCount: String(penalty?.violationCount ?? 0),
    fineMillions: String(penalty?.fineMillions ?? 0).replace('.', ','),
  };
}

function parseCount(text: string) {
  return /^\d+$/.test(text.trim()) ? Number(text) : NaN;
}

export function parseFineMillions(text: string) {
  const value = text.trim().replace(',', '.');
  return /^\d+(\.\d{1,3})?$/.test(value) ? Number(value) : NaN;
}

export function parsePenalty(
  draft: PenaltyDraft,
): { fields: PenaltyFields } | { error: string } {
  const fields = {
    shortcomingCount: parseCount(draft.shortcomingCount),
    violationCount: parseCount(draft.violationCount),
    fineMillions: parseFineMillions(draft.fineMillions),
  };
  if (!(fields.shortcomingCount <= maxCount))
    return { error: 'Số tồn tại, thiếu sót phải là số nguyên không âm.' };
  if (!(fields.violationCount <= maxCount))
    return { error: 'Số hành vi vi phạm phải là số nguyên không âm.' };
  if (!(fields.fineMillions <= maxFineMillions))
    return {
      error: 'Số tiền phạt nhập theo triệu đồng, tối đa 3 số lẻ, ví dụ 12,5.',
    };
  if (fields.fineMillions > 0 && fields.violationCount === 0)
    return { error: 'Có tiền phạt thì phải có ít nhất 1 hành vi vi phạm.' };
  if (!fields.shortcomingCount && !fields.violationCount)
    return { error: 'Nhập ít nhất một tồn tại, thiếu sót hoặc hành vi.' };
  return { fields };
}
