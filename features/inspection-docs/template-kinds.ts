import type { TemplateKind } from './types';

export const templateKindLabels: Record<TemplateKind, string> = {
  thong_bao: 'Thông báo',
  danh_sach: 'Danh sách',
  quyet_dinh: 'Quyết định',
};

export function isTemplateKind(value: string): value is TemplateKind {
  return Object.hasOwn(templateKindLabels, value);
}
