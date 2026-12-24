import type { UseFormReturn } from 'react-hook-form';

import { FieldTitleForm } from '../../../../../../../components/ui/field-title-form';
import { SectionTitleForm } from '../../../../../../../components/ui/section-title-form';
import type {
  FacilityFormInput,
  FacilityFormSchema,
} from '../../../../../../../lib/features/facility/schemas/facility-create.schema';
import { inputClass } from './facility-input-class';

type FacilityScaleSectionProps = {
  form: UseFormReturn<FacilityFormInput, unknown, FacilityFormSchema>;
};

export function FacilityScaleSection({ form }: FacilityScaleSectionProps) {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <SectionTitleForm
      title="Quy mô cơ sở"
      description="Thông tin về số tầng, diện tích và thể tích."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <FieldTitleForm
          label="Số tầng"
          required
          error={errors.numberOfFloors?.message}
        >
          <input
            type="number"
            min={0}
            {...register('numberOfFloors', {
              valueAsNumber: true,
            })}
            className={inputClass(!!errors.numberOfFloors)}
            placeholder="0"
          />
        </FieldTitleForm>

        <FieldTitleForm
          label="Tổng diện tích (m²)"
          required
          error={errors.totalArea?.message}
        >
          <input
            type="number"
            min={0}
            step="any"
            {...register('totalArea', {
              valueAsNumber: true,
            })}
            className={inputClass(!!errors.totalArea)}
            placeholder="Nhập diện tích"
          />
        </FieldTitleForm>

        <FieldTitleForm
          label="Thể tích (m³)"
          required
          error={errors.volume?.message}
        >
          <input
            type="number"
            min={0}
            step="any"
            {...register('volume', {
              valueAsNumber: true,
            })}
            className={inputClass(!!errors.volume)}
            placeholder="Nhập thể tích"
          />
        </FieldTitleForm>
      </div>
    </SectionTitleForm>
  );
}
