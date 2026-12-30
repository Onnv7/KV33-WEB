import { FacilityRoleValues } from '@/features/facility/components/facility-role-values';
import { Building2 } from 'lucide-react';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';

import { formatFacilityAddress } from '@/features/inspection/facility-address';

export function FacilitySummary({ facility }: { facility: FacilityItemType }) {
  const details = [
    { label: 'Mã PC07', value: facility.pc07RecordCode },
    { label: 'Mã TTCH', value: facility.commandCenter?.code },
    {
      label: 'Địa chỉ (số nhà đường, khu phố, phường)',
      value: formatFacilityAddress(facility),
      wide: true,
    },
    {
      label: 'Lĩnh vực / Ngành nghề',
      value: [facility.field?.name, facility.industry?.name]
        .filter(Boolean)
        .join(' / '),
    },
    { label: 'Cán bộ quản lý', value: facility.managementOfficer },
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
      <FacilityRoleValues values={facility.customValues} />
      <dl className="mt-2 grid gap-x-3 gap-y-2 text-sm sm:grid-cols-2">
        {details.map(({ label, value, wide }) => (
          <div
            key={label}
            className={wide ? 'min-w-0 sm:col-span-2' : 'min-w-0'}
          >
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
