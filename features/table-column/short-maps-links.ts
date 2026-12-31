import { isShortMapsLink, parseLocation } from './location';
import { tableColumnApi } from './table-column.api';

export async function resolveShortMapsLink(link: string) {
  try {
    return parseLocation(await tableColumnApi.resolveLocation(link.trim()));
  } catch {
    return null;
  }
}

export async function resolveShortMapsLinks(texts: Iterable<string>) {
  const pending = [
    ...new Set([...texts].map((text) => text.trim()).filter(isShortMapsLink)),
  ];
  const resolved = new Map<string, string>();
  for (let start = 0; start < pending.length; start += 4) {
    const batch = pending.slice(start, start + 4);
    const results = await Promise.all(batch.map(resolveShortMapsLink));
    batch.forEach((link, index) => {
      const location = results[index];
      if (location) resolved.set(link, location);
    });
  }
  return resolved;
}
