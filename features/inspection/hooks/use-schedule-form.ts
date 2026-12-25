'use client';

import type { Officer } from '@/features/account/account.api';
import { type FormEvent, useRef, useState } from 'react';
import { SUB_ERROR_CODE_MAP } from '@/shared/errors/error-messages.constant';
import { AppError } from '@/shared/errors/app-error';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';
import {
  buildUpdatePayload,
  inspectionService,
} from '@/features/inspection/inspection.service';
import type {
  InspectionSchedule,
  InspectionType,
  RegistrationBatch,
} from '@/features/inspection/types/inspection.types';

export type RegistrationFormProps = {
  mode: 'create' | 'edit';
  batch: RegistrationBatch | null;
  isAdmin: boolean;
  accountId: string;
  officers: Officer[];
  officersError?: boolean;
  onRetryOfficers?: () => void;
  initialSchedule?: InspectionSchedule;
  onSaved: (date: string, mode: 'create' | 'edit') => void;
  onClose: () => void;
};

export function useScheduleForm({
  mode,
  isAdmin,
  officers,
  initialSchedule,
  onSaved,
  onClose,
}: RegistrationFormProps) {
  const isEdit = mode === 'edit';
  const isReported = isEdit && initialSchedule?.inspectionStatus === 'REPORTED';

  const [selectedFacility, setSelectedFacility] = useState<FacilityItemType>();
  const [facilityId, setFacilityId] = useState(
    initialSchedule?.facility.id ?? '',
  );
  const [officerId, setOfficerId] = useState(
    isEdit ? (initialSchedule?.accountId ?? '') : '',
  );
  const [date, setDate] = useState(initialSchedule?.inspectionDay ?? '');
  const [type, setType] = useState<InspectionType>(
    initialSchedule?.type ?? 'PERIODIC',
  );
  const [note, setNote] = useState(initialSchedule?.registrationNote ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submitInProgress = useRef(false);

  const officerLabel =
    officers.find((officer) => officer.id === officerId)?.fullName ??
    (officerId === initialSchedule?.accountId
      ? initialSchedule?.officerName
      : undefined);

  function getErrorMessage(err: unknown, fallback: string) {
    return (
      (err instanceof AppError
        ? SUB_ERROR_CODE_MAP[err.subErrorCode]
        : undefined) ?? fallback
    );
  }

  function handleFacilitySelect(picked: FacilityItemType) {
    setSelectedFacility(picked);
    setFacilityId(picked.id);
    if (error) setError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitInProgress.current) return;
    if (!facilityId || !date || (isAdmin && !isReported && !officerId)) {
      setError(
        isAdmin && !isReported
          ? 'Vui lòng chọn cán bộ phụ trách, cơ sở và ngày kiểm tra.'
          : 'Vui lòng chọn cơ sở và nhập ngày kiểm tra.',
      );
      return;
    }

    if (isEdit && initialSchedule) {
      const payload = buildUpdatePayload(
        initialSchedule,
        {
          accountId: isAdmin ? officerId : undefined,
          facilityId,
          date,
          type,
          note,
        },
        isAdmin,
      );
      if (Object.keys(payload).length === 0) {
        onClose();
        return;
      }
      submitInProgress.current = true;
      setSaving(true);
      setError('');
      try {
        await inspectionService.update(initialSchedule.id, payload);
        onSaved(date, 'edit');
      } catch (err) {
        setError(
          getErrorMessage(
            err,
            'Không thể cập nhật lịch kiểm tra. Vui lòng thử lại.',
          ),
        );
      } finally {
        submitInProgress.current = false;
        setSaving(false);
      }
      return;
    }

    submitInProgress.current = true;
    setSaving(true);
    setError('');
    try {
      await inspectionService.register({
        type,
        ...(isAdmin ? { accountId: officerId } : {}),
        inspectionRegisterList: [{ facilityId, date, note: note.trim() }],
      });
      onSaved(date, 'create');
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Không thể đăng ký lịch kiểm tra. Vui lòng thử lại.',
        ),
      );
    } finally {
      submitInProgress.current = false;
      setSaving(false);
    }
  }

  return {
    isEdit,
    isReported,
    selectedFacility,
    setSelectedFacility,
    facilityId,
    setFacilityId,
    officerId,
    setOfficerId,
    date,
    setDate,
    type,
    setType,
    note,
    setNote,
    error,
    setError,
    saving,
    submitInProgress,
    officerLabel,
    handleFacilitySelect,
    handleSubmit,
  };
}
