'use client';

import {
  FacilityRecordStatus,
  facilityRecordStatusMap,
} from '@/shared/constants/enum.constant';

import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { inputClass } from '@/shared/ui/form-classes';
import type { FacilityFormModel } from '../../hooks/use-facility-form';
export function FacilityInformationSection({
  model,
}: {
  model: FacilityFormModel;
}) {
  const {
    editing,
    form: {
      register,
      setValue,
      formState: { errors },
    },
    rules,
    recordStatus,
    savedRecordStatus,
    isEnding,
    isReopening,
  } = model;
  const nextRecordStatus =
    savedRecordStatus === FacilityRecordStatus.ACTIVE
      ? FacilityRecordStatus.ENDED
      : FacilityRecordStatus.ACTIVE;
  const canChangeRecordStatus =
    savedRecordStatus === FacilityRecordStatus.ACTIVE ||
    savedRecordStatus === FacilityRecordStatus.ENDED;
  const isChangingRecordStatus = isEnding || isReopening;
  return (
    <SectionTitleForm
      title="Thông tin cơ sở"
      description="Thông tin định danh và quản lý hồ sơ cơ sở."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FieldTitleForm
          label="Tên cơ sở"
          required={rules.name.required}
          error={errors.name?.message}
        >
          <input
            {...register('name')}
            maxLength={rules.name.maxLength ?? undefined}
            className={inputClass(!!errors.name)}
            placeholder="Nhập tên cơ sở"
          />
        </FieldTitleForm>
        {editing ? (
          <FieldTitleForm label="Trạng thái hồ sơ">
            <div className="flex items-center gap-2">
              <input
                value={
                  recordStatus ? facilityRecordStatusMap[recordStatus] : ''
                }
                disabled
                className={inputClass()}
              />
              {canChangeRecordStatus && (
                <button
                  type="button"
                  onClick={() =>
                    setValue(
                      'facilityRecordStatus',
                      isChangingRecordStatus
                        ? savedRecordStatus
                        : nextRecordStatus,
                      { shouldDirty: true },
                    )
                  }
                  className="border-border text-foreground hover:bg-muted h-10 shrink-0 rounded-lg border px-3 text-sm font-medium transition"
                >
                  {isChangingRecordStatus
                    ? 'Hoàn tác'
                    : savedRecordStatus === FacilityRecordStatus.ENDED
                      ? 'Mở lại hồ sơ'
                      : 'Kết thúc hồ sơ'}
                </button>
              )}
            </div>
            {isEnding && (
              <p className="mt-1 text-xs text-red-600">
                Hồ sơ sẽ kết thúc khi bạn lưu.
              </p>
            )}
            {isReopening && (
              <p className="text-primary mt-1 text-xs">
                Hồ sơ sẽ mở lại khi bạn lưu.
              </p>
            )}
          </FieldTitleForm>
        ) : (
          <FieldTitleForm label="Trạng thái hồ sơ">
            <input
              value={facilityRecordStatusMap[FacilityRecordStatus.NEW]}
              disabled
              className={inputClass()}
            />
          </FieldTitleForm>
        )}
        <FieldTitleForm
          label="Mã hồ sơ PC07"
          required={rules.pc07RecordCode.required}
          error={errors.pc07RecordCode?.message}
        >
          <input
            {...register('pc07RecordCode')}
            maxLength={rules.pc07RecordCode.maxLength ?? undefined}
            className={inputClass(!!errors.pc07RecordCode)}
            placeholder="Nhập mã hồ sơ PC07"
          />
        </FieldTitleForm>
        <FieldTitleForm
          label="Mã trung tâm chỉ huy"
          required={rules.commandCenterCode.required}
          error={errors.commandCenter?.code?.message}
        >
          <input
            {...register('commandCenter.code')}
            maxLength={Math.min(13, rules.commandCenterCode.maxLength ?? 13)}
            inputMode="numeric"
            className={inputClass(!!errors.commandCenter?.code)}
            placeholder="Nhập mã gồm 13 chữ số"
          />
        </FieldTitleForm>
      </div>
    </SectionTitleForm>
  );
}
