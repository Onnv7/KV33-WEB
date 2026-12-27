import { z } from 'zod';
import {
  FacilityRecordStatus,
  FacilityStatus,
} from '@/shared/constants/enum.constant';

export const facilitySchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên cơ sở'),
  facilityStatus: z.enum(FacilityStatus, {
    error: 'Vui lòng chọn trạng thái cơ sở',
  }),
  facilityRecordStatus: z.enum(FacilityRecordStatus, {
    error: 'Vui lòng chọn trạng thái hồ sơ',
  }),

  pc07RecordCode: z.string().trim().min(1, 'Vui lòng nhập mã hồ sơ PC07'),

  commandCenter: z.object({
    code: z
      .string()
      .trim()
      .length(13, 'Mã trung tâm chỉ huy phải gồm 13 chữ số')
      .regex(/^\d{13}$/, 'Mã trung tâm chỉ huy chỉ được chứa chữ số'),
  }),

  streetName: z.string().trim().min(1, 'Vui lòng nhập tên đường'),

  neighborhood: z.string().trim().min(1, 'Vui lòng nhập khu phố'),

  ward: z.string().trim().min(1, 'Vui lòng nhập phường'),

  fieldId: z.string().trim().min(1, 'Vui lòng chọn lĩnh vực'),
  industryId: z.string().trim().min(1, 'Vui lòng chọn ngành nghề'),
});
export type FacilityFormInput = z.input<typeof facilitySchema>;
export type FacilityFormSchema = z.output<typeof facilitySchema>;
