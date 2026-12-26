import { Building2, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import type { FacilityData } from './view-facility-information-sections';

export function FacilityHeader({
  facility,
  statusLabel,
  address,
}: {
  facility: FacilityData;
  statusLabel: ReactNode;
  address: string;
}) {
  return (
    <div className="border-primary/15 from-primary/[0.10] via-primary/[0.04] relative overflow-hidden rounded-2xl border bg-gradient-to-br to-transparent p-4 sm:p-5">
      <div className="bg-primary/[0.06] absolute -top-10 -right-8 size-40 rounded-full blur-2xl" />

      <div className="relative flex items-start gap-3 sm:gap-4">
        <div className="bg-primary shadow-primary/20 flex size-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg sm:size-14">
          <Building2 size={25} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="border-primary/20 bg-primary/10 text-primary rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase">
              Hồ sơ cơ sở
            </span>

            {statusLabel}
          </div>

          <h2 className="text-foreground text-lg leading-snug font-bold break-words sm:text-xl">
            {facility.name || 'Chưa có tên cơ sở'}
          </h2>

          <div className="text-muted-foreground mt-2 flex items-start gap-1.5 text-xs leading-relaxed">
            <MapPin size={14} className="mt-0.5 shrink-0" />
            <span>{address || 'Chưa cập nhật địa chỉ'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
