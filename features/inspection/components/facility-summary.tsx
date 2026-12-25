import { Building2 } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import {
  facilityAppendixMap,
  facilityAppendixTones,
} from '@/shared/constants/enum.constant';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';

import { formatFacilityAddress } from '@/features/inspection/facility-address';

export function FacilitySummary({ facility }: { facility: FacilityItemType }) {
  const details = [
    { label: 'Mã hồ sơ PC07', value: facility.pc07RecordCode },
    { label: 'Địa chỉ', value: formatFacilityAddress(facility) },
    {
      label: 'Nhóm theo phụ lục',
      value: facility.facilityAppendixList?.length ? (
        <span className="flex flex-wrap gap-1">
          {facility.facilityAppendixList.map((group) => (
            <Badge key={group} tone={facilityAppendixTones[group]}>
              {facilityAppendixMap[group] ?? group}
            </Badge>
          ))}
        </span>
      ) : undefined,
    },
    {
      label: 'Lĩnh vực / Ngành nghề',
      value: [facility.field?.name, facility.industry?.name]
        .filter(Boolean)
        .join(' / '),
    },
  ];

  return (
    <section
      aria-label="Thông tin cơ sở"
      className="border-border bg-muted rounded-lg border p-3"
    >
      <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
        <Building2 className="text-primary shrink-0" size={16} aria-hidden />
        <span className="min-w-0 wrap-anywhere">{facility.name}</span>
      </h3>
      <dl className="mt-2 grid gap-x-3 gap-y-2 text-sm sm:grid-cols-2">
        {details.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="text-foreground mt-0.5 wrap-anywhere">
              {value || '—'}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
