'use client';

import {
  changeFacilityDraft,
  facilityFormColumns,
  parseFacilityDraft,
} from '@/features/facility/facility-column-rules';

import { useEffect, useEffectEvent, useState } from 'react';

import { type FacilityFormSchema } from '@/features/facility/schemas/facility-create.schema';

import { useToast } from '@/shared/toast/use-toast';
import { facilityService } from '@/features/facility/facility.service';
import {
  customDraft,
  editableColumns,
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
  const [savedDraft, setSavedDraft] = useState<CustomDraft | null>(null);
  const layout = useTableLayout('facility');
  const model = useFacilityForm('update', layout.data);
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
        setSavedDraft(null);
        setCustomEdits({});
      } catch (error) {
        console.error('Facility operation failed:', error);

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
      setSavedDraft(null);
      setCustomEdits({});

      success({
        title: 'Khôi phục dữ liệu',
        message: 'Đã khôi phục thông tin ban đầu của cơ sở.',
      });
    } catch (error) {
      console.error('Facility operation failed:', error);

      warning({
        title: 'Khôi phục dữ liệu',
        message: 'Không thể khôi phục dữ liệu.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (
    data: FacilityFormSchema,
    closeAfterUpdate: boolean,
  ) => {
    if (layout.loading || !layout.data || layout.error) return;
    const parsed = parseFacilityDraft(layout.data, mergedCustomDraft);
    if (parsed.error) {
      warning({
        title: 'Cập nhật cơ sở',
        message: parsed.error,
      });
      return;
    }
    try {
      setIsUpdating(true);

      await facilityService.updateFacility(
        facilityId,
        batchId,
        data,
        parsed.values,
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
        setSavedDraft(mergedCustomDraft);
      }
    } catch (error) {
      console.error('Facility operation failed:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleInvalid = () => {
    warning({
      title: 'Cập nhật cơ sở',
      message: 'Vui lòng kiểm tra lại các thông tin chưa hợp lệ.',
    });
  };

  const formColumns = facilityFormColumns(layout.data ?? [], mergedCustomDraft);
  const changeCustomDraft = (next: CustomDraft) =>
    setCustomEdits(
      changeFacilityDraft(layout.data ?? [], mergedCustomDraft, next),
    );
  return {
    model,
    dirty:
      model.form.formState.isDirty ||
      JSON.stringify(mergedCustomDraft) !==
        JSON.stringify(
          savedDraft ??
            (layout.data ? customDraft(layout.data, savedCustomValues) : {}),
        ),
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
    formColumns,
    changeCustomDraft,
  };
}
