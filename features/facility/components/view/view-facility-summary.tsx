import { Building2, MapPin, Building, Ruler, Layers3 } from 'lucide-react';
import { formatNumber } from './view-facility-presentation';
import type { FacilityData } from './view-facility-information-sections';

export function FacilityHeader({
  facility,
  statusLabel,
  address,
}: {
  facility: FacilityData;
  statusLabel: string;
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

            <span className="border-border bg-background/80 text-foreground rounded-full border px-2.5 py-1 text-xs font-semibold">
              {statusLabel}
            </span>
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

export function FacilityQuickOverview({
  facility,
}: {
  facility: FacilityData;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="border-border bg-card rounded-2xl border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-muted-foreground text-xs font-medium">
            Số tầng
          </span>
          <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
            <Building size={17} />
          </div>
        </div>
        <p className="text-foreground text-2xl font-bold tabular-nums">
          {formatNumber(facility.numberOfFloors)}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">Tầng</p>
      </div>

      <div className="border-border bg-card rounded-2xl border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-muted-foreground text-xs font-medium">
            Tổng diện tích
          </span>
          <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
            <Ruler size={17} />
          </div>
        </div>
        <p className="text-foreground text-2xl font-bold tabular-nums">
          {formatNumber(facility.totalArea)}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">m²</p>
      </div>

      <div className="border-border bg-card rounded-2xl border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-muted-foreground text-xs font-medium">
            Thể tích
          </span>
          <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600">
            <Layers3 size={17} />
          </div>
        </div>
        <p className="text-foreground text-2xl font-bold tabular-nums">
          {formatNumber(facility.volume)}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">m³</p>
      </div>
    </div>
  );
}
