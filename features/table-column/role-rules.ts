import type { TableColumn } from './types/table-column.types';

export const roleRules: Record<NonNullable<TableColumn['role']>, string> = {
  insurance: 'Tính bảo hiểm trong báo cáo',
  ownerType: 'Cột Tổ chức/Cá nhân ở bảng Xử phạt',
  appendix2: 'Quy tắc Phụ lục II và nhóm cơ sở',
  appendix:
    'Quy tắc phụ lục, thống kê ngành nghề theo phụ lục và cột Phụ lục ở bảng Xử phạt',
  approval: 'Quy tắc chỉ áp dụng khi có Phụ lục III',
  facilityStatus: 'Ghi nhận trạng thái cơ sở khi báo cáo kiểm tra',
  outreachAddress: 'Địa chỉ cơ sở trong bảng Tuyên truyền',
};
