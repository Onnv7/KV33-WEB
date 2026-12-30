'use client';

import { useCatalog } from '@/features/catalog/hooks/use-catalog';
import { defaultInspectionType } from '../inspection-type';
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
  RegistrationBatch,
} from '@/features/inspection/types/inspection.types';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import {
  customDraft,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';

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
  const types = useCatalog('inspection-types');
  const [selectedTypeId, setTypeId] = useState(initialSchedule?.type.id);
  const visibleTypes = types.data ?? [];
  const originalType = initialSchedule?.type;
  const availableTypes =
    originalType && !visibleTypes.some(({ id }) => id === originalType.id)
      ? [...visibleTypes, originalType]
      : visibleTypes;
  const typeId =
    selectedTypeId ?? defaultInspectionType(visibleTypes)?.id ?? '';
  const typeOptions = availableTypes.map(({ id, name }) => ({
    value: id,
    label: name,
  }));
  const [note, setNote] = useState(initialSchedule?.registrationNote ?? '');
  const [error, setError] = useState('');
  const layout = useTableLayout('schedule');
  const [customEdits, setCustomEdits] = useState<CustomDraft>({});
  const initialDraft = customDraft(
    layout.data ?? [],
    initialSchedule?.scheduleValues,
  );
  const draft: CustomDraft = { ...initialDraft, ...customEdits };
  const customDirty = JSON.stringify(draft) !== JSON.stringify(initialDraft);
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
    const manager = picked.managementOfficerId;
    if (
      isAdmin &&
      !officerId &&
      manager &&
      officers.some((officer) => officer.id === manager)
    )
      setOfficerId(manager);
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

    if (!typeOptions.some(({ value }) => value === typeId) || types.loading) {
      setError('Vui lòng chọn loại kiểm tra.');
      return;
    }

    if (!layout.data) {
      setError('Đang tải các cột bổ sung. Vui lòng thử lại sau giây lát.');
      return;
    }
    const custom = parseCustomDraft(layout.data, draft);
    if (custom.error) {
      setError(custom.error);
      return;
    }
    const scheduleValues = Object.keys(custom.values).length
      ? custom.values
      : undefined;

    if (isEdit && initialSchedule) {
      const payload = buildUpdatePayload(
        initialSchedule,
        {
          accountId: isAdmin ? officerId : undefined,
          facilityId,
          date,
          typeId,
          note,
        },
        isAdmin,
      );
      if (customDirty && scheduleValues)
        payload.scheduleValues = scheduleValues;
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
        typeId,
        ...(isAdmin ? { accountId: officerId } : {}),
        inspectionRegisterList: [
          { facilityId, date, note: note.trim(), scheduleValues },
        ],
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

  const initialTypeId = isEdit
    ? (initialSchedule?.type.id ?? '')
    : (defaultInspectionType(visibleTypes)?.id ?? '');
  const dirty =
    customDirty ||
    facilityId !== (initialSchedule?.facility.id ?? '') ||
    (isAdmin && officerId !== (initialSchedule?.accountId ?? '')) ||
    date !== (initialSchedule?.inspectionDay ?? '') ||
    typeId !== initialTypeId ||
    note !== (initialSchedule?.registrationNote ?? '');

  return {
    isEdit,
    isReported,
    dirty,
    selectedFacility,
    setSelectedFacility,
    facilityId,
    setFacilityId,
    officerId,
    setOfficerId,
    date,
    setDate,
    typeId,
    setTypeId,
    types,
    typeOptions,
    note,
    setNote,
    error,
    setError,
    saving,
    submitInProgress,
    officerLabel,
    handleFacilitySelect,
    handleSubmit,
    layout,
    draft,
    setCustomEdits,
  };
}
