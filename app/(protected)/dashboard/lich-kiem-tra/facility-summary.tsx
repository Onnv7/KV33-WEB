import { Building2 } from 'lucide-react';
import { facilityAppendixMap } from '@/lib/constant/enum.constant';
import type { FacilityItemType } from '@/lib/features/facility/types/facility-response.types';

export function formatFacilityAddress(facility: {
  streetName?: string;
  neighborhood?: string;
  ward?: string;
}) {
  return [facility.streetName, facility.neighborhood, facility.ward]
    .filter(Boolean)
    .join(', ');
}

export function FacilitySummary({ facility }: { facility: FacilityItemType }) {
  const details = [
    { label: 'Mã hồ sơ PC07', value: facility.pc07RecordCode },
    { label: 'Địa chỉ', value: formatFacilityAddress(facility) },
    {
      label: 'Nhóm theo phụ lục',
      value: facility.facilityAppendixList
        ?.map((group) => facilityAppendixMap[group])
        .filter(Boolean)
        .join(', '),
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
