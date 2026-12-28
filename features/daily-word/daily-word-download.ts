import type { AxiosResponse } from 'axios';
import { saveAs } from 'file-saver';

function decodeHeader(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function downloadWord(response: AxiosResponse<Blob>, fallback: string) {
  const disposition = String(response.headers['content-disposition'] ?? '');
  const extended = disposition.match(
    /filename\*\s*=\s*UTF-8'[^']*'([^;]+)/i,
  )?.[1];
  const plain = disposition.match(/filename\s*=\s*(?:"([^"]*)"|([^;]+))/i);
  const fileName =
    (extended && decodeHeader(extended.trim())) ||
    plain?.[1] ||
    plain?.[2]?.trim();
  saveAs(response.data, fileName || fallback);
}

export function previewWarnings(response: AxiosResponse<Blob>) {
  const value = decodeHeader(
    String(response.headers['x-daily-word-warnings'] ?? ''),
  ).trim();
  if (!value.startsWith('[')) return value;
  try {
    const warnings: unknown = JSON.parse(value);
    return Array.isArray(warnings) ? warnings.join(' · ') : value;
  } catch {
    return value;
  }
}
