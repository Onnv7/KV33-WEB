'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RotateCcw, Save } from 'lucide-react';

import {
  facilitySchema,
  type FacilityFormInput,
  type FacilityFormSchema,
} from '../../../../../../../lib/features/facility/schemas/facility-create.schema';

import DropList from '../../../../../../../components/ui/drop-list';
import {
  OwnerType,
  FacilityAppendix,
  FacilityRecordStatus,
  facilityRecordStatusOptions,
  ownerOptions,
  facilityStatusOptions,
  FacilityStatus,
} from '../../../../../../../lib/constant/enum.constant';
import {
  useAppData,
  useIndustryOptions,
} from '../../../../../../../lib/hooks/useContext/app-data/app-data-provider';
import { FieldTitleForm } from '../../../../../../../components/ui/field-title-form';
import { SectionTitleForm } from '../../../../../../../components/ui/section-title-form';
import { facilityService } from '../../../../../../../lib/features/facility/facility.service';
import { useToast } from '../../../../../../../lib/hooks/useContext/toast/use-toast';

import { CommandCenterSection } from '../form/command-center-section';
import { FacilityClassificationSection } from '../form/facility-classification-section';
import { FireSafetyApprovalSection } from '../form/fire-safety-approval-section';
import { FacilityScaleSection } from '../form/facility-scale-section';
import { inputClass } from '../form/facility-input-class';

type ManualCreateTabProps = {
  batchId: string;
  onCreated: () => void;
};
export function ManualCreateTab({ batchId, onCreated }: ManualCreateTabProps) {
  const { success, warning } = useToast();
  const [selectedFieldId, setSelectedFieldId] = useState('');

  const { fieldOptions } = useAppData();

  const industryOptions = useIndustryOptions(
    selectedFieldId ? [selectedFieldId] : [],
  );
  const form = useForm<FacilityFormInput, unknown, FacilityFormSchema>({
    resolver: zodResolver(facilitySchema),
    defaultValues: {
      name: '',
      ownerType: '' as OwnerType,
      pc07RecordCode: '',
      commandCenter: {
        code: '',
        isDbDeclared: undefined,
        isTransmissionCommitted: undefined,
        hasInstalledTransmission: undefined,
      },
      streetName: '',
      neighborhood: '',
      ward: '',
      establishedYear: new Date().getFullYear(),
      fireSafetyApprovalStatus: undefined,
      facilityStatus: undefined,
      facilityRecordStatus: undefined,
      facilityAppendixList: [],
      numberOfFloors: 0,
      totalArea: 0,
      volume: 0,
      industryId: '',
    },
    mode: 'onBlur',
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = form;

  const selectedAppendixList = watch('facilityAppendixList');
  const isAppendix3 = selectedAppendixList.includes(
    FacilityAppendix.APPENDIX_3,
  );
  const onSubmit = async (data: FacilityFormSchema) => {
    try {
      await facilityService.createFacility(data, batchId);
    } catch (error) {
      // axiosAuth đã hiện thông báo lỗi; giữ nguyên dữ liệu để người dùng sửa.
      console.error('Lỗi tạo cơ sở:', error);
      return;
    }

    success({
      title: 'Tạo mới cơ sở',
      message: `Tạo thành công ${data.name}`,
    });
    handleReset();
    onCreated();
  };

  const handleReset = () => {
    reset({
      name: '',
      ownerType: '' as OwnerType,
      pc07RecordCode: '',
      commandCenter: {
        code: '',
        isDbDeclared: undefined,
        isTransmissionCommitted: undefined,
        hasInstalledTransmission: undefined,
      },
      streetName: '',
      neighborhood: '',
      ward: '',
      establishedYear: new Date().getFullYear(),
      fireSafetyApprovalStatus: undefined,
      facilityStatus: undefined,
      facilityRecordStatus: undefined,
      facilityAppendixList: [],
      numberOfFloors: 0,
      totalArea: 0,
      volume: 0,
      industryId: '',
    });

    setSelectedFieldId('');
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => {
        warning({
          title: 'Tạo cơ sở mới',
          message: 'Kiểm tra lại thông tin cơ sở cần tạo mới',
        });
      })}
      className="space-y-6"
    >
      {/* Thông tin cơ sở */}
      <SectionTitleForm
        title="Thông tin cơ sở"
        description="Thông tin định danh và quản lý hồ sơ cơ sở."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldTitleForm
            label="Tên cơ sở"
            required
            error={errors.name?.message}
          >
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
              value={watch('ownerType')}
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
          <FieldTitleForm
            label="Trạng thái hồ sơ"
            required
            error={errors.facilityRecordStatus?.message}
          >
            <DropList
              value={watch('facilityRecordStatus')}
              onChange={(value) =>
                setValue(
                  'facilityRecordStatus',
                  value as FacilityRecordStatus,
                  {
                    shouldValidate: true,
                    shouldDirty: true,
                  },
                )
              }
              options={facilityRecordStatusOptions}
              placeholder="-- Chọn trạng thái hồ sơ --"
            />
          </FieldTitleForm>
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
        </div>
      </SectionTitleForm>

      <div className="border-border border-t" />

      {/* THÔNG TIN TRUNG TÂM CHỈ HUY */}
      <CommandCenterSection form={form} />

      <div className="border-border border-t" />

      {/* Địa chỉ */}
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
              value={watch('ward')}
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

      {/* Phân loại và pháp lý */}

      {/* PHÂN LOẠI CƠ SỞ */}
      <FacilityClassificationSection
        form={form}
        selectedAppendixList={selectedAppendixList}
      />

      <div className="border-border border-t" />

      {/* LĨNH VỰC VÀ NGÀNH NGHỀ */}
      <SectionTitleForm
        title="Lĩnh vực và ngành nghề hoạt động"
        description="Lựa chọn lĩnh vực hoạt động trước khi xác định ngành nghề tương ứng."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldTitleForm label="Lĩnh vực hoạt động" required>
            <DropList
              value={selectedFieldId}
              onChange={(value) => {
                setSelectedFieldId(value);
                setValue('fieldId', value, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
              }}
              options={fieldOptions}
              placeholder="-- Chọn lĩnh vực --"
            />
          </FieldTitleForm>

          <FieldTitleForm
            label="Ngành nghề hoạt động"
            required
            error={errors.industryId?.message}
          >
            <DropList
              value={watch('industryId') ?? ''}
              onChange={(value) =>
                setValue('industryId', value, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              options={industryOptions}
              placeholder={
                !selectedFieldId
                  ? 'Vui lòng chọn lĩnh vực trước'
                  : '-- Chọn ngành nghề --'
              }
            />
          </FieldTitleForm>
        </div>
      </SectionTitleForm>

      <div className="border-border border-t" />

      {/* TÌNH TRẠNG THẨM DUYỆT, NGHIỆM THU */}
      <FireSafetyApprovalSection form={form} isAppendix3={isAppendix3} />

      <div className="border-border border-t" />

      {/* Quy mô */}
      <FacilityScaleSection form={form} />

      {/* Actions */}
      <div className="border-border flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleReset}
          className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition"
        >
          <RotateCcw size={15} />
          Làm mới
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={16} />
          Tạo cơ sở
        </button>
      </div>
    </form>
  );
}
