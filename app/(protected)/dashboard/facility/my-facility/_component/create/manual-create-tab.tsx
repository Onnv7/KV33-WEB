'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, RotateCcw, Save } from 'lucide-react';

import {
  facilitySchema,
  type FacilityFormInput,
  type FacilityFormSchema,
} from '../../../../../../../lib/features/facility/schemas/facility-create.schema';

import DropList from '../../../../../../../components/ui/drop-list';
import {
  ownerTypeMap,
  approvalStatusMap,
  OwnerType,
  FireSafetyApprovalStatus,
  FacilityAppendix,
  facilityAppendixMap,
  facilityRecordStatusMap,
  FacilityRecordStatus,
  approvalOptions,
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

const inputClass = (hasError?: boolean) =>
  `bg-background text-foreground placeholder:text-muted-foreground h-10 w-full rounded-lg border px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 ${
    hasError
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10'
      : 'border-border hover:border-primary/50'
  }`;

type ManualCreateTabProps = {
  batchId: string;
};
export function ManualCreateTab({ batchId }: ManualCreateTabProps) {
  const { success, warning } = useToast();
  const [created, setCreated] = useState(false);
  const [selectedFieldId, setSelectedFieldId] = useState('');

  const { fieldOptions } = useAppData();

  const industryOptions = useIndustryOptions(
    selectedFieldId ? [selectedFieldId] : [],
  );
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FacilityFormInput, unknown, FacilityFormSchema>({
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

  const selectedAppendixList = watch('facilityAppendixList');
  const isAppendix3 = selectedAppendixList.includes(
    FacilityAppendix.APPENDIX_3,
  );
  const onSubmit = async (data: FacilityFormSchema) => {
    const result = await facilityService.createFacility(data, batchId);

    if (result) {
      success({
        title: 'Tạo mới cơ sở',
        message: `Tạo thành công ${data.name}`,
      });
      handleReset();
      setCreated(true);
    } else {
      success({
        title: 'Tạo mới cơ sở',
        message: `Tạo thất bại`,
      });
    }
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
    setCreated(false);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, (e) => {
        console.log('🚀 ~ ManualCreateTab ~ e:', e);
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
            label="Trạng thái hoạt động"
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
              placeholder="-- Chọn trạng thái hoạt động --"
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
      <SectionTitleForm
        title="Thông tin trung tâm chỉ huy"
        description="Thông tin mã định danh, khai báo cơ sở dữ liệu và tình trạng kết nối truyền tin của cơ sở."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

          <FieldTitleForm label="Đã khai báo CSDL trung tâm chỉ huy">
            <DropList
              value={
                watch('commandCenter.isDbDeclared') === true
                  ? 'true'
                  : watch('commandCenter.isDbDeclared') === false
                    ? 'false'
                    : ''
              }
              onChange={(value) =>
                setValue(
                  'commandCenter.isDbDeclared',
                  value === '' ? undefined : value === 'true',
                  { shouldValidate: true, shouldDirty: true },
                )
              }
              options={[
                { value: 'true', label: 'Có' },
                { value: 'false', label: 'Không' },
              ]}
              placeholder="-- Chọn trạng thái --"
            />
          </FieldTitleForm>

          <FieldTitleForm label="Đã cam kết truyền tin">
            <DropList
              value={
                watch('commandCenter.isTransmissionCommitted') === true
                  ? 'true'
                  : watch('commandCenter.isTransmissionCommitted') === false
                    ? 'false'
                    : ''
              }
              onChange={(value) =>
                setValue(
                  'commandCenter.isTransmissionCommitted',
                  value === '' ? undefined : value === 'true',
                  { shouldValidate: true, shouldDirty: true },
                )
              }
              options={[
                { value: 'true', label: 'Có' },
                { value: 'false', label: 'Không' },
              ]}
              placeholder="-- Chọn trạng thái --"
            />
          </FieldTitleForm>

          <FieldTitleForm label="Đã lắp đặt thiết bị truyền tin">
            <DropList
              value={
                watch('commandCenter.hasInstalledTransmission') === true
                  ? 'true'
                  : watch('commandCenter.hasInstalledTransmission') === false
                    ? 'false'
                    : ''
              }
              onChange={(value) =>
                setValue(
                  'commandCenter.hasInstalledTransmission',
                  value === '' ? undefined : value === 'true',
                  { shouldValidate: true, shouldDirty: true },
                )
              }
              options={[
                { value: 'true', label: 'Có' },
                { value: 'false', label: 'Không' },
              ]}
              placeholder="-- Chọn trạng thái --"
            />
          </FieldTitleForm>
        </div>
      </SectionTitleForm>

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
      <SectionTitleForm
        title="Phân loại cơ sở"
        description="Thông tin phân loại theo các phụ lục."
      >
        <FieldTitleForm
          label="Phân loại cơ sở"
          required
          error={errors.facilityAppendixList?.message}
        >
          <div className="space-y-4">
            {/* PHỤ LỤC II - BẮT BUỘC CHỌN 1 */}
            <div className="border-border bg-background rounded-lg border p-3">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-foreground text-sm font-semibold">
                  Phụ lục II
                </span>

                <span className="text-destructive text-xs font-medium">
                  Bắt buộc chọn 1
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  FacilityAppendix.APPENDIX_2_GROUP_1,
                  FacilityAppendix.APPENDIX_2_GROUP_2,
                ].map((appendix) => {
                  const checked = selectedAppendixList.includes(appendix);

                  return (
                    <label
                      key={appendix}
                      className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-3 text-sm transition ${
                        checked
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-border hover:bg-muted text-foreground'
                      }`}
                    >
                      <input
                        type="radio"
                        name="appendixII"
                        checked={checked}
                        onChange={() => {
                          const otherAppendixList = selectedAppendixList.filter(
                            (item) =>
                              item !== FacilityAppendix.APPENDIX_2_GROUP_1 &&
                              item !== FacilityAppendix.APPENDIX_2_GROUP_2,
                          );

                          setValue(
                            'facilityAppendixList',
                            [...otherAppendixList, appendix],
                            {
                              shouldValidate: true,
                              shouldDirty: true,
                            },
                          );
                        }}
                        className="accent-primary size-4"
                      />

                      <span className="font-medium">
                        {facilityAppendixMap[appendix]}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* PHỤ LỤC III, IV - KHÔNG BẮT BUỘC */}
            <div className="border-border bg-background rounded-lg border p-3">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-foreground text-sm font-semibold">
                  Phụ lục III và IV
                </span>

                <span className="text-muted-foreground text-xs">
                  Không bắt buộc
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[FacilityAppendix.APPENDIX_3, FacilityAppendix.APPENDIX_7].map(
                  (appendix) => {
                    const checked = selectedAppendixList.includes(appendix);

                    return (
                      <label
                        key={appendix}
                        className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-3 text-sm transition ${
                          checked
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-border hover:bg-muted text-foreground'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const nextValue = checked
                              ? selectedAppendixList.filter(
                                  (item) => item !== appendix,
                                )
                              : [...selectedAppendixList, appendix];

                            setValue('facilityAppendixList', nextValue, {
                              shouldValidate: true,
                              shouldDirty: true,
                            });

                            // Nếu bỏ Phụ lục III thì xóa tình trạng thẩm duyệt
                            if (
                              appendix === FacilityAppendix.APPENDIX_3 &&
                              checked
                            ) {
                              setValue('fireSafetyApprovalStatus', undefined, {
                                shouldValidate: true,
                                shouldDirty: true,
                              });
                            }
                          }}
                          className="accent-primary size-4"
                        />

                        <span className="font-medium">
                          {facilityAppendixMap[appendix]}
                        </span>
                      </label>
                    );
                  },
                )}
              </div>
            </div>
          </div>
        </FieldTitleForm>
      </SectionTitleForm>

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
              <p className="text-foreground text-sm font-medium">
                Không áp dụng
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                Chỉ cơ sở thuộc Phụ lục III mới thực hiện lựa chọn tình trạng
                thẩm duyệt, nghiệm thu. Hiện tại trường này được để trống.
              </p>
            </div>
          </div>
        )}
      </SectionTitleForm>

      <div className="border-border border-t" />

      {/* Quy mô */}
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
