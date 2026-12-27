import { z } from 'zod';
import {
  FacilityRecordStatus,
  FacilityStatus,
} from '@/shared/constants/enum.constant';
import type {
  FacilityFieldRule,
  FacilityFieldRules,
} from '../facility-field-rules';

function textField(
  { required, maxLength }: FacilityFieldRule,
  requiredMessage: string,
) {
  return z
    .string()
    .trim()
    .superRefine((value, context) => {
      if (!value) {
        if (required)
          context.addIssue({ code: 'custom', message: requiredMessage });
        return;
      }
      if (maxLength !== null && Array.from(value).length > maxLength)
        context.addIssue({
          code: 'custom',
          message: `Tối đa ${maxLength} ký tự`,
        });
    });
}

function optionalText(rule: FacilityFieldRule, requiredMessage: string) {
  return textField(rule, requiredMessage).transform((value) => value || null);
}

export function createFacilitySchema(rules: FacilityFieldRules) {
  const commandCenterMessage = 'Mã trung tâm chỉ huy phải gồm 13 chữ số';

  return z.object({
    name: textField(rules.name, 'Vui lòng nhập tên cơ sở'),
    facilityStatus: z.enum(FacilityStatus, {
      error: 'Vui lòng chọn trạng thái cơ sở',
    }),
    facilityRecordStatus: z.enum(FacilityRecordStatus, {
      error: 'Vui lòng chọn trạng thái hồ sơ',
    }),

    pc07RecordCode: optionalText(
      rules.pc07RecordCode,
      'Vui lòng nhập mã hồ sơ PC07',
    ),

    commandCenter: z.object({
      code: textField(rules.commandCenterCode, commandCenterMessage)
        .superRefine((value, context) => {
          if (!value) return;
          if (value.length !== 13)
            context.addIssue({
              code: 'custom',
              message: commandCenterMessage,
            });
          if (!/^\d+$/.test(value))
            context.addIssue({
              code: 'custom',
              message: 'Mã trung tâm chỉ huy chỉ được chứa chữ số',
            });
        })
        .transform((value) => value || null),
    }),

    streetName: optionalText(rules.streetName, 'Vui lòng nhập tên đường'),

    neighborhood: optionalText(rules.neighborhood, 'Vui lòng nhập khu phố'),

    ward: optionalText(rules.ward, 'Vui lòng nhập phường'),

    fieldId: optionalText(
      { required: rules.industryId.required, maxLength: null },
      'Vui lòng chọn lĩnh vực',
    ),
    industryId: optionalText(rules.industryId, 'Vui lòng chọn ngành nghề'),
  });
}
type FacilitySchema = ReturnType<typeof createFacilitySchema>;
export type FacilityFormInput = z.input<FacilitySchema>;
export type FacilityFormSchema = z.output<FacilitySchema>;
