'use client';

import { type FormEvent, useRef, useState } from 'react';
import DropList from '@/components/ui/drop-list';
import { FieldTitleForm } from '@/components/ui/field-title-form';
import { Modal } from '@/components/ui/modal';
import { SectionTitleForm } from '@/components/ui/section-title-form';
import TextInput from '@/components/ui/text-input';
import { SUB_ERROR_CODE_MAP } from '@/lib/constant/toast.constant';
import { AppError } from '@/lib/error/app-error';
import type { FacilityItemType } from '@/lib/features/facility/types/facility-response.types';
import {
  buildUpdatePayload,
  inspectionService,
} from '@/lib/features/inspection/inspection.service';
import type {
  InspectionOfficer,
  InspectionSchedule,
  InspectionType,
  RegistrationBatch,
} from '@/lib/features/inspection/inspection.types';
import { FacilityPicker } from './facility-picker';
import {
  inspectionTypeOptions,
  isInspectionType,
} from '@/lib/features/inspection/labels';

const secondaryButton =
  'border-border text-muted-foreground hover:bg-muted rounded-lg border px-3 py-1.5 text-sm font-medium disabled:opacity-50';

type RegistrationFormProps = {
  mode: 'create' | 'edit';
  batch: RegistrationBatch | null;
  isAdmin: boolean;
  accountId: string;
  officers: InspectionOfficer[];
  officersError?: boolean;
  onRetryOfficers?: () => void;
  initialSchedule?: InspectionSchedule;
  onSaved: (date: string, mode: 'create' | 'edit') => void;
  onClose: () => void;
};

export function RegistrationForm({
  mode,
  batch,
  isAdmin,
  accountId,
  officers,
  officersError,
  onRetryOfficers,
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

  return (
    <Modal
      open
      title={isEdit ? 'Cập nhật lịch kiểm tra' : 'Đăng ký lịch kiểm tra'}
      onClose={() => {
        if (!submitInProgress.current) onClose();
      }}
      maxWidth="max-w-2xl"
      showCloseButton={!saving}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <fieldset disabled={saving} className="min-w-0 space-y-4">
          {isAdmin && (
            <div className="space-y-1.5">
              <FieldTitleForm
                label="Cán bộ phụ trách"
                htmlFor="inspection-officer"
                required
              >
                <DropList
                  id="inspection-officer"
                  disabled={saving || isReported}
                  value={officerId}
                  selectedLabel={officerLabel}
                  placeholder="Chọn cán bộ phụ trách"
                  options={officers.map((officer) => ({
                    value: officer.id,
                    label: officer.fullName,
                  }))}
                  onChange={(value) => {
                    if (value === officerId) return;
                    setSelectedFacility(undefined);
                    setFacilityId('');
                    setOfficerId(value);
                    if (error) setError('');
                  }}
                />
              </FieldTitleForm>
              {officersError && onRetryOfficers && !isReported && (
                <p className="text-destructive flex items-center gap-2 text-xs">
                  Không thể tải danh sách cán bộ.
                  <button
                    type="button"
                    onClick={onRetryOfficers}
                    className="underline"
                  >
                    Thử lại
                  </button>
                </p>
              )}
            </div>
          )}

          <FacilityPicker
            batch={batch}
            isAdmin={isAdmin}
            key={isAdmin ? officerId : accountId}
            accountId={isAdmin ? officerId : accountId}
            disabled={saving}
            isReported={isReported}
            facilityId={facilityId}
            selectedFacility={selectedFacility}
            initialFacility={
              isEdit && facilityId === initialSchedule?.facility.id
                ? initialSchedule?.facility
                : undefined
            }
            onSelect={handleFacilitySelect}
          />

          {isReported && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Lịch đã báo cáo nên không thể thay đổi cơ sở và cán bộ phụ trách.
              Chỉ có thể sửa ngày, loại kiểm tra và ghi chú.
            </p>
          )}

          <SectionTitleForm title="Thông tin lịch kiểm tra">
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <FieldTitleForm
                label="Ngày kiểm tra"
                htmlFor="inspection-date"
                required
              >
                <TextInput
                  id="inspection-date"
                  variant="compact"
                  type="date"
                  required
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </FieldTitleForm>
              <FieldTitleForm
                label="Loại kiểm tra"
                htmlFor="inspection-type"
                required
              >
                <DropList
                  id="inspection-type"
                  disabled={saving}
                  showSearch={false}
                  value={type}
                  options={inspectionTypeOptions}
                  onChange={(value) => {
                    if (isInspectionType(value)) setType(value);
                  }}
                />
              </FieldTitleForm>
              <div className="sm:col-span-2">
                <FieldTitleForm label="Ghi chú" htmlFor="inspection-note">
                  <textarea
                    id="inspection-note"
                    rows={2}
                    maxLength={1000}
                    placeholder="Nhập nội dung dự kiến hoặc ghi chú"
                    className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/10 w-full resize-y rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                  />
                </FieldTitleForm>
              </div>
            </div>
          </SectionTitleForm>
        </fieldset>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <div className="border-border flex justify-end gap-2 border-t pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className={secondaryButton}
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={
              saving || !facilityId || (isAdmin && !isReported && !officerId)
            }
            className="bg-primary hover:bg-primary-hover rounded-lg px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {saving
              ? 'Đang lưu…'
              : isEdit
                ? 'Lưu thay đổi'
                : 'Lưu lịch kiểm tra'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
