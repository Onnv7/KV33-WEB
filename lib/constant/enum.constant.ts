export enum Role {
  ADMIN = 'ADMIN_ROLE',
  LEADER = 'LEADER_ROLE',
  DEPUTY = 'DEPUTY_ROLE',
  INSPECTION_OFFICER = 'INSPECTION_OFFICER_ROLE',
  FIREFIGHTING_OFFICER = 'FIREFIGHTING_OFFICER_ROLE',
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

export enum OwnerType {
  INDIVIDUAL = 'INDIVIDUAL',
  ORGANIZATION = 'ORGANIZATION',
}

export enum FireSafetyApprovalStatus {
  APPROVED_AND_ACCEPTED = 'APPROVED_AND_ACCEPTED',
  APPROVED_NOT_ACCEPTED = 'APPROVED_NOT_ACCEPTED',
  NOT_APPROVED_NOT_ACCEPTED = 'NOT_APPROVED_NOT_ACCEPTED',
}

export enum FacilityClassification {
  APPENDIX_2_GROUP_1 = 'APPENDIX_2_GROUP_1',
  APPENDIX_2_GROUP_2 = 'APPENDIX_2_GROUP_2',
  APPENDIX_3 = 'APPENDIX_3',
  APPENDIX_4 = 'APPENDIX_4',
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

export const facilityClassificationMap: Record<FacilityClassification, string> =
  {
    [FacilityClassification.APPENDIX_2_GROUP_1]: 'Phụ lục II - Nhóm 1',
    [FacilityClassification.APPENDIX_2_GROUP_2]: 'Phụ lục II - Nhóm 2',
    [FacilityClassification.APPENDIX_3]: 'Phụ lục III',
    [FacilityClassification.APPENDIX_4]: 'Phụ lục IV',
  };

export const approvalStatusMap: Record<FireSafetyApprovalStatus, string> = {
  [FireSafetyApprovalStatus.NOT_APPROVED_NOT_ACCEPTED]:
    'Chưa thẩm duyệt, chưa nghiệm thu',
  [FireSafetyApprovalStatus.APPROVED_NOT_ACCEPTED]:
    'Đã thẩm duyệt, chưa nghiệm thu',
  [FireSafetyApprovalStatus.APPROVED_AND_ACCEPTED]:
    'Đã thẩm duyệt, đã nghiệm thu',
};
export const facilityRecordStatusMap: Record<FacilityRecordStatus, string> = {
  [FacilityRecordStatus.ACTIVE]: 'Đang hiệu lực',
  [FacilityRecordStatus.ENDED]: 'Đã kết thúc',
  [FacilityRecordStatus.NEW]: 'Mới',
};
export const insuranceStatusMap: Record<'true' | 'false', string> = {
  true: 'Thuộc diện mua bảo hiểm',
  false: 'Không thuộc diện mua bảo hiểm',
};

export const ownerTypeMap: Record<OwnerType, string> = {
  [OwnerType.INDIVIDUAL]: 'Cá nhân',
  [OwnerType.ORGANIZATION]: 'Tổ chức',
};
export const ownerOptions = Object.entries(ownerTypeMap).map(
  ([value, label]) => ({
    value,
    label,
  }),
);
export const facilityRecordStatusOptions = Object.entries(
  facilityRecordStatusMap,
).map(([value, label]) => ({
  value,
  label,
}));
export const approvalOptions = Object.entries(approvalStatusMap).map(
  ([value, label]) => ({ value, label }),
);
export const facilityStatusMap: Record<FacilityStatus, string> = {
  [FacilityStatus.ACTIVE]: 'Đang hoạt động',
  [FacilityStatus.TEMPORARILY_SUSPENDED]: 'Tạm ngưng hoạt động',
  [FacilityStatus.INACTIVE]: 'Ngưng hoạt động',
  [FacilityStatus.DISSOLVED]: 'Giải thể',
};

export const facilityStatusOptions = Object.entries(facilityStatusMap).map(
  ([value, label]) => ({
    value,
    label,
  }),
);
