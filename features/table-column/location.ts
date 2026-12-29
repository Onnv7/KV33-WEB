const PAIR_PATTERN =
  /^(-?\d{1,2}(?:\.\d+)?)\s*(?:,|;|\s)\s*(-?\d{1,3}(?:\.\d+)?)$/;
const PLACE_COORD_PATTERN = /!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/;
const VIEWPORT_COORD_PATTERN = /@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/;
const SHORT_MAPS_PATTERN = /(?:^|\/\/)(?:maps\.app\.goo\.gl|goo\.gl\/maps)\b/i;
const QUERY_KEYS = ['q', 'query', 'll', 'destination'] as const;

export const SHORT_MAPS_ERROR =
  'Link rút gọn không đọc được tọa độ, hãy mở link rồi copy lại link đầy đủ';

function formatPair(latRaw: string, lngRaw: string): string | null {
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  const normalizedLat = lat === 0 ? 0 : lat;
  const normalizedLng = lng === 0 ? 0 : lng;
  return `${normalizedLat.toFixed(6)},${normalizedLng.toFixed(6)}`;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parsePair(text: string): string | null {
  const match = PAIR_PATTERN.exec(text.trim());
  return match ? formatPair(match[1], match[2]) : null;
}

export function isShortMapsLink(input: string): boolean {
  return SHORT_MAPS_PATTERN.test(input.trim());
}

export function parseLocation(input: string): string | null {
  const text = input.trim();
  if (!text || isShortMapsLink(text)) return null;

  const direct = parsePair(text);
  if (direct) return direct;

  const decoded = safeDecode(text);
  const placeMatch =
    PLACE_COORD_PATTERN.exec(text) ?? PLACE_COORD_PATTERN.exec(decoded);
  if (placeMatch) {
    const result = formatPair(placeMatch[1], placeMatch[2]);
    if (result) return result;
  }

  const viewportMatch =
    VIEWPORT_COORD_PATTERN.exec(text) ?? VIEWPORT_COORD_PATTERN.exec(decoded);
  if (viewportMatch) {
    const result = formatPair(viewportMatch[1], viewportMatch[2]);
    if (result) return result;
  }

  if (URL.canParse(text)) {
    const url = new URL(text);
    for (const key of QUERY_KEYS) {
      const value = url.searchParams.get(key);
      if (!value) continue;
      const result = parsePair(safeDecode(value));
      if (result) return result;
    }
  }

  return null;
}

export function mapsUrl(value: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(value)}`;
}
