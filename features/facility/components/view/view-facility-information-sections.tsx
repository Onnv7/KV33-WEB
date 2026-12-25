import type { ReactNode } from 'react';
import {
  Activity,
  Building2,
  ClipboardList,
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  ShieldCheck,
  CheckCircle2,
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
          label="Năm thành lập"
          value={facility.establishedYear}
          icon={CalendarDays}
        />
      </div>
    </SectionCard>
  );
}

export function FacilityCommandCenterSection({
  facility,
}: {
  facility: FacilityData;
}) {
  return (
    <SectionCard
      title="Thông tin Trung tâm chỉ huy PCCC"
      description="Thông tin mã định danh và tình trạng khai báo, cam kết, lắp đặt thiết bị truyền tin."
      icon={ShieldCheck}
    >
      <div className="space-y-4">
        <InfoItem
          label="Mã trung tâm chỉ huy"
          value={facility.commandCenter?.code}
          icon={Hash}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <InfoItem
            label="Khai báo cơ sở dữ liệu"
            value={
              facility.commandCenter.isDbDeclared === true
                ? 'Đã khai báo'
                : 'Chưa khai báo'
            }
            icon={CheckCircle2}
          />

          <InfoItem
            label="Cam kết truyền tin"
            value={
              facility.commandCenter?.isTransmissionCommitted === undefined
                ? 'Chưa cập nhật'
                : facility.commandCenter.isTransmissionCommitted
                  ? 'Đã cam kết'
                  : 'Chưa cam kết'
            }
            icon={CheckCircle2}
          />

          <InfoItem
            label="Lắp đặt thiết bị truyền tin"
            value={
              facility.commandCenter?.hasInstalledTransmission === undefined
                ? 'Chưa cập nhật'
                : facility.commandCenter.hasInstalledTransmission
                  ? 'Đã lắp đặt'
                  : 'Chưa lắp đặt'
            }
            icon={CheckCircle2}
          />
        </div>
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
