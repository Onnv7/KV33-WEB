'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { type FacilityFormSchema } from '@/features/facility/schemas/facility-create.schema';

import { useToast } from '@/shared/toast/use-toast';
import { facilityService } from '@/features/facility/facility.service';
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
  const model = useFacilityForm('update');
  const { handleSubmit, reset } = model.form;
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
  };
}
