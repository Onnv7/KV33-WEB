'use client';

import {
  changeFacilityDraft,
  facilityDraftDefaults,
  facilityFormColumns,
  parseFacilityDraft,
} from '@/features/facility/facility-column-rules';

import { FacilityLayoutStatus } from '../form/facility-layout-status';

import { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';

import { type FacilityFormSchema } from '@/features/facility/schemas/facility-create.schema';

import { facilityService } from '@/features/facility/facility.service';
import { useToast } from '@/shared/toast/use-toast';
import { CustomValueSections } from '@/features/table-column/components/custom-value-sections';
import {
  editableColumns,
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
  onDirtyChange: (dirty: boolean) => void;
};
export function ManualCreateTab({
  batchId,
  accountId,
  onCreated,
  onDirtyChange,
}: ManualCreateTabProps) {
  const { success, warning } = useToast();
  const layout = useTableLayout('facility');
  const [customDraftState, setCustomDraftState] = useState<CustomDraft>({});
  const customColumns = layout.data ? editableColumns(layout.data) : [];
  const withDefaults = (edits: CustomDraft): CustomDraft => ({
    ...facilityDraftDefaults(layout.data ?? []),
    ...edits,
  });
  const customDraft = withDefaults(customDraftState);
  const formColumns = facilityFormColumns(layout.data ?? [], customDraft);
  const model = useFacilityForm('create', layout.data);
  const {
    form: {
      handleSubmit,
      reset,
      formState: { isSubmitting, isDirty },
    },
    setSelectedFieldId,
  } = model;
  const dirty =
    isDirty || JSON.stringify(customDraft) !== JSON.stringify(withDefaults({}));
  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);
  const onSubmit = async (data: FacilityFormSchema) => {
    if (accountId === '') {
      warning({
        title: 'Chưa chọn cán bộ',
        message: 'Vui lòng chọn cán bộ quản lý cơ sở trước khi tạo.',
      });
      return;
    }
    if (layout.loading || !layout.data || layout.error) return;
    const parsed = parseFacilityDraft(layout.data, customDraft);
    if (parsed.error) {
      warning({
        title: 'Tạo cơ sở mới',
        message: parsed.error,
      });
      return;
    }
    try {
      await facilityService.createFacility(
        data,
        batchId,
        accountId,
        parsed.values,
      );
    } catch (error) {
      console.error('Facility operation failed:', error);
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
      <FacilityLayoutStatus
        loading={layout.loading}
        unavailable={!layout.data || Boolean(layout.error)}
        retry={layout.retry}
      />
      {layout.data && customColumns.length > 0 && (
        <CustomValueSections
          table="facility"
          columns={formColumns}
          draft={customDraft}
          onChange={(next) =>
            setCustomDraftState((previous) =>
              changeFacilityDraft(
                layout.data ?? [],
                withDefaults(previous),
                next,
              ),
            )
          }
          disabled={isSubmitting}
        />
      )}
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
          disabled={
            isSubmitting ||
            layout.loading ||
            !layout.data ||
            Boolean(layout.error)
          }
          className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={16} />
          Tạo cơ sở
        </button>
      </div>
    </form>
  );
}
