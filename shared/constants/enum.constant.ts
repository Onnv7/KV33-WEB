import type { BadgeTone } from '@/shared/ui/badge';

export enum Role {
  ADMIN = 'ADMIN_ROLE',
  LEADER = 'LEADER_ROLE',
  DEPUTY = 'DEPUTY_ROLE',
  INSPECTION_OFFICER = 'INSPECTION_OFFICER_ROLE',
  FIREFIGHTING_OFFICER = 'FIREFIGHTING_OFFICER_ROLE',
}

export const roleLabels: Record<Role, string> = {
  [Role.ADMIN]: 'Quản trị viên',
  [Role.LEADER]: 'Đội trưởng',
  [Role.DEPUTY]: 'Đội phó',
  [Role.INSPECTION_OFFICER]: 'Cán bộ kiểm tra',
  [Role.FIREFIGHTING_OFFICER]: 'Cán bộ PCCC',
};

export const roleTones: Record<Role, BadgeTone> = {
  [Role.ADMIN]: 'violet',
  [Role.LEADER]: 'indigo',
  [Role.DEPUTY]: 'sky',
  [Role.INSPECTION_OFFICER]: 'emerald',
  [Role.FIREFIGHTING_OFFICER]: 'amber',
};

export enum BatchStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
}

export enum FacilityRecordStatus {
  ACTIVE = 'ACTIVE',
  ENDED = 'ENDED',
  NEW = 'NEW',
}

export enum FacilityStatus {
  ACTIVE = 'ACTIVE',
  TEMPORARILY_SUSPENDED = 'TEMPORARILY_SUSPENDED',
  INACTIVE = 'INACTIVE',
  DISSOLVED = 'DISSOLVED',
}

export const facilityRecordStatusMap: Record<FacilityRecordStatus, string> = {
  [FacilityRecordStatus.ACTIVE]: 'Đang hiệu lực',
  [FacilityRecordStatus.ENDED]: 'Đã kết thúc',
  [FacilityRecordStatus.NEW]: 'Mới',
};

export const facilityRecordStatusTones: Record<
  FacilityRecordStatus,
  BadgeTone
> = {
  [FacilityRecordStatus.ACTIVE]: 'cyan',
  [FacilityRecordStatus.ENDED]: 'amber',
  [FacilityRecordStatus.NEW]: 'emerald',
};

export const facilityStatusMap: Record<FacilityStatus, string> = {
  [FacilityStatus.ACTIVE]: 'Đang hoạt động',
  [FacilityStatus.TEMPORARILY_SUSPENDED]: 'Tạm ngưng hoạt động',
  [FacilityStatus.INACTIVE]: 'Ngưng hoạt động',
  [FacilityStatus.DISSOLVED]: 'Giải thể',
};

export const facilityStatusTones: Record<FacilityStatus, BadgeTone> = {
  [FacilityStatus.ACTIVE]: 'cyan',
  [FacilityStatus.TEMPORARILY_SUSPENDED]: 'amber',
  [FacilityStatus.INACTIVE]: 'red',
  [FacilityStatus.DISSOLVED]: 'neutral',
};

export const facilityStatusOptions = Object.entries(facilityStatusMap).map(
  ([value, label]) => ({
    value,
    label,
  }),
);

export const batchStatusMap: Record<BatchStatus, string> = {
  [BatchStatus.OPEN]: 'Đang mở',
  [BatchStatus.CLOSED]: 'Đã đóng',
};

export const batchStatusTones: Record<BatchStatus, BadgeTone> = {
  [BatchStatus.OPEN]: 'emerald',
  [BatchStatus.CLOSED]: 'neutral',
};
