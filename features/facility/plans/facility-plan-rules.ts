export const PLAN_IMAGE_LIMIT = 10;
export const PLAN_CAPTION_LIMIT = 100;

export function canManageFacilityPlans(
  mode: 'view' | 'update',
  canUpdateFacility: boolean,
) {
  return mode === 'update' && canUpdateFacility;
}

export function validatePlanFiles(
  files: readonly { type: string }[],
  count: number,
) {
  if (count + files.length > PLAN_IMAGE_LIMIT) {
    return 'Mỗi cơ sở chỉ được lưu tối đa 10 ảnh sơ đồ mặt bằng.';
  }
  if (files.some(({ type }) => type && !type.startsWith('image/'))) {
    return 'Vui lòng chỉ chọn tệp ảnh.';
  }
  return null;
}

export function validatePlanCaption(caption: string) {
  return Array.from(caption).length > PLAN_CAPTION_LIMIT
    ? 'Chú thích không được vượt quá 100 ký tự.'
    : null;
}

export function getPlanImageDimensions(
  width: number,
  height: number,
  maxSide: number,
) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return [
    Math.max(1, Math.round(width * scale)),
    Math.max(1, Math.round(height * scale)),
  ] as const;
}

export function validatePlanImageSizes(imageBytes: number, thumbBytes: number) {
  return imageBytes > 2 * 1024 * 1024 || thumbBytes > 300 * 1024
    ? 'Ảnh sau khi nén vượt quá giới hạn 2 MB cho ảnh lớn hoặc 300 KB cho ảnh thu nhỏ.'
    : null;
}
