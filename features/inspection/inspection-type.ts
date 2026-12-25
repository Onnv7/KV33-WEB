import type { CatalogItem } from '@/features/catalog/types/catalog.types';

import type { BadgeTone } from '@/shared/ui/badge';

const catalogTones = ['cyan', 'emerald', 'amber', 'indigo', 'neutral'] as const;

export function inspectionTypeTone(id: string): BadgeTone {
  if (id === 'PERIODIC') return 'sky';
  if (id === 'UNSCHEDULED') return 'violet';
  let hash = 0;
  for (const character of id) {
    hash = (Math.imul(hash, 31) + character.charCodeAt(0)) >>> 0;
  }
  return catalogTones[hash % catalogTones.length];
}

export function defaultInspectionType(items: readonly CatalogItem[]) {
  return items.find(({ id }) => id === 'PERIODIC') ?? items[0];
}
