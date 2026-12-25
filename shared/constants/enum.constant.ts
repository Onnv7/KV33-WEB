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

export enum OwnerType {
  INDIVIDUAL = 'INDIVIDUAL',
  ORGANIZATION = 'ORGANIZATION',
}

export enum FireSafetyApprovalStatus {
  APPROVED_AND_ACCEPTED = 'APPROVED_AND_ACCEPTED',
  APPROVED_NOT_ACCEPTED = 'APPROVED_NOT_ACCEPTED',
  NOT_APPROVED_NOT_ACCEPTED = 'NOT_APPROVED_NOT_ACCEPTED',
}

export enum FacilityAppendix {
  APPENDIX_2_GROUP_1 = 'APPENDIX_2_GROUP_1',
  APPENDIX_2_GROUP_2 = 'APPENDIX_2_GROUP_2',
  APPENDIX_3 = 'APPENDIX_3',
  APPENDIX_7 = 'APPENDIX_7',
}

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

export const facilityAppendixMap: Record<FacilityAppendix, string> = {
  [FacilityAppendix.APPENDIX_2_GROUP_1]: 'Phụ lục II - Nhóm 1',
  [FacilityAppendix.APPENDIX_2_GROUP_2]: 'Phụ lục II - Nhóm 2',
  [FacilityAppendix.APPENDIX_3]: 'Phụ lục III',
  [FacilityAppendix.APPENDIX_7]: 'Phụ lục VII',
};

export const facilityAppendixTones: Record<FacilityAppendix, BadgeTone> = {
  [FacilityAppendix.APPENDIX_2_GROUP_1]: 'sky',
  [FacilityAppendix.APPENDIX_2_GROUP_2]: 'indigo',
  [FacilityAppendix.APPENDIX_3]: 'violet',
  [FacilityAppendix.APPENDIX_7]: 'amber',
};

export const approvalStatusMap: Record<FireSafetyApprovalStatus, string> = {
  [FireSafetyApprovalStatus.NOT_APPROVED_NOT_ACCEPTED]:
    'Chưa thẩm duyệt, chưa nghiệm thu',
  [FireSafetyApprovalStatus.APPROVED_NOT_ACCEPTED]:
    'Đã thẩm duyệt, chưa nghiệm thu',
  [FireSafetyApprovalStatus.APPROVED_AND_ACCEPTED]:
    'Đã thẩm duyệt, đã nghiệm thu',
};

export const approvalStatusTones: Record<FireSafetyApprovalStatus, BadgeTone> =
  {
    [FireSafetyApprovalStatus.NOT_APPROVED_NOT_ACCEPTED]: 'red',
    [FireSafetyApprovalStatus.APPROVED_NOT_ACCEPTED]: 'amber',
    [FireSafetyApprovalStatus.APPROVED_AND_ACCEPTED]: 'emerald',
  };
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

export const ownerTypeMap: Record<OwnerType, string> = {
  [OwnerType.INDIVIDUAL]: 'Cá nhân',
  [OwnerType.ORGANIZATION]: 'Tổ chức',
};

export const ownerTypeTones: Record<OwnerType, BadgeTone> = {
  [OwnerType.INDIVIDUAL]: 'sky',
  [OwnerType.ORGANIZATION]: 'violet',
};
export const ownerOptions = Object.entries(ownerTypeMap).map(
  ([value, label]) => ({
    value,
    label,
  }),
);
export const approvalOptions = Object.entries(approvalStatusMap).map(
  ([value, label]) => ({ value, label }),
);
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
