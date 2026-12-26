'use client';

import { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';

import { type FacilityFormSchema } from '@/features/facility/schemas/facility-create.schema';

import { facilityService } from '@/features/facility/facility.service';
import { useToast } from '@/shared/toast/use-toast';
import { CustomValueFields } from '@/features/table-column/components/custom-value-fields';
import {
  editableColumns,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';

import { FacilityFields } from '../form/facility-fields';
import {
  useFacilityForm,
  facilityDefaults,
} from '../../hooks/use-facility-form';
type ManualCreateTabProps = {
  batchId: string;
  accountId?: string;
  onCreated: () => void;
};
export function ManualCreateTab({
  batchId,
  accountId,
  onCreated,
}: ManualCreateTabProps) {
  const { success, warning } = useToast();
  const layout = useTableLayout('facility');
  const [customDraftState, setCustomDraftState] = useState<CustomDraft>({});
  const customColumns = layout.data ? editableColumns(layout.data) : [];
  const model = useFacilityForm('create');
  const {
    form: {
      handleSubmit,
      reset,
      formState: { isSubmitting },
    },
    setSelectedFieldId,
  } = model;
  const onSubmit = async (data: FacilityFormSchema) => {
    if (accountId === '') {
      warning({
        title: 'Chưa chọn cán bộ',
        message: 'Vui lòng chọn cán bộ quản lý cơ sở trước khi tạo.',
      });
      return;
    }
    let customValues = undefined;
    if (layout.data && customColumns.length > 0) {
      const parsed = parseCustomDraft(layout.data, customDraftState);
      if (parsed.error) {
        warning({
          title: 'Tạo cơ sở mới',
          message: parsed.error,
        });
        return;
      }
      if (Object.keys(parsed.values).length > 0) {
        customValues = parsed.values;
      }
    }
    try {
      await facilityService.createFacility(
        data,
        batchId,
        accountId,
        customValues,
      );
    } catch (error) {
      // axiosAuth displays the error. Keep the form data for corrections.
      console.error('Lỗi tạo cơ sở:', error);
      return;
    }

    success({
      title: 'Tạo mới cơ sở',
      message: `Tạo thành công ${data.name}`,
    });
    handleReset();
    onCreated();
  };

  const handleReset = () => {
    reset(facilityDefaults('create'));
    setSelectedFieldId('');
    setCustomDraftState({});
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => {
        warning({
          title: 'Tạo cơ sở mới',
          message: 'Kiểm tra lại thông tin cơ sở cần tạo mới',
        });
      })}
      className="space-y-6"
    >
      <FacilityFields model={model} />
      {layout.error && (
        <div className="flex items-center gap-3 text-sm text-red-600">
          <span>Không tải được các cột tự thêm.</span>
          <button
            type="button"
            onClick={layout.retry}
            className="text-primary font-medium hover:underline"
          >
            Thử lại
          </button>
        </div>
      )}
      {layout.data && customColumns.length > 0 && (
        <section className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
          <h3 className="text-foreground text-sm font-semibold">
            Thông tin bổ sung
          </h3>
          <CustomValueFields
            columns={layout.data}
            draft={customDraftState}
            onChange={setCustomDraftState}
            disabled={isSubmitting}
          />
        </section>
      )}
      {/* Actions */}
      <div className="border-border flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleReset}
          className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition"
        >
          <RotateCcw size={15} />
          Làm mới
        </button>

        <button
          type="submit"
          disabled={isSubmitting || layout.loading}
          className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={16} />
          Tạo cơ sở
        </button>
      </div>
    </form>
  );
}
