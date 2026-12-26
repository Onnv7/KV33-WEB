'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { type FacilityFormSchema } from '@/features/facility/schemas/facility-create.schema';

import { useToast } from '@/shared/toast/use-toast';
import { facilityService } from '@/features/facility/facility.service';
import {
  customDraft,
  editableColumns,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import type { CustomValues } from '@/features/table-column/types/table-column.types';
import { useFacilityForm, facilityValues } from './use-facility-form';

interface UpdateFacilityModalProps {
  open: boolean;
  onClose: () => void;
  facilityId: string;
  batchId: string;
  isBatchClosed: boolean;
  onUpdated?: () => void;
}

export function useUpdateFacility({
  open,
  onClose,
  facilityId,
  batchId,

  onUpdated,
}: UpdateFacilityModalProps) {
  const { success, warning } = useToast();
  const warnOnLoad = useEffectEvent(warning);

  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [savedCustomValues, setSavedCustomValues] = useState<
    CustomValues | null | undefined
  >(undefined);
  const [customEdits, setCustomEdits] = useState<CustomDraft>({});
  const layout = useTableLayout('facility');
  const model = useFacilityForm('update');
  const { handleSubmit, reset } = model.form;
  const customColumns = layout.data ? editableColumns(layout.data) : [];
  const mergedCustomDraft: CustomDraft = layout.data
    ? { ...customDraft(layout.data, savedCustomValues), ...customEdits }
    : {};
  useEffect(() => {
    if (!open || !facilityId) return;

    let isMounted = true;

    const fetchFacility = async () => {
      try {
        setIsLoading(true);

        const facility = await facilityService.getFacility(facilityId, batchId);

        if (!isMounted) return;

        if (!facility) {
          warnOnLoad({
            title: 'Tải thông tin cơ sở',
            message: 'Không tìm thấy thông tin cơ sở.',
          });

          return;
        }

        reset(facilityValues(facility));
        setSavedCustomValues(facility.customValues);
        setCustomEdits({});
      } catch (error) {
        console.error('Lỗi tải thông tin cơ sở:', error);

        if (isMounted) {
          warnOnLoad({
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

      reset(facilityValues(facility));
      setSavedCustomValues(facility.customValues);
      setCustomEdits({});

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
    let customValues = undefined;
    if (layout.data && customColumns.length > 0) {
      const parsed = parseCustomDraft(layout.data, mergedCustomDraft);
      if (parsed.error) {
        warning({
          title: 'Cập nhật cơ sở',
          message: parsed.error,
        });
        return;
      }
      if (Object.keys(parsed.values).length > 0) {
        customValues = parsed.values;
      }
    }
    try {
      setIsUpdating(true);

      await facilityService.updateFacility(
        facilityId,
        batchId,
        data,
        customValues,
      );

      success({
        title: 'Cập nhật cơ sở',
        message: `Cập nhật thành công ${data.name}`,
      });

      onUpdated?.();

      if (closeAfterUpdate) {
        onClose();
      } else {
        reset(facilityValues(data));
      }
    } catch (error) {
      // axiosAuth already displays the error.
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

  return {
    model,
    handleSubmit,
    watch: model.form.watch,
    isLoading,
    isUpdating,
    handleReset,
    handleUpdate,
    handleInvalid,
    layout,
    customColumns,
    mergedCustomDraft,
    setCustomEdits,
  };
}
