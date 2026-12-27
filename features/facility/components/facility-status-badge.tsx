import { facilityStatusTone } from '@/shared/constants/enum.constant';
import { Badge } from '@/shared/ui/badge';
import type { FacilityStatusValue } from '../types/facility.types';

export function FacilityStatusBadge({
  status,
}: {
  status: FacilityStatusValue | null | undefined;
}) {
  if (!status) return '—';
  return <Badge tone={facilityStatusTone(status.id)}>{status.label}</Badge>;
}
