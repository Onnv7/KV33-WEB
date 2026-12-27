'use client';

import DropList from '@/shared/ui/drop-list';

import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { inputClass } from '@/features/facility/components/form/facility-input-class';
import type { FacilityFormModel } from '../../hooks/use-facility-form';
import { FacilityInformationSection } from './facility-information-section';
export function FacilityFields({ model }: { model: FacilityFormModel }) {
  const {
    editing,
    form,
    rules,
    selectedFieldId,
    setSelectedFieldId,
    selectedIndustryId,
    industryLoading,
    fieldOptions,
    industryOptions,
  } = model;
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;
  const ward = watch('ward') ?? '';
  const industryId = (editing ? selectedIndustryId : watch('industryId')) ?? '';
  const clearable = (
    value: string,
    required: boolean,
    options: { label: string; value: string }[],
  ) =>
    !required && value
      ? [{ label: '-- Bỏ chọn --', value: '' }, ...options]
      : options;
  return (
    <>
      <FacilityInformationSection model={model} />
      <div className="border-border border-t" />

      <SectionTitleForm
        title="Địa chỉ cơ sở"
        description="Thông tin địa chỉ hành chính của cơ sở."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldTitleForm
            label="Tên đường"
            required={rules.streetName.required}
            error={errors.streetName?.message}
          >
            <input
              {...register('streetName')}
              maxLength={rules.streetName.maxLength ?? undefined}
              className={inputClass(!!errors.streetName)}
              placeholder="Nhập tên đường"
            />
          </FieldTitleForm>

          <FieldTitleForm
            label="Khu phố"
            required={rules.neighborhood.required}
            error={errors.neighborhood?.message}
          >
            <input
              {...register('neighborhood')}
              maxLength={rules.neighborhood.maxLength ?? undefined}
              className={inputClass(!!errors.neighborhood)}
              placeholder="Nhập khu phố"
            />
          </FieldTitleForm>

          <FieldTitleForm
            label="Phường"
            required={rules.ward.required}
            error={errors.ward?.message}
          >
            <DropList
              value={ward}
              onChange={(value) =>
                setValue('ward', value, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              options={clearable(ward, rules.ward.required, [
                { value: 'Dĩ An', label: 'Dĩ An' },
                { value: 'Tân Đông Hiệp', label: 'Tân Đông Hiệp' },
                { value: 'Đông Hòa', label: 'Đông Hòa' },
              ])}
              placeholder="Chọn phường"
              className="w-full"
            />
          </FieldTitleForm>
        </div>
      </SectionTitleForm>

      <div className="border-border border-t" />

      <SectionTitleForm
        title="Lĩnh vực và ngành nghề hoạt động"
        description="Lựa chọn lĩnh vực hoạt động trước khi xác định ngành nghề tương ứng."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldTitleForm
            label="Lĩnh vực hoạt động"
            required={rules.industryId.required}
            error={editing ? errors.fieldId?.message : undefined}
          >
            <DropList
              value={selectedFieldId}
              onChange={(value) => {
                if (!editing) setSelectedFieldId(value);
                setValue('fieldId', value, {
                  shouldValidate: true,
                  shouldDirty: true,
                });

                if (editing)
                  setValue('industryId', '', {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
              }}
              options={fieldOptions}
              placeholder={
                editing && industryLoading
                  ? 'Đang tải lĩnh vực...'
                  : '-- Chọn lĩnh vực --'
              }
            />
          </FieldTitleForm>

          <FieldTitleForm
            label="Ngành nghề hoạt động"
            required={rules.industryId.required}
            error={errors.industryId?.message}
          >
            <DropList
              value={industryId}
              onChange={(value) =>
                setValue('industryId', value, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              options={clearable(
                industryId,
                rules.industryId.required,
                industryOptions,
              )}
              placeholder={
                editing && industryLoading
                  ? 'Đang tải ngành nghề...'
                  : !selectedFieldId
                    ? 'Vui lòng chọn lĩnh vực trước'
                    : '-- Chọn ngành nghề --'
              }
            />
          </FieldTitleForm>
        </div>
      </SectionTitleForm>
    </>
  );
}
