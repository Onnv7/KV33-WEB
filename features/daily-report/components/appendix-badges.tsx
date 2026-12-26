import {
  facilityAppendixTones,
  type FacilityAppendix,
} from '@/shared/constants/enum.constant';
import { Badge } from '@/shared/ui/badge';
import { appendixName } from '../facets';

export function AppendixBadges({ appendices }: { appendices: string[] }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {appendices.length ? (
        appendices.map((id) => (
          <Badge
            key={id}
            tone={facilityAppendixTones[id as FacilityAppendix] ?? 'neutral'}
          >
            {appendixName(id)}
          </Badge>
        ))
      ) : (
        <Badge tone="neutral">Chưa phân loại</Badge>
      )}
    </span>
  );
}
