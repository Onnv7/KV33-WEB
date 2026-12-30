'use client';

import { useState } from 'react';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import { FacilityPlansSection } from '../../plans/facility-plans-section';
import { FacilityLayoutStatus } from '../form/facility-layout-status';
import { FacilityFields } from '../form/facility-fields';

import { Check, RotateCcw, Save, X, Building2 } from 'lucide-react';

import { Modal } from '@/shared/ui/modal';
import LoadingOverlay from '@/shared/ui/loading-overlay';

import { useUpdateFacility } from '@/features/facility/hooks/use-update-facility';
import { CustomValueSections } from '@/features/table-column/components/custom-value-sections';
import { CopyFacilityLinkButton } from '../copy-facility-link-button';
interface UpdateFacilityModalProps {
  open: boolean;
  onClose: () => void;
  facilityId: string;
  batchId: string;
  isBatchClosed: boolean;
  canUpdateFacility: boolean;
  onUpdated?: () => void;
  onPlanUsageChanged?: () => void;
}

export function UpdateFacilityModal({
  open,
  onClose,
  facilityId,
  batchId,
  isBatchClosed,
  canUpdateFacility,
  onUpdated,
  onPlanUsageChanged,
}: UpdateFacilityModalProps) {
  const [sortingPlans, setSortingPlans] = useState(false);
  const {
    model,
    dirty,
    handleSubmit,
    watch,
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
  } = useUpdateFacility({
    open,
    onClose,
    facilityId,
    batchId,
    isBatchClosed,
    onUpdated,
  });
  const guard = useDirtyClose(open && dirty, onClose);
  return (
    <>
      <Modal
        open={open}
        closeOnEscape={!sortingPlans}
        onClose={guard.close}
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
            <FacilityFields model={model} />
            <FacilityLayoutStatus
              loading={layout.loading}
              unavailable={!layout.data || Boolean(layout.error)}
              retry={layout.retry}
            />
            {layout.data && customColumns.length > 0 && (
              <CustomValueSections
                table="facility"
                columns={formColumns}
                draft={mergedCustomDraft}
                onChange={changeCustomDraft}
                disabled={isUpdating || isLoading}
              />
            )}
            {open && facilityId && (
              <FacilityPlansSection
                key={facilityId}
                batchId={batchId}
                facilityId={facilityId}
                mode="update"
                canUpdateFacility={canUpdateFacility}
                disabled={isLoading || isUpdating}
                onUsageChanged={onPlanUsageChanged}
                onSortingChange={setSortingPlans}
              />
            )}
            <div className="border-border bg-card sticky -bottom-5 z-10 -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={guard.close}
                disabled={isUpdating || isLoading}
                className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={15} />
                Đóng
              </button>

              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <CopyFacilityLinkButton
                  facilityId={facilityId}
                  disabled={isLoading}
                  className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
                />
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
                  disabled={
                    isUpdating ||
                    isLoading ||
                    layout.loading ||
                    !layout.data ||
                    Boolean(layout.error)
                  }
                  className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={16} />
                  Cập nhật
                </button>

                <button
                  type="button"
                  disabled={
                    isUpdating ||
                    isLoading ||
                    layout.loading ||
                    !layout.data ||
                    Boolean(layout.error)
                  }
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

      {guard.confirmation}
      <LoadingOverlay
        isLoading={open && (isLoading || isUpdating)}
        text={
          isUpdating ? 'Đang cập nhật cơ sở...' : 'Đang tải thông tin cơ sở...'
        }
      />
    </>
  );
}
