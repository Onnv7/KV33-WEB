'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import { facilityApi } from '@/api/facility.api';
import { inspectionApi, type InspectionType } from '@/api/inspection.api';
import { SUB_ERROR_CODE_MAP } from '@/lib/constant/toast.constant';
import type { FacilityItemType } from '@/lib/features/facility/types/facility-response.types';
import { AppError } from '@/lib/error/app-error';
import DropList from '@/components/ui/drop-list';
import { FieldTitleForm } from '@/components/ui/field-title-form';
import { Modal } from '@/components/ui/modal';
import { SectionTitleForm } from '@/components/ui/section-title-form';
import TextInput from '@/components/ui/text-input';
import { FacilitySummary } from './facility-summary';
import { inspectionTypeLabels } from './labels';

const pageSize = 10;
const inspectionTypeOptions = Object.entries(inspectionTypeLabels).map(
  ([value, label]) => ({ value, label }),
);
const secondaryButton =
  'border-border text-muted-foreground hover:bg-muted rounded-lg border px-3 py-1.5 text-sm font-medium disabled:opacity-50';

export function RegistrationForm({
  batchId,
  batchName,
  onRegistered,
  onClose,
}: {
  batchId: string;
  batchName: string;
  onRegistered: () => void;
  onClose: () => void;
}) {
  const [lookup, setLookup] = useState({ keyword: '', page: 1 });
  const [result, setResult] = useState<{
    facilityList: FacilityItemType[];
    totalPages: number;
  }>();
  const [lookupFailed, setLookupFailed] = useState(false);
  const [selected, setSelected] = useState<FacilityItemType>();
  const [date, setDate] = useState('');
  const [type, setType] = useState<InspectionType>('PERIODIC');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submitInProgress = useRef(false);
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date());

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const data = await facilityApi.getAllFacilityList({
          batchId,
          page: lookup.page,
          pageSize,
          key: lookup.keyword.trim(),
        });
        if (active) setResult(data);
      } catch {
        if (active) setLookupFailed(true);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [batchId, lookup]);

  function loadFacilities(keyword: string, page = 1) {
    setResult(undefined);
    setLookupFailed(false);
    setLookup({ keyword, page });
  }

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitInProgress.current) return;
    if (!selected || !date || date < today) {
      setError('Chọn cơ sở và nhập ngày kiểm tra từ hôm nay trở đi.');
      return;
    }
    submitInProgress.current = true;
    setSaving(true);
    setError('');
    try {
      await inspectionApi.register(type, selected.id, date, note.trim());
      onRegistered();
    } catch (err) {
      setError(
        (err instanceof AppError
          ? SUB_ERROR_CODE_MAP[err.subErrorCode]
          : undefined) ?? 'Không thể đăng ký lịch kiểm tra. Vui lòng thử lại.',
      );
    } finally {
      submitInProgress.current = false;
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      title="Đăng ký lịch kiểm tra"
      onClose={() => {
        if (!submitInProgress.current) onClose();
      }}
      maxWidth="max-w-2xl"
      showCloseButton={!saving}
    >
      <form className="space-y-4" onSubmit={register}>
        <fieldset disabled={saving} className="min-w-0 space-y-4">
          <div className="space-y-2">
            <FieldTitleForm
              label="Cơ sở kiểm tra"
              htmlFor="inspection-facility"
              required
            >
              <DropList
                id="inspection-facility"
                disabled={saving}
                value={selected?.id ?? ''}
                selectedLabel={selected?.name}
                placeholder="Chọn cơ sở trong đợt hiện tại"
                options={(result?.facilityList ?? []).map((facility) => ({
                  value: facility.id,
                  label: [facility.name, facility.pc07RecordCode]
                    .filter(Boolean)
                    .join(' · '),
                }))}
                onChange={(id) =>
                  setSelected(
                    result?.facilityList.find((facility) => facility.id === id),
                  )
                }
                remoteSearch={{
                  placeholder: 'Tìm theo tên cơ sở hoặc mã PC07',
                  onChange: loadFacilities,
                  message: lookupFailed
                    ? 'Không thể tải danh sách cơ sở.'
                    : result
                      ? 'Không tìm thấy cơ sở phù hợp.'
                      : 'Đang tải cơ sở…',
                  footer: lookupFailed ? (
                    <div className="flex justify-end px-1 pb-1">
                      <button
                        type="button"
                        className={secondaryButton}
                        onClick={() =>
                          loadFacilities(lookup.keyword, lookup.page)
                        }
                      >
                        Thử lại
                      </button>
                    </div>
                  ) : result && result.totalPages > 1 ? (
                    <div className="border-border flex items-center justify-between gap-2 border-t px-1 pt-1.5 text-xs">
                      <button
                        type="button"
                        className={secondaryButton}
                        disabled={lookup.page <= 1}
                        onClick={() =>
                          loadFacilities(lookup.keyword, lookup.page - 1)
                        }
                      >
                        Trước
                      </button>
                      <span className="text-muted-foreground">
                        {lookup.page}/{result.totalPages}
                      </span>
                      <button
                        type="button"
                        className={secondaryButton}
                        disabled={lookup.page >= result.totalPages}
                        onClick={() =>
                          loadFacilities(lookup.keyword, lookup.page + 1)
                        }
                      >
                        Sau
                      </button>
                    </div>
                  ) : undefined,
                }}
              />
            </FieldTitleForm>
            <p className="text-muted-foreground text-xs">
              Đợt đang mở · {batchName}
            </p>
            {selected && <FacilitySummary facility={selected} />}
          </div>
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
                  min={today}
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
                  onChange={(value) => setType(value as InspectionType)}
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
            disabled={saving || !selected}
            className="bg-primary hover:bg-primary-hover rounded-lg px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {saving ? 'Đang lưu…' : 'Lưu lịch kiểm tra'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
