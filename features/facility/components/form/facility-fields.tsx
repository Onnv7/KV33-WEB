'use client';

import DropList from '@/shared/ui/drop-list';

import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { CommandCenterSection } from '@/features/facility/components/form/command-center-section';
import { FacilityClassificationSection } from '@/features/facility/components/form/facility-classification-section';
import { FireSafetyApprovalSection } from '@/features/facility/components/form/fire-safety-approval-section';
import { FacilityScaleSection } from '@/features/facility/components/form/facility-scale-section';
import { inputClass } from '@/features/facility/components/form/facility-input-class';
import type { FacilityFormModel } from '../../hooks/use-facility-form';
import { FacilityInformationSection } from './facility-information-section';
export function FacilityFields({ model }: { model: FacilityFormModel }) {
  const {
    editing,
    form,
    selectedFieldId,
    setSelectedFieldId,
    selectedIndustryId,
    industryLoading,
    fieldOptions,
    industryOptions,
    selectedAppendixList,
    isAppendix3,
  } = model;
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;
  return (
    <>
      <FacilityInformationSection model={model} />
      <div className="border-border border-t" />

      <CommandCenterSection form={form} />

      <div className="border-border border-t" />

      <SectionTitleForm
        title="Địa chỉ và thông tin thành lập"
        description="Thông tin địa chỉ hành chính của cơ sở."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldTitleForm
            label="Tên đường"
            required
            error={errors.streetName?.message}
          >
            <input
              {...register('streetName')}
              className={inputClass(!!errors.streetName)}
              placeholder="Nhập tên đường"
            />
          </FieldTitleForm>

          <FieldTitleForm
            label="Khu phố"
            required
            error={errors.neighborhood?.message}
          >
            <input
              {...register('neighborhood')}
              className={inputClass(!!errors.neighborhood)}
              placeholder="Nhập khu phố"
            />
          </FieldTitleForm>

          <FieldTitleForm label="Phường" required error={errors.ward?.message}>
            <DropList
              value={editing ? (watch('ward') ?? '') : watch('ward')}
              onChange={(value) =>
                setValue('ward', value, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              options={[
                { value: 'Dĩ An', label: 'Dĩ An' },
                { value: 'Tân Đông Hiệp', label: 'Tân Đông Hiệp' },
                { value: 'Đông Hòa', label: 'Đông Hòa' },
              ]}
              placeholder="Chọn phường"
              className="w-full"
            />
          </FieldTitleForm>

          <FieldTitleForm
            label="Năm thành lập"
            required
            error={errors.establishedYear?.message}
          >
            <input
              type="number"
              {...register('establishedYear', {
                valueAsNumber: true,
              })}
              className={inputClass(!!errors.establishedYear)}
              placeholder="Nhập năm thành lập"
            />
          </FieldTitleForm>
        </div>
      </SectionTitleForm>

      <div className="border-border border-t" />


      <FacilityClassificationSection
        form={form}
        selectedAppendixList={selectedAppendixList}
      />

      <div className="border-border border-t" />

      <SectionTitleForm
        title="Lĩnh vực và ngành nghề hoạt động"
        description="Lựa chọn lĩnh vực hoạt động trước khi xác định ngành nghề tương ứng."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldTitleForm
            label="Lĩnh vực hoạt động"
            required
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

                // Clear the previous industry when the field changes.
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
            required
            error={errors.industryId?.message}
          >
            <DropList
              value={
                editing
                  ? (selectedIndustryId ?? '')
                  : (watch('industryId') ?? '')
              }
              onChange={(value) =>
                setValue('industryId', value, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              options={industryOptions}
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

      <div className="border-border border-t" />

      {/* ================================================= */}
      {/* ================================================= */}

      <FireSafetyApprovalSection form={form} isAppendix3={isAppendix3} />

      <div className="border-border border-t" />
      <FacilityScaleSection form={form} />
    </>
  );
}
