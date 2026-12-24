'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, RotateCcw, Save, X, Building2 } from 'lucide-react';

import {
  facilitySchema,
  type FacilityFormInput,
  type FacilityFormSchema,
} from '../../../../../../../lib/features/facility/schemas/facility-create.schema';

import { Modal } from '../../../../../../../components/ui/modal';
import LoadingOverlay from '../../../../../../../components/ui/loading-overlay';
import DropList from '../../../../../../../components/ui/drop-list';

import {
  OwnerType,
  FacilityAppendix,
  FacilityRecordStatus,
  facilityRecordStatusMap,
  facilityStatusOptions,
  ownerOptions,
  FacilityStatus,
} from '../../../../../../../lib/constant/enum.constant';

import {
  useAppData,
  useIndustryOptions,
} from '../../../../../../../lib/hooks/useContext/app-data/app-data-provider';

import { FieldTitleForm } from '../../../../../../../components/ui/field-title-form';
import { SectionTitleForm } from '../../../../../../../components/ui/section-title-form';
import { useToast } from '../../../../../../../lib/hooks/useContext/toast/use-toast';
import { facilityService } from '../../../../../../../lib/features/facility/facility.service';
import { CommandCenterSection } from '../form/command-center-section';
import { FacilityClassificationSection } from '../form/facility-classification-section';
import { FireSafetyApprovalSection } from '../form/fire-safety-approval-section';
import { FacilityScaleSection } from '../form/facility-scale-section';
import { inputClass } from '../form/facility-input-class';

interface UpdateFacilityModalProps {
  open: boolean;
  onClose: () => void;
  facilityId: string;
  batchId: string;
  isBatchClosed: boolean;
  onUpdated?: () => void;
}

// ======================================================
// COMPONENT
// ======================================================

export function UpdateFacilityModal({
  open,
  onClose,
  facilityId,
  batchId,
  isBatchClosed,
  onUpdated,
}: UpdateFacilityModalProps) {
  const { success, warning } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // ======================================================
  // APP DATA
  // ======================================================

  const { fieldOptions, industryLoading } = useAppData();

  // ======================================================
  // FORM
  // ======================================================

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
      fieldId: '',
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
    formState: { errors, defaultValues },
  } = form;

  // ======================================================
  // WATCH FORM
  // ======================================================

  const selectedFieldId = watch('fieldId') ?? '';

  const selectedIndustryId = watch('industryId');

  // Giá trị đã lưu trên máy chủ, khác với giá trị đang chọn trong form.
  const savedRecordStatus = defaultValues?.facilityRecordStatus;
  const recordStatus = watch('facilityRecordStatus');
  const isEnding =
    savedRecordStatus === FacilityRecordStatus.ACTIVE &&
    recordStatus === FacilityRecordStatus.ENDED;

  const selectedAppendixList = watch('facilityAppendixList') ?? [];

  const isAppendix3 = selectedAppendixList.includes(
    FacilityAppendix.APPENDIX_3,
  );

  // Lọc ngành nghề theo lĩnh vực đang chọn.
  const industryOptions = useIndustryOptions(
    selectedFieldId ? [selectedFieldId] : [],
  );

  // ======================================================
  // LOAD FACILITY DATA
  // ======================================================

  const applyFacilityData = (facility: FacilityFormSchema) => {
    reset({
      name: facility.name ?? '',
      ownerType: facility.ownerType,
      pc07RecordCode: facility.pc07RecordCode ?? '',
      commandCenter: {
        code: facility.commandCenter.code ?? '',
        isDbDeclared: facility.commandCenter.isDbDeclared,
        isTransmissionCommitted:
          facility.commandCenter?.isTransmissionCommitted,
        hasInstalledTransmission:
          facility.commandCenter?.hasInstalledTransmission,
      },
      streetName: facility.streetName ?? '',
      neighborhood: facility.neighborhood ?? '',
      ward: facility.ward ?? '',
      establishedYear: facility.establishedYear ?? new Date().getFullYear(),
      fireSafetyApprovalStatus: facility.fireSafetyApprovalStatus ?? undefined,

      // Trạng thái cơ sở
      facilityStatus: facility.facilityStatus ?? undefined,

      // Trạng thái hồ sơ
      facilityRecordStatus: facility.facilityRecordStatus ?? undefined,

      facilityAppendixList: facility.facilityAppendixList ?? [],
      numberOfFloors: facility.numberOfFloors ?? 0,
      totalArea: facility.totalArea ?? 0,
      volume: facility.volume ?? 0,
      fieldId: facility.fieldId ?? '',
      industryId: facility.industryId ?? '',
    });
  };

  useEffect(() => {
    if (!open || !facilityId) return;

    let isMounted = true;

    const fetchFacility = async () => {
      try {
        setIsLoading(true);

        const facility = await facilityService.getFacility(facilityId, batchId);

        if (!isMounted) return;

        if (!facility) {
          warning({
            title: 'Tải thông tin cơ sở',
            message: 'Không tìm thấy thông tin cơ sở.',
          });

          return;
        }

        applyFacilityData(facility);
      } catch (error) {
        console.error('Lỗi tải thông tin cơ sở:', error);

        if (isMounted) {
          warning({
            title: 'Tải thông tin cơ sở',
            message: 'Không thể tải thông tin cơ sở.',
          });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchFacility();

    return () => {
      isMounted = false;
    };
  }, [open, facilityId, batchId, reset]);

  // ======================================================
  // RESET FORM
  // ======================================================

  const handleReset = async () => {
    try {
      setIsLoading(true);

      const facility = await facilityService.getFacility(facilityId, batchId);

      if (!facility) {
        warning({
          title: 'Khôi phục dữ liệu',
          message: 'Không tìm thấy thông tin cơ sở.',
        });

        return;
      }

      applyFacilityData(facility);

      success({
        title: 'Khôi phục dữ liệu',
        message: 'Đã khôi phục thông tin ban đầu của cơ sở.',
      });
    } catch (error) {
      console.error('Lỗi khôi phục dữ liệu:', error);

      warning({
        title: 'Khôi phục dữ liệu',
        message: 'Không thể khôi phục dữ liệu.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ======================================================
  // UPDATE FACILITY
  // ======================================================

  const handleUpdate = async (
    data: FacilityFormSchema,
    closeAfterUpdate: boolean,
  ) => {
    try {
      setIsUpdating(true);

      await facilityService.updateFacility(facilityId, batchId, data);

      success({
        title: 'Cập nhật cơ sở',
        message: `Cập nhật thành công ${data.name}`,
      });

      onUpdated?.();

      if (closeAfterUpdate) {
        onClose();
      } else {
        applyFacilityData(data);
      }
    } catch (error) {
      // axiosAuth đã hiện thông báo lỗi.
      console.error('Lỗi cập nhật cơ sở:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  // ======================================================
  // INVALID FORM
  // ======================================================

  const handleInvalid = () => {
    warning({
      title: 'Cập nhật cơ sở',
      message: 'Vui lòng kiểm tra lại các thông tin chưa hợp lệ.',
    });
  };

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Chỉnh sửa thông tin cơ sở"
        maxWidth="max-w-5xl"
      >
        <div className="flex min-h-full flex-col">
          {isBatchClosed && (
            <p
              role="note"
              className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
            >
              Đợt này đã đóng. Tên, địa chỉ, quy mô và các thông tin khác của cơ
              sở dùng chung cho mọi đợt, nên thay đổi sẽ áp dụng cho cả đợt hiện
              tại. Trạng thái hồ sơ chỉ đổi được ở đợt mới nhất của cơ sở.
            </p>
          )}
          {/* HEADER INFORMATION */}

          <div className="border-border bg-primary/5 mb-5 flex items-center gap-3 rounded-xl border p-4">
            <div className="bg-primary/10 flex size-11 shrink-0 items-center justify-center rounded-xl">
              <Building2 className="text-primary" size={22} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-muted-foreground text-xs font-medium">
                ĐANG CHỈNH SỬA CƠ SỞ
              </p>

              <p className="text-foreground mt-1 truncate text-sm font-semibold">
                {watch('name') || 'Đang tải thông tin...'}
              </p>

              {/* <p className="text-muted-foreground mt-1 text-xs">
                Mã cơ sở: {facilityId}
              </p> */}
            </div>

            <div className="hidden shrink-0 sm:block">
              <span className="bg-primary/10 text-primary rounded-full px-3 py-1.5 text-xs font-semibold">
                Chỉnh sửa
              </span>
            </div>
          </div>

          <form
            onSubmit={handleSubmit(
              (data) => handleUpdate(data, false),
              handleInvalid,
            )}
            className="space-y-6"
          >
            {/* ================================================= */}
            {/* THÔNG TIN CƠ SỞ */}
            {/* ================================================= */}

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
                    value={watch('ownerType') ?? ''}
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

                <FieldTitleForm label="Trạng thái hồ sơ">
                  <div className="flex items-center gap-2">
                    <input
                      value={
                        recordStatus
                          ? facilityRecordStatusMap[recordStatus]
                          : ''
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

            {/* ================================================= */}
            {/* THÔNG TIN TRUNG TÂM CHỈ HUY */}
            {/* ================================================= */}

            <CommandCenterSection form={form} />

            <div className="border-border border-t" />
            {/* ================================================= */}
            {/* ĐỊA CHỈ */}
            {/* ================================================= */}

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

                <FieldTitleForm
                  label="Phường"
                  required
                  error={errors.ward?.message}
                >
                  <DropList
                    value={watch('ward') ?? ''}
                    onChange={(value) =>
                      setValue('ward', value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    options={[
                      { value: 'Dĩ An', label: 'Dĩ An' },
                      {
                        value: 'Tân Đông Hiệp',
                        label: 'Tân Đông Hiệp',
                      },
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

            {/* ================================================= */}
            {/* PHÂN LOẠI CƠ SỞ */}
            {/* ================================================= */}

            <FacilityClassificationSection
              form={form}
              selectedAppendixList={selectedAppendixList}
            />

            <div className="border-border border-t" />

            {/* ================================================= */}
            {/* LĨNH VỰC VÀ NGÀNH NGHỀ */}
            {/* ================================================= */}

            <SectionTitleForm
              title="Lĩnh vực và ngành nghề hoạt động"
              description="Lựa chọn lĩnh vực hoạt động trước khi xác định ngành nghề tương ứng."
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FieldTitleForm
                  label="Lĩnh vực hoạt động"
                  required
                  error={errors.fieldId?.message}
                >
                  <DropList
                    value={selectedFieldId}
                    onChange={(value) => {
                      setValue('fieldId', value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });

                      // Đổi lĩnh vực thì xóa ngành nghề cũ.
                      setValue('industryId', '', {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    }}
                    options={fieldOptions}
                    placeholder={
                      industryLoading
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
                    value={selectedIndustryId ?? ''}
                    onChange={(value) =>
                      setValue('industryId', value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    options={industryOptions}
                    placeholder={
                      industryLoading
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
            {/* TÌNH TRẠNG THẨM DUYỆT */}
            {/* ================================================= */}

            <FireSafetyApprovalSection form={form} isAppendix3={isAppendix3} />

            <div className="border-border border-t" />

            {/* ================================================= */}
            {/* QUY MÔ CƠ SỞ */}
            {/* ================================================= */}

            <FacilityScaleSection form={form} />

            {/* ================================================= */}
            {/* ACTIONS */}
            {/* ================================================= */}

            <div className="border-border bg-card sticky bottom-0 z-10 -mx-5 mt-6 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={onClose}
                disabled={isUpdating || isLoading}
                className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={15} />
                Đóng
              </button>

              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isUpdating || isLoading}
                  className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw size={15} />
                  Khôi phục
                </button>

                <button
                  type="submit"
                  disabled={isUpdating || isLoading}
                  className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={16} />
                  Cập nhật
                </button>

                <button
                  type="button"
                  disabled={isUpdating || isLoading}
                  onClick={handleSubmit(
                    (data) => handleUpdate(data, true),
                    handleInvalid,
                  )}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Check size={16} />
                  Cập nhật và đóng
                </button>
              </div>
            </div>
          </form>
        </div>
      </Modal>

      <LoadingOverlay
        isLoading={open && (isLoading || isUpdating)}
        text={
          isUpdating ? 'Đang cập nhật cơ sở...' : 'Đang tải thông tin cơ sở...'
        }
      />
    </>
  );
}
