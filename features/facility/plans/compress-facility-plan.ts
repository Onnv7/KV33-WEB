import {
  getPlanImageDimensions,
  validatePlanImageSizes,
} from './facility-plan-rules';

function encodeJpeg(bitmap: ImageBitmap, maxSide: number, quality: number) {
  const [width, height] = getPlanImageDimensions(
    bitmap.width,
    bitmap.height,
    maxSide,
  );
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { alpha: false });

  if (!context) throw new Error('Không thể tạo ảnh sơ đồ mặt bằng.');

  context.fillStyle = '#fff';
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob?.type === 'image/jpeg') {
          resolve(blob);
        } else {
          reject(new Error('Không thể nén ảnh sơ đồ mặt bằng.'));
        }
      },
      'image/jpeg',
      quality,
    );
  });
}

export async function compressFacilityPlan(file: File) {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  }).catch(() => {
    throw new Error('Không thể đọc định dạng ảnh này.');
  });

  try {
    const image = await encodeJpeg(bitmap, 1600, 0.75);
    const thumb = await encodeJpeg(bitmap, 320, 0.7);
    const error = validatePlanImageSizes(image.size, thumb.size);
    if (error) throw new Error(error);
    return { image, thumb };
  } finally {
    bitmap.close();
  }
}
