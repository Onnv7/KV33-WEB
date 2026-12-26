'use client';

import DropList from '@/shared/ui/drop-list';

import {
  OwnerType,
  FacilityRecordStatus,
  facilityRecordStatusMap,
  facilityStatusOptions,
  ownerOptions,
  FacilityStatus,
} from '@/shared/constants/enum.constant';

import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { inputClass } from '@/features/facility/components/form/facility-input-class';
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
      watch,
      setValue,
      formState: { errors },
    },
    recordStatus,
    savedRecordStatus,
    isEnding,
  } = model;
  return (
    <SectionTitleForm
      title="Thông tin cơ sở"
      description="Thông tin định danh và quản lý hồ sơ cơ sở."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FieldTitleForm label="Tên cơ sở" required error={errors.name?.message}>
          <input
            {...register('name')}
            className={inputClass(!!errors.name)}
            placeholder="Nhập tên cơ sở"
          />
        </FieldTitleForm>
        <FieldTitleForm
          label="Loại chủ sở hữu"
          required
          error={errors.ownerType?.message}
        >
          <DropList
            value={editing ? (watch('ownerType') ?? '') : watch('ownerType')}
            onChange={(value) =>
              setValue('ownerType', value as OwnerType, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            options={ownerOptions}
            placeholder="-- Chọn loại chủ sở hữu --"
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
                className={`${inputClass()} opacity-70`}
              />
              {savedRecordStatus === FacilityRecordStatus.ACTIVE && (
                <button
                  type="button"
                  onClick={() =>
                    setValue(
                      'facilityRecordStatus',
                      isEnding
                        ? FacilityRecordStatus.ACTIVE
                        : FacilityRecordStatus.ENDED,
                      { shouldDirty: true },
                    )
                  }
                  className="border-border text-foreground hover:bg-muted h-10 shrink-0 rounded-lg border px-3 text-sm font-medium transition"
                >
                  {isEnding ? 'Hoàn tác' : 'Kết thúc hồ sơ'}
                </button>
              )}
            </div>
            {isEnding && (
              <p className="mt-1 text-xs text-red-600">
                Hồ sơ sẽ kết thúc khi bạn lưu và không thể mở lại.
              </p>
            )}
          </FieldTitleForm>
        ) : (
          <FieldTitleForm label="Trạng thái hồ sơ">
            <input
              value={facilityRecordStatusMap[FacilityRecordStatus.NEW]}
              disabled
              className={`${inputClass()} opacity-70`}
            />
          </FieldTitleForm>
        )}
        <FieldTitleForm
          label="Trạng thái cơ sở"
          required
          error={errors.facilityStatus?.message}
        >
          <DropList
            value={watch('facilityStatus') ?? ''}
            onChange={(value) =>
              setValue('facilityStatus', value as FacilityStatus, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            options={facilityStatusOptions}
            placeholder="-- Chọn trạng thái cơ sở --"
          />
        </FieldTitleForm>
        <FieldTitleForm
          label="Mã hồ sơ PC07"
          required
          error={errors.pc07RecordCode?.message}
        >
          <input
            {...register('pc07RecordCode')}
            className={inputClass(!!errors.pc07RecordCode)}
            placeholder="Nhập mã hồ sơ PC07"
          />
        </FieldTitleForm>
        <FieldTitleForm
          label="Mã trung tâm chỉ huy"
          required
          error={errors.commandCenter?.code?.message}
        >
          <input
            {...register('commandCenter.code')}
            maxLength={13}
            inputMode="numeric"
            className={inputClass(!!errors.commandCenter?.code)}
            placeholder="Nhập mã gồm 13 chữ số"
          />
        </FieldTitleForm>
      </div>
    </SectionTitleForm>
  );
}
