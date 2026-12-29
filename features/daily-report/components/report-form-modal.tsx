import {
  facilityRoleColumn,
  facilityStatusColumn,
} from '@/features/facility/facility-column-rules';
import { useState, type FormEvent } from 'react';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import { ChevronDown, Plus } from 'lucide-react';
import { CustomValueGroups } from '@/features/table-column/components/custom-value-sections';
import {
  customDraft,
  editableColumns,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { choiceClass } from '@/shared/ui/form-classes';
import { Modal } from '@/shared/ui/modal';
import { reportDate } from '../date-ranges';
import { useReportAction } from '../hooks/use-report-action';
import { reportText } from '../report-values';
import { reportService } from '../report.service';
import {
  type PendingReport,
  type Report,
  type ReportFields,
} from '../types/report.types';
import { primaryButton, secondaryButton } from './report-controls';
import { ReportFormFields, type ReportDraft } from './report-form-fields';

type Confirmation =
  | { kind: 'postpone' }
  | { kind: 'status'; fields: ReportFields; statusLabel: string };

export function ReportFormModal({
  row,
  onClose,
  onSaved,
  disabled = false,
}: {
  row: PendingReport | Report;
  onClose: () => void;
  onSaved: () => void;
  disabled?: boolean;
}) {
  const facilityLayout = useTableLayout('facility');
  const appendix = facilityRoleColumn(facilityLayout.data ?? [], 'appendix');
  const appendixValue = appendix
    ? row.facilityValues?.[appendix.id]
    : undefined;
  const inAppendix7 =
    appendix?.type === 'MULTI_DROPLIST' &&
    appendix.options.some(
      (option) => option.id === 'APPENDIX_7' && !option.hidden,
    ) &&
    Array.isArray(appendixValue) &&
    appendixValue.includes('APPENDIX_7');
  const [insuranceEdited, setInsuranceEdited] = useState(false);
  const report = 'reportedOn' in row ? row : undefined;
  const [postponing, setPostponing] = useState(false);
  const [penaltyExpanded, setPenaltyExpanded] = useState(
    Boolean(report?.penalty),
  );
  const [reportCustomEdits, setReportCustomEdits] = useState<CustomDraft>({});
  const [penaltyCustomEdits, setPenaltyCustomEdits] = useState<CustomDraft>({});
  const [fields, setFields] = useState<ReportDraft>({
    insuranceRequired: report ? Boolean(report.insuranceRequired) : inAppendix7,
    note: report?.note ?? '',
  });
  const [statusEdit, setStatusEdit] = useState<string>();
  const [initialFields] = useState(fields);
  const guard = useDirtyClose(
    !disabled &&
      (JSON.stringify(fields) !== JSON.stringify(initialFields) ||
        statusEdit !== undefined ||
        Object.keys(reportCustomEdits).length > 0 ||
        Object.keys(penaltyCustomEdits).length > 0),
    onClose,
  );
  const statusColumn = facilityStatusColumn(facilityLayout.data ?? []);
  const firstStatus = statusColumn?.options.find((option) => !option.hidden);
  const statusOptions =
    statusColumn?.options.filter(
      (option) => !option.hidden || option.id === report?.facilityStatus?.id,
    ) ?? [];
  const statusValue =
    statusEdit ?? (report ? report.facilityStatus?.id : firstStatus?.id) ?? '';
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [error, setError] = useState('');
  const reportLayout = useTableLayout('report');
  const penaltyLayout = useTableLayout('penalty');
  const { busy, run } = useReportAction(onSaved);
  const insuranceColumns = (reportLayout.data ?? []).filter(
    (column) =>
      !column.builtin &&
      column.role === 'insurance' &&
      column.type === 'BOOLEAN',
  );
  const insuranceColumn = insuranceColumns.find((column) => !column.hidden);
  const insuranceRequired =
    report || insuranceEdited ? fields.insuranceRequired : inAppendix7;
  const reportColumns = (reportLayout.data ?? []).filter(
    (column) =>
      insuranceRequired || !insuranceColumns.some(({ id }) => id === column.id),
  );
  const reportCustomColumns = editableColumns(reportColumns);
  const penaltyCustomColumns = penaltyLayout.data
    ? editableColumns(penaltyLayout.data)
    : [];
  const reportCustomDraft: CustomDraft = {
    ...customDraft(reportColumns, report?.customValues),
    ...reportCustomEdits,
  };
  const penaltyCustomDraft: CustomDraft = {
    ...customDraft(penaltyLayout.data ?? [], report?.penalty?.customValues),
    ...penaltyCustomEdits,
  };
  const penaltyEditable =
    penaltyExpanded && (!report?.penalty || report.canPenalize);
  const layoutLoading =
    !postponing &&
    (facilityLayout.loading ||
      reportLayout.loading ||
      (penaltyEditable && penaltyLayout.loading));
  const reportLayoutUnavailable =
    !postponing &&
    (!facilityLayout.data ||
      Boolean(facilityLayout.error) ||
      !reportLayout.data ||
      Boolean(reportLayout.error));
  const penaltyLayoutUnavailable =
    !postponing &&
    penaltyEditable &&
    (!penaltyLayout.data || Boolean(penaltyLayout.error));

  function update<K extends keyof typeof fields>(
    key: K,
    value: (typeof fields)[K],
  ) {
    if (key === 'insuranceRequired') setInsuranceEdited(true);
    setFields((current) => ({ ...current, [key]: value }));
    if (key === 'insuranceRequired' && !value && insuranceColumn) {
      setReportCustomEdits((current) => ({
        ...current,
        [insuranceColumn.id]: '',
      }));
    }
    setError('');
  }

  function save(values: ReportFields) {
    if (!disabled)
      void run(() => reportService.save(row.id, values), 'Đã lưu báo cáo');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      busy ||
      disabled ||
      layoutLoading ||
      reportLayoutUnavailable ||
      penaltyLayoutUnavailable
    )
      return;
    if (postponing) {
      setConfirmation({ kind: 'postpone' });
      return;
    }
    if (statusColumn?.required && !statusValue) {
      setError('Vui lòng chọn trạng thái cơ sở.');
      return;
    }
    const values: ReportFields = {
      ...fields,
      insuranceRequired,
      facilityStatus: (statusColumn && statusValue) || undefined,
      customValues: {},
      note: fields.note.trim(),
    };
    const parsedCustom = parseCustomDraft(reportColumns, reportCustomDraft);
    if (parsedCustom.error) {
      setError(parsedCustom.error);
      return;
    }
    values.customValues = parsedCustom.values;
    if (!insuranceRequired) {
      for (const column of insuranceColumns)
        values.customValues[column.id] = null;
    }
    if (penaltyEditable) {
      if (!penaltyLayout.data || penaltyLayout.error) return;
      const parsed = parseCustomDraft(penaltyLayout.data, penaltyCustomDraft);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      values.penalty = { customValues: parsed.values };
    }
    const chosen = statusOptions.find(
      (option) => option.id === values.facilityStatus,
    );
    if (!chosen || chosen.id === firstStatus?.id) save(values);
    else
      setConfirmation({
        kind: 'status',
        fields: values,
        statusLabel: chosen.label,
      });
  }

  const close = () => {
    if (!busy) guard.close();
  };
  if (confirmation && !disabled) {
    const postponingReport = confirmation.kind === 'postpone';
    return (
      <>
        <ConfirmModal
          open
          title={
            postponingReport ? 'Xác nhận dời lịch' : 'Xác nhận trạng thái cơ sở'
          }
          confirmLabel={postponingReport ? 'Đánh dấu dời lịch' : 'Lưu báo cáo'}
          loadingLabel="Đang lưu…"
          isLoading={busy}
          onClose={() => setConfirmation(null)}
          onConfirm={() => {
            if (confirmation.kind === 'postpone') {
              void run(
                () => reportService.setPostponed(row.id, true),
                'Đã đánh dấu dời lịch',
              );
            } else save(confirmation.fields);
          }}
        >
          {confirmation.kind === 'postpone' ? (
            <>
              Đánh dấu lịch kiểm tra của <strong>{row.facility.name}</strong> là
              đã dời?
            </>
          ) : (
            <>
              Lưu báo cáo của <strong>{row.facility.name}</strong> với trạng
              thái “{confirmation.statusLabel}”?
            </>
          )}
        </ConfirmModal>
        {guard.confirmation}
      </>
    );
  }

  return (
    <>
      <Modal
        open
        title={report ? 'Sửa báo cáo' : 'Báo cáo kiểm tra'}
        maxWidth="max-w-xl"
        fitContent
        onClose={close}
      >
        <form noValidate onSubmit={submit} className="space-y-4 text-sm">
          <div className="bg-muted rounded-lg p-3">
            <p className="font-semibold">{row.facility.name}</p>
            <p className="text-muted-foreground">
              {reportText(row.facility.address)}
            </p>
            <p className="text-muted-foreground">
              Ngày đăng ký kiểm tra: {reportDate(row.scheduledOn)} ·{' '}
              {reportText(row.officerName)}
            </p>
          </div>
          <fieldset disabled={busy || disabled} className="space-y-4">
            {!report && !row.postponed && (
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="report-outcome"
                    checked={!postponing}
                    onChange={() => setPostponing(false)}
                    className={choiceClass}
                  />
                  Đã kiểm tra
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="report-outcome"
                    checked={postponing}
                    onChange={() => setPostponing(true)}
                    className={choiceClass}
                  />
                  Đã dời lịch
                </label>
              </div>
            )}
            {!postponing && (
              <>
                <ReportFormFields
                  fields={{ ...fields, insuranceRequired }}
                  update={update}
                  inAppendix7={inAppendix7}
                  showInsurance={Boolean(insuranceColumn)}
                  status={
                    statusColumn && {
                      label: statusColumn.label,
                      required: statusColumn.required,
                      options: statusOptions,
                      value: statusValue,
                      onChange: setStatusEdit,
                    }
                  }
                />
                {reportLayout.loading ? (
                  <p role="status">
                    Đang tải các cột báo cáo. Vui lòng chờ trước khi lưu.
                  </p>
                ) : reportLayout.error || !reportLayout.data ? (
                  <p className="text-destructive flex items-center gap-2 text-sm">
                    Không tải được các cột báo cáo. Vui lòng thử lại trước khi
                    lưu.
                    <button
                      type="button"
                      className="underline"
                      onClick={reportLayout.retry}
                    >
                      Thử lại
                    </button>
                  </p>
                ) : (
                  reportLayout.data &&
                  reportCustomColumns.length > 0 && (
                    <CustomValueGroups
                      table="report"
                      columns={reportColumns}
                      draft={reportCustomDraft}
                      onChange={setReportCustomEdits}
                      disabled={busy || disabled}
                    />
                  )
                )}
                {insuranceColumn &&
                  fields.insuranceRequired &&
                  reportCustomDraft[insuranceColumn.id] !== 'true' && (
                    <p role="alert" className="text-amber-700">
                      Cơ sở thuộc diện mua bảo hiểm nhưng chưa mua bảo hiểm.
                    </p>
                  )}
                <button
                  type="button"
                  className={secondaryButton}
                  aria-expanded={penaltyExpanded}
                  onClick={() => setPenaltyExpanded(true)}
                >
                  {penaltyExpanded ? (
                    <ChevronDown size={16} aria-hidden />
                  ) : (
                    <Plus size={16} aria-hidden />
                  )}{' '}
                  Xử phạt
                </button>
                {penaltyExpanded && (
                  <div className="border-border space-y-4 rounded-lg border p-3">
                    {penaltyLayout.loading ? (
                      <p role="status">
                        Đang tải các cột xử phạt. Vui lòng chờ trước khi lưu.
                      </p>
                    ) : penaltyLayout.error || !penaltyLayout.data ? (
                      <p role="alert" className="text-destructive">
                        Không tải được các cột xử phạt. Vui lòng thử lại trước
                        khi lưu.{' '}
                        <button
                          type="button"
                          className="underline"
                          onClick={penaltyLayout.retry}
                        >
                          Thử lại
                        </button>
                      </p>
                    ) : penaltyCustomColumns.length === 0 ? (
                      <p className="text-muted-foreground">
                        Chưa có cột nào để nhập.
                      </p>
                    ) : (
                      <CustomValueGroups
                        table="penalty"
                        columns={penaltyLayout.data}
                        draft={penaltyCustomDraft}
                        onChange={setPenaltyCustomEdits}
                        disabled={
                          busy ||
                          disabled ||
                          Boolean(report?.penalty && !report.canPenalize)
                        }
                      />
                    )}
                    {!report?.penalty && (
                      <button
                        type="button"
                        className={secondaryButton}
                        onClick={() => setPenaltyExpanded(false)}
                      >
                        Bỏ xử phạt
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </fieldset>
          {disabled && (
            <p role="alert" className="text-destructive">
              Đã hết giờ nhập báo cáo hoặc báo cáo đã khóa.
            </p>
          )}
          {!disabled && error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              disabled={busy}
              className={secondaryButton}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={
                busy ||
                disabled ||
                layoutLoading ||
                reportLayoutUnavailable ||
                penaltyLayoutUnavailable
              }
              className={primaryButton}
            >
              {busy
                ? 'Đang lưu…'
                : postponing
                  ? 'Xác nhận dời lịch'
                  : 'Lưu báo cáo'}
            </button>
          </div>
        </form>
      </Modal>
      {guard.confirmation}
    </>
  );
}
