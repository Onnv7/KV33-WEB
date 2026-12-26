import type { ReactNode } from 'react';
import {
  Activity,
  Building2,
  ClipboardList,
  BriefcaseBusiness,
  FileText,
  Hash,
  MapPin,
} from 'lucide-react';
import type { FacilityFormSchema } from '@/features/facility/schemas/facility-create.schema';
import { InfoItem, SectionCard } from './view-facility-presentation';

export type FacilityData = FacilityFormSchema;

export function FacilityInformationSection({
  facility,
  ownerLabel,
  statusLabel,
  facilityStatusLabel,
}: {
  facility: FacilityData;
  ownerLabel: ReactNode;
  statusLabel: ReactNode;
  facilityStatusLabel: ReactNode;
}) {
  return (
    <SectionCard
      title="Thông tin cơ sở"
      description="Thông tin định danh và quản lý hồ sơ cơ sở."
      icon={ClipboardList}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InfoItem label="Tên cơ sở" value={facility.name} icon={Building2} />

        <InfoItem
          label="Loại chủ sở hữu"
          value={ownerLabel}
          icon={BriefcaseBusiness}
        />

        <InfoItem
          label="Trạng thái cơ sở"
          value={facilityStatusLabel}
          icon={Activity}
        />

        <InfoItem
          label="Trạng thái hồ sơ"
          value={statusLabel}
          icon={Activity}
        />

        <InfoItem
          label="Mã hồ sơ PC07"
          value={facility.pc07RecordCode}
          icon={FileText}
        />
        <InfoItem
          label="Mã trung tâm chỉ huy"
          value={facility.commandCenter.code}
          icon={Hash}
        />
      </div>
    </SectionCard>
  );
}

export function FacilityAddressSection({
  facility,
  address,
}: {
  facility: FacilityData;
  address: string;
}) {
  return (
    <SectionCard
      title="Địa chỉ cơ sở"
      description="Thông tin địa chỉ hành chính của cơ sở."
      icon={MapPin}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InfoItem label="Tên đường" value={facility.streetName} />

        <InfoItem label="Khu phố" value={facility.neighborhood} />

        <InfoItem label="Phường" value={facility.ward} />

        <InfoItem label="Địa chỉ đầy đủ" value={address} icon={MapPin} />
      </div>
    </SectionCard>
  );
}
