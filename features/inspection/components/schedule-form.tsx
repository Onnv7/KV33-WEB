'use client';

import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import DropList from '@/shared/ui/drop-list';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { Modal } from '@/shared/ui/modal';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import TextInput from '@/shared/ui/text-input';
import { FacilityPicker } from './facility-picker';

import { useScheduleForm } from '../hooks/use-schedule-form';
import { CustomValueGroups } from '@/features/table-column/components/custom-value-sections';
import { SourceValueView } from '@/features/table-column/components/source-value';
import { visibleCustomColumns } from '@/features/table-column/custom-values';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { facilitySourceValues } from '../facility-source-values';
const secondaryButton =
  'border-border text-muted-foreground hover:bg-muted rounded-lg border px-3 py-1.5 text-sm font-medium disabled:opacity-50';

import type { RegistrationFormProps } from '../hooks/use-schedule-form';
export function RegistrationForm(props: RegistrationFormProps) {
  const {
    batch,
    isAdmin,
    accountId,
    officers,
    officersError,
    onRetryOfficers,
    initialSchedule,
    onClose,
  } = props;
  const {
    isEdit,
    isReported,
    dirty,
    selectedFacility,
    facilityId,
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
  } = useScheduleForm(props);
  const facilityLayout = useTableLayout('facility');
  const sourceColumns = visibleCustomColumns(layout.data ?? []).filter(
    (column) => column.sourceKey,
  );
  const sourceValues =
    selectedFacility && selectedFacility.id === facilityId
      ? facilitySourceValues(selectedFacility)
      : initialSchedule && facilityId === initialSchedule.facility.id
        ? initialSchedule.facilityValues
        : null;
  const guard = useDirtyClose(dirty, onClose);
  const handleClose = () => {
    if (!submitInProgress.current) guard.close();
  };
  return (
    <>
      <Modal
        open
        title={isEdit ? 'Cập nhật lịch kiểm tra' : 'Đăng ký lịch kiểm tra'}
        onClose={handleClose}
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
              accountId={accountId}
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
                Lịch đã báo cáo nên không thể thay đổi cơ sở và cán bộ phụ
                trách. Chỉ có thể sửa ngày, loại kiểm tra và ghi chú.
              </p>
            )}

            <SectionTitleForm title="Thông tin lịch kiểm tra">
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                <FieldTitleForm
                  label="Ngày đăng ký kiểm tra"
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
                    disabled={saving || types.loading}
                    value={typeId}
                    options={typeOptions}
                    onChange={setTypeId}
                  />
                </FieldTitleForm>
                {types.loading && (
                  <p role="status" className="text-sm sm:col-span-2">
                    Đang tải loại kiểm tra…
                  </p>
                )}
                {types.error && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center gap-2 text-sm sm:col-span-2"
                  >
                    <span>Không tải được loại kiểm tra.</span>
                    <button
                      type="button"
                      className={secondaryButton}
                      onClick={types.retry}
                    >
                      Thử lại
                    </button>
                  </div>
                )}
                {types.data?.length === 0 && !typeId && (
                  <p className="text-sm sm:col-span-2">
                    Không có loại kiểm tra đang hiện.
                  </p>
                )}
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
            {facilityId && sourceColumns.length > 0 && sourceValues && (
              <dl className="bg-muted grid gap-2 rounded-lg p-3 text-sm sm:grid-cols-2">
                {sourceColumns.map((column) => (
                  <div key={column.id} className="min-w-0 wrap-anywhere">
                    <dt className="text-muted-foreground text-xs">
                      {column.label}
                    </dt>
                    <dd>
                      <SourceValueView
                        column={column}
                        facilityColumns={facilityLayout.data ?? []}
                        facilityValues={sourceValues}
                      />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {layout.error ? (
              <p className="text-destructive flex items-center gap-2 text-sm">
                Không tải được các cột bổ sung.
                <button
                  type="button"
                  className="underline"
                  onClick={layout.retry}
                >
                  Thử lại
                </button>
              </p>
            ) : (
              layout.data && (
                <CustomValueGroups
                  table="schedule"
                  columns={layout.data}
                  draft={draft}
                  onChange={setCustomEdits}
                  disabled={saving}
                />
              )
            )}
          </fieldset>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <div className="border-border flex justify-end gap-2 border-t pt-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              className={secondaryButton}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={
                saving ||
                types.loading ||
                !typeId ||
                !facilityId ||
                (isAdmin && !isReported && !officerId)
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
      {guard.confirmation}
    </>
  );
}
