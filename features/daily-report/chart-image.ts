import type { ChartSeries } from './types/chart.types';

const IMAGE_SCALE = 2;
const PADDING = 16;
const HEADER_HEIGHT = 40;
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

function getSvgDimensions(svg: SVGSVGElement): {
  width: number;
  height: number;
} {
  const viewBox = svg.viewBox.baseVal;
  if (viewBox.width > 0 && viewBox.height > 0) {
    return { width: viewBox.width, height: viewBox.height };
  }
  const rect = svg.getBoundingClientRect();
  return {
    width: Math.max(1, Math.round(rect.width)),
    height: Math.max(1, Math.round(rect.height)),
  };
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Không thể tải ảnh biểu đồ từ SVG'));
    image.src = url;
  });
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Không thể tạo tệp PNG từ canvas'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

export async function downloadChartImage(
  svg: SVGSVGElement,
  title: string,
  legend: ChartSeries[],
  fileName: string,
): Promise<void> {
  const { width, height } = getSvgDimensions(svg);
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  clone.setAttribute('xmlns', SVG_NAMESPACE);

  const serializer = new XMLSerializer();
  const svgMarkup = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgMarkup], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const svgUrl = URL.createObjectURL(svgBlob);

  let image: HTMLImageElement;
  try {
    image = await loadImage(svgUrl);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  const canvasWidth = width + PADDING * 2;
  const chartTop = PADDING + HEADER_HEIGHT + (legend.length ? 20 : 0);
  const canvasHeight = chartTop + height + PADDING;
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth * IMAGE_SCALE;
  canvas.height = canvasHeight * IMAGE_SCALE;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Không thể khởi tạo ngữ cảnh vẽ canvas');
  }

  context.scale(IMAGE_SCALE, IMAGE_SCALE);
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvasWidth, canvasHeight);

  context.font = 'bold 16px sans-serif';
  context.fillStyle = '#0f172a';
  context.textBaseline = 'middle';
  context.fillText(title, PADDING, PADDING + HEADER_HEIGHT / 2);

  context.font = '12px sans-serif';
  let legendX = PADDING;
  for (const { label, color } of legend) {
    context.fillStyle = color;
    context.fillRect(legendX, PADDING + HEADER_HEIGHT + 3, 10, 10);
    context.fillStyle = '#0f172a';
    context.fillText(label, legendX + 16, PADDING + HEADER_HEIGHT + 9);
    legendX += context.measureText(label).width + 36;
  }

  context.drawImage(image, PADDING, chartTop, width, height);

  const pngBlob = await canvasToPngBlob(canvas);
  const pngUrl = URL.createObjectURL(pngBlob);
  try {
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
    link.click();
  } finally {
    URL.revokeObjectURL(pngUrl);
  }
}
