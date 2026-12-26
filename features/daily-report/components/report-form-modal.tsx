import { useState, type FormEvent } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { CustomValueFields } from '@/features/table-column/components/custom-value-fields';
import {
  customDraft,
  editableColumns,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import {
  FacilityStatus,
  facilityStatusMap,
} from '@/shared/constants/enum.constant';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { Modal } from '@/shared/ui/modal';
import { reportDate } from '../date-ranges';
import { useReportAction } from '../hooks/use-report-action';
import { parsePenalty, penaltyDraft } from '../penalty-values';
import { reportText } from '../report-values';
import { reportService } from '../report.service';
import {
  type PendingReport,
  type Report,
  type ReportFields,
} from '../types/report.types';
import { primaryButton, secondaryButton } from './report-controls';
import { ReportFormFields, type ReportDraft } from './report-form-fields';
import { PenaltyFormFields } from './penalty-fields';

type Confirmation =
  { kind: 'postpone' } | { kind: 'status'; fields: ReportFields };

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
  const report = 'reportedOn' in row ? row : undefined;
  const [postponing, setPostponing] = useState(false);
  const [penaltyExpanded, setPenaltyExpanded] = useState(
    Boolean(report?.penalty),
  );
  const [penalty, setPenalty] = useState(() => penaltyDraft(report?.penalty));
  const [reportCustomEdits, setReportCustomEdits] = useState<CustomDraft>({});
  const [penaltyCustomEdits, setPenaltyCustomEdits] = useState<CustomDraft>({});
  const [fields, setFields] = useState<ReportDraft>({
    facilityStatus: report?.facilityStatus ?? FacilityStatus.ACTIVE,
    insuranceRequired: report
      ? Boolean(report.insuranceRequired)
      : row.facility.inAppendix7,
    hasInsurance: report?.hasInsurance ?? false,
    coordinatingAgencyIds:
      report?.coordinatingAgencies.map(({ id }) => id) ?? [],
    guidelineCount: String(report?.guidelineCount ?? 0),
    note: report?.note ?? '',
  });
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [error, setError] = useState('');
  const reportLayout = useTableLayout('report');
  const penaltyLayout = useTableLayout('penalty');
  const { busy, run } = useReportAction(onSaved);
  const reportCustomColumns = reportLayout.data
    ? editableColumns(reportLayout.data)
    : [];
  const penaltyCustomColumns = penaltyLayout.data
    ? editableColumns(penaltyLayout.data)
    : [];
  const reportCustomDraft: CustomDraft = {
    ...customDraft(reportLayout.data ?? [], report?.customValues),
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
    (reportLayout.loading || (penaltyEditable && penaltyLayout.loading));

  function update<K extends keyof typeof fields>(
    key: K,
    value: (typeof fields)[K],
  ) {
    setFields((current) => ({ ...current, [key]: value }));
    setError('');
  }

  function save(values: ReportFields) {
    if (!disabled)
      void run(() => reportService.save(row.id, values), 'Đã lưu báo cáo');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || disabled || layoutLoading) return;
    if (postponing) {
      setConfirmation({ kind: 'postpone' });
      return;
    }
    const guidelineCount = Number(fields.guidelineCount);
    if (!fields.facilityStatus) {
      setError('Vui lòng chọn trạng thái cơ sở.');
      return;
    }
    if (
      !fields.guidelineCount ||
      !Number.isSafeInteger(guidelineCount) ||
      guidelineCount < 0
    ) {
      setError('Số hướng dẫn phải là số nguyên không âm.');
      return;
    }
    const values: ReportFields = {
      ...fields,
      facilityStatus: fields.facilityStatus as FacilityStatus,
      hasInsurance: fields.insuranceRequired && fields.hasInsurance,
      guidelineCount,
      note: fields.note.trim(),
    };
    if (reportLayout.data && reportCustomColumns.length > 0) {
      const parsedCustom = parseCustomDraft(
        reportLayout.data,
        reportCustomDraft,
      );
      if (parsedCustom.error) {
        setError(parsedCustom.error);
        return;
      }
      values.customValues = parsedCustom.values;
    }
    if (penaltyEditable) {
      const parsed = parsePenalty(penalty);
      if ('error' in parsed) {
        setError(parsed.error);
        return;
      }
      if (penaltyLayout.data && penaltyCustomColumns.length > 0) {
        const parsedPenaltyCustom = parseCustomDraft(
          penaltyLayout.data,
          penaltyCustomDraft,
        );
        if (parsedPenaltyCustom.error) {
          setError(parsedPenaltyCustom.error);
          return;
        }
        values.penalty = {
          ...parsed.fields,
          customValues: parsedPenaltyCustom.values,
        };
      } else {
        values.penalty = parsed.fields;
      }
    }
    if (values.facilityStatus === FacilityStatus.ACTIVE) save(values);
    else setConfirmation({ kind: 'status', fields: values });
  }

  const close = () => {
    if (!busy) onClose();
  };
  if (confirmation && !disabled) {
    const postponingReport = confirmation.kind === 'postpone';
    return (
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
            Lưu báo cáo của <strong>{row.facility.name}</strong> với trạng thái
            “{facilityStatusMap[confirmation.fields.facilityStatus]}”?
          </>
        )}
      </ConfirmModal>
    );
  }

  return (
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
                />
                Đã kiểm tra
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="report-outcome"
                  checked={postponing}
                  onChange={() => setPostponing(true)}
                />
                Đã dời lịch
              </label>
            </div>
          )}
          {!postponing && (
            <>
              <ReportFormFields
                fields={fields}
                update={update}
                inAppendix7={row.facility.inAppendix7}
                savedAgencies={report?.coordinatingAgencies}
              />
              {reportLayout.error ? (
                <p className="text-destructive flex items-center gap-2 text-sm">
                  Không tải được các cột tự thêm.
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
                  <CustomValueFields
                    columns={reportLayout.data}
                    draft={reportCustomDraft}
                    onChange={setReportCustomEdits}
                    disabled={busy || disabled}
                  />
                )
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
                <div className="border-border space-y-3 rounded-lg border p-3">
                  <fieldset
                    disabled={Boolean(report?.penalty && !report.canPenalize)}
                  >
                    <PenaltyFormFields draft={penalty} onChange={setPenalty} />
                  </fieldset>
                  {penaltyLayout.error ? (
                    <p className="text-destructive flex items-center gap-2 text-sm">
                      Không tải được các cột tự thêm.
                      <button
                        type="button"
                        className="underline"
                        onClick={penaltyLayout.retry}
                      >
                        Thử lại
                      </button>
                    </p>
                  ) : (
                    penaltyLayout.data &&
                    penaltyCustomColumns.length > 0 && (
                      <CustomValueFields
                        columns={penaltyLayout.data}
                        draft={penaltyCustomDraft}
                        onChange={setPenaltyCustomEdits}
                        disabled={
                          busy ||
                          disabled ||
                          Boolean(report?.penalty && !report.canPenalize)
                        }
                      />
                    )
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
            disabled={busy || disabled || layoutLoading}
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
  );
}
