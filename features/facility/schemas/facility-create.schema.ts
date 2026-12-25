import { z } from 'zod';
import {
  OwnerType,
  FireSafetyApprovalStatus,
  FacilityAppendix,
  FacilityRecordStatus,
  FacilityStatus,
} from '@/shared/constants/enum.constant';

const currentYear = new Date().getFullYear();

const commandCenterSelection = z.preprocess(
  (value: boolean | undefined) => value,
  z.boolean(),
);

export const facilitySchema = z
  .object({
    name: z.string().trim().min(1, 'Vui lòng nhập tên cơ sở'),
    facilityStatus: z.enum(FacilityStatus, {
      error: 'Vui lòng chọn trạng thái cơ sở',
    }),
    facilityRecordStatus: z.enum(FacilityRecordStatus, {
      error: 'Vui lòng chọn trạng thái hồ sơ',
    }),
    ownerType: z.enum(OwnerType, {
      error: 'Vui lòng chọn loại chủ sở hữu',
    }),

    pc07RecordCode: z.string().trim().min(1, 'Vui lòng nhập mã hồ sơ PC07'),

    commandCenter: z.object({
      code: z
        .string()
        .trim()
        .length(13, 'Mã trung tâm chỉ huy phải gồm 13 chữ số')
        .regex(/^\d{13}$/, 'Mã trung tâm chỉ huy chỉ được chứa chữ số'),

      isDbDeclared: commandCenterSelection,
      isTransmissionCommitted: commandCenterSelection,
      hasInstalledTransmission: commandCenterSelection,
    }),

    streetName: z.string().trim().min(1, 'Vui lòng nhập tên đường'),

    neighborhood: z.string().trim().min(1, 'Vui lòng nhập khu phố'),

    ward: z.string().trim().min(1, 'Vui lòng nhập phường'),

    establishedYear: z
      .number({ error: 'Vui lòng nhập năm thành lập' })
      .int('Năm thành lập phải là số nguyên')
      .min(1900, 'Năm thành lập không hợp lệ')
      .max(currentYear, 'Năm thành lập không được lớn hơn năm hiện tại'),

    fireSafetyApprovalStatus: z.enum(FireSafetyApprovalStatus).optional(),

    facilityAppendixList: z
      .array(z.enum(FacilityAppendix))
      .min(1, 'Vui lòng chọn phân loại cơ sở')
      .refine(
        (items) =>
          items.includes(FacilityAppendix.APPENDIX_2_GROUP_1) ||
          items.includes(FacilityAppendix.APPENDIX_2_GROUP_2),
        {
          message: 'Vui lòng chọn Phụ lục II - Nhóm 1 hoặc Nhóm 2',
        },
      ),

    numberOfFloors: z
      .number({ error: 'Vui lòng nhập số tầng' })
      .int('Số tầng phải là số nguyên')
      .min(0, 'Số tầng không được nhỏ hơn 0'),

    totalArea: z
      .number({ error: 'Vui lòng nhập tổng diện tích' })
      .positive('Tổng diện tích phải lớn hơn 0'),

    volume: z
      .number({ error: 'Vui lòng nhập thể tích' })
      .positive('Thể tích phải lớn hơn 0'),

    fieldId: z.string().trim().min(1, 'Vui lòng chọn lĩnh vực'),
    industryId: z.string().trim().min(1, 'Vui lòng chọn ngành nghề'),
  })
  .superRefine((data, ctx) => {
    const isAppendix3 = data.facilityAppendixList.includes(
      FacilityAppendix.APPENDIX_3,
    );

    if (isAppendix3 && !data.fireSafetyApprovalStatus) {
      ctx.addIssue({
        code: 'custom',
        path: ['fireSafetyApprovalStatus'],
        message: 'Vui lòng chọn tình trạng thẩm duyệt, nghiệm thu',
      });
    }

    if (!isAppendix3 && data.fireSafetyApprovalStatus !== undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['fireSafetyApprovalStatus'],
        message: 'Trường này không áp dụng cho cơ sở không thuộc Phụ lục III',
      });
    }
  });
export type FacilityFormInput = z.input<typeof facilitySchema>;
export type FacilityFormSchema = z.output<typeof facilitySchema>;
