import type { UseFormReturn } from 'react-hook-form';
import { Check } from 'lucide-react';

import DropList from '../../../../../../../components/ui/drop-list';
import { FieldTitleForm } from '../../../../../../../components/ui/field-title-form';
import { SectionTitleForm } from '../../../../../../../components/ui/section-title-form';
import {
  approvalOptions,
  FireSafetyApprovalStatus,
} from '../../../../../../../lib/constant/enum.constant';
import type {
  FacilityFormInput,
  FacilityFormSchema,
} from '../../../../../../../lib/features/facility/schemas/facility-create.schema';

type FireSafetyApprovalSectionProps = {
  form: UseFormReturn<FacilityFormInput, unknown, FacilityFormSchema>;
  isAppendix3: boolean;
};

export function FireSafetyApprovalSection({
  form,
  isAppendix3,
}: FireSafetyApprovalSectionProps) {
  const {
    watch,
    setValue,
    formState: { errors },
  } = form;

  return (
    <SectionTitleForm
      title="Tình trạng thẩm duyệt, nghiệm thu"
      description="Thông tin về tình trạng thẩm duyệt thiết kế và nghiệm thu về phòng cháy, chữa cháy."
    >
      {isAppendix3 ? (
        <FieldTitleForm
          label="Tình trạng thẩm duyệt, nghiệm thu"
          required
          error={errors.fireSafetyApprovalStatus?.message}
        >
          <DropList
            value={watch('fireSafetyApprovalStatus') ?? ''}
            onChange={(value) =>
              setValue(
                'fireSafetyApprovalStatus',
                value as FireSafetyApprovalStatus,
                {
                  shouldValidate: true,
                  shouldDirty: true,
                },
              )
            }
            options={approvalOptions}
            placeholder="-- Chọn tình trạng --"
          />
        </FieldTitleForm>
      ) : (
        <div className="border-border bg-muted/40 flex items-start gap-3 rounded-lg border px-4 py-3">
          <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-full">
            <Check size={16} className="text-muted-foreground" />
          </div>

          <div>
            <p className="text-foreground text-sm font-medium">Không áp dụng</p>
            <p className="text-muted-foreground mt-1 text-xs">
              Chỉ cơ sở thuộc Phụ lục III mới thực hiện lựa chọn tình trạng thẩm
              duyệt, nghiệm thu. Hiện tại trường này được để trống.
            </p>
          </div>
        </div>
      )}
    </SectionTitleForm>
  );
}
