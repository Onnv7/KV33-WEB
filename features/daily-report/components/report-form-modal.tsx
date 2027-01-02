import {
  facilityRoleColumn,
  facilityStatusColumn,
} from '@/features/facility/facility-column-rules';
import { useState, type FormEvent } from 'react';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Gavel,
  MapPin,
  UserRound,
  X,
} from 'lucide-react';
import { CustomValueGroups } from '@/features/table-column/components/custom-value-sections';
import {
  customDraft,
  editableColumns,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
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
import { FacilityChangesDetail } from './facility-changes';
import {
  FacilityFields,
  FormSection,
  NoteField,
  type ReportDraft,
} from './report-form-fields';

type FacilityDiff = { label: string; from: string; to: string };

type Confirmation =
  | { kind: 'postpone' }
  | { kind: 'status'; fields: ReportFields; statusLabel: string }
  | { kind: 'facility'; fields: ReportFields; diffs: FacilityDiff[] };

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
  const [groupEdit, setGroupEdit] = useState<string>();
  const [initialFields] = useState(fields);
  const guard = useDirtyClose(
    !disabled &&
      (JSON.stringify(fields) !== JSON.stringify(initialFields) ||
        statusEdit !== undefined ||
        groupEdit !== undefined ||
        Object.keys(reportCustomEdits).length > 0 ||
        Object.keys(penaltyCustomEdits).length > 0),
    onClose,
  );
  const groupColumn = (() => {
    const column = facilityRoleColumn(facilityLayout.data ?? [], 'appendix2');
    return column?.type === 'SELECT' ? column : undefined;
  })();
  const storedGroup = groupColumn
    ? row.facilityValues?.[groupColumn.id]
    : undefined;
  const groupValue =
    groupEdit ?? (typeof storedGroup === 'string' ? storedGroup : '');
  const groupOptions =
    groupColumn?.options.filter(
      (option) => !option.hidden || option.id === groupValue,
    ) ?? [];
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
    if (groupColumn?.required && !groupValue) {
      setError(`Vui lòng chọn ${groupColumn.label}.`);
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
      ...(groupColumn ? { appendix2: groupValue || null } : {}),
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
    const optionLabel = (
      options: { id: string; label: string }[],
      id: unknown,
    ) =>
      (typeof id === 'string' &&
        options.find((option) => option.id === id)?.label) ||
      'Chưa chọn';
    const baseStatus = report
      ? report.facilityStatus?.id
      : statusColumn && row.facilityValues?.[statusColumn.id];
    const baseGroup = storedGroup;
    const diffs: FacilityDiff[] = [
      ...(statusColumn &&
      values.facilityStatus &&
      values.facilityStatus !== baseStatus
        ? [
            {
              label: statusColumn.label,
              from: optionLabel(statusColumn.options, baseStatus),
              to: optionLabel(statusColumn.options, values.facilityStatus),
            },
          ]
        : []),
      ...(groupColumn &&
      values.appendix2 &&
      values.appendix2 !== (baseGroup ?? undefined)
        ? [
            {
              label: groupColumn.label,
              from: optionLabel(groupColumn.options, baseGroup),
              to: optionLabel(groupColumn.options, values.appendix2),
            },
          ]
        : []),
    ];
    if (diffs.length) {
      setConfirmation({ kind: 'facility', fields: values, diffs });
      return;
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
  if (confirmation?.kind === 'facility' && !disabled) {
    const { fields: values, diffs } = confirmation;
    return (
      <>
        <Modal
          open
          title="Cập nhật danh sách cơ sở?"
          maxWidth="max-w-lg"
          fitContent
          onClose={() => {
            if (!busy) setConfirmation(null);
          }}
        >
          <div className="space-y-3 text-sm leading-6">
            <p>
              Báo cáo của <strong>{row.facility.name}</strong> có thông tin cơ
              sở khác trước:
            </p>
            <ul className="border-border divide-border divide-y rounded-lg border">
              {diffs.map((diff) => (
                <li
                  key={diff.label}
                  className="flex flex-wrap items-center gap-x-2 px-3 py-2"
                >
                  <span className="text-muted-foreground w-full text-xs sm:w-32">
                    {diff.label}
                  </span>
                  <span className="text-slate-500">{diff.from}</span>
                  <ArrowRight size={14} className="text-primary" aria-hidden />
                  <span className="font-semibold">{diff.to}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground text-xs">
              Báo cáo luôn lưu thông tin này. Chọn có cập nhật luôn vào danh
              sách cơ sở hay không.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmation(null)}
              className={secondaryButton}
            >
              Quay lại
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => save({ ...values, updateFacility: false })}
              className={secondaryButton}
            >
              Chỉ lưu báo cáo
            </button>
            <button
              type="button"
              autoFocus
              disabled={busy}
              onClick={() => save({ ...values, updateFacility: true })}
              className={primaryButton}
            >
              {busy ? 'Đang lưu…' : 'Lưu và cập nhật danh sách'}
            </button>
          </div>
        </Modal>
        {guard.confirmation}
      </>
    );
  }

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
              thái “{confirmation.kind === 'status' && confirmation.statusLabel}
              ”?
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
        title={report ? 'Sửa báo cáo kiểm tra' : 'Báo cáo kiểm tra'}
        maxWidth="max-w-2xl"
        fitContent
        onClose={close}
      >
        <form noValidate onSubmit={submit} className="space-y-4 text-sm">
          <div className="from-primary/10 to-primary/5 ring-primary/10 flex gap-3 rounded-xl bg-gradient-to-br p-4 ring-1">
            <span className="bg-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm">
              <Building2 size={22} aria-hidden />
            </span>
            <div className="min-w-0 space-y-1.5">
              <p className="text-foreground text-base leading-tight font-semibold">
                {row.facility.name}
              </p>
              <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
                <span className="inline-flex items-center gap-1">
                  <MapPin size={13} aria-hidden />
                  {reportText(row.facility.address)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays size={13} aria-hidden />
                  Đăng ký {reportDate(row.scheduledOn)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <UserRound size={13} aria-hidden />
                  {reportText(row.officerName)}
                </span>
              </div>
            </div>
          </div>
          <FacilityChangesDetail changes={row.facility.changes} />
          <fieldset disabled={busy || disabled} className="space-y-4">
            {!report && !row.postponed && (
              <div
                role="radiogroup"
                aria-label="Kết quả lịch kiểm tra"
                className="grid grid-cols-2 gap-3"
              >
                {[
                  {
                    value: false,
                    icon: CheckCircle2,
                    label: 'Đã kiểm tra',
                    note: 'Nhập kết quả kiểm tra',
                  },
                  {
                    value: true,
                    icon: CalendarClock,
                    label: 'Đã dời lịch',
                    note: 'Cơ sở xin dời ngày kiểm tra',
                  },
                ].map((option) => {
                  const checked = postponing === option.value;
                  return (
                    <label
                      key={option.label}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                        checked
                          ? 'border-primary bg-primary/5 ring-primary/15 ring-2'
                          : 'border-border hover:bg-muted'
                      }`}
                    >
                      <input
                        type="radio"
                        name="report-outcome"
                        checked={checked}
                        onChange={() => setPostponing(option.value)}
                        className="sr-only"
                      />
                      <option.icon
                        size={22}
                        aria-hidden
                        className={
                          checked ? 'text-primary' : 'text-muted-foreground'
                        }
                      />
                      <span>
                        <span className="text-foreground block font-medium">
                          {option.label}
                        </span>
                        <span className="text-muted-foreground block text-xs">
                          {option.note}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
            {!postponing && (
              <>
                <FormSection icon={Building2} title="Thông tin cơ sở">
                  <FacilityFields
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
                    group={
                      groupColumn && {
                        label: groupColumn.label,
                        required: groupColumn.required,
                        options: groupOptions,
                        value: groupValue,
                        onChange: setGroupEdit,
                        hint: report
                          ? 'Lưu cùng báo cáo, không đổi bảng cơ sở.'
                          : 'Tự chọn theo bảng cơ sở; lưu cùng báo cáo.',
                      }
                    }
                  />
                  {insuranceColumn &&
                    fields.insuranceRequired &&
                    reportCustomDraft[insuranceColumn.id] !== 'true' && (
                      <p role="alert" className="text-amber-700">
                        Cơ sở thuộc diện mua bảo hiểm nhưng chưa mua bảo hiểm.
                      </p>
                    )}
                </FormSection>
                <FormSection icon={ClipboardCheck} title="Kết quả kiểm tra">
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
                  <NoteField
                    value={fields.note}
                    onChange={(value) => update('note', value)}
                  />
                </FormSection>
                {penaltyExpanded ? (
                  <FormSection
                    icon={Gavel}
                    title="Xử phạt"
                    aside={
                      !report?.penalty && (
                        <button
                          type="button"
                          onClick={() => setPenaltyExpanded(false)}
                          className="text-muted-foreground hover:text-destructive inline-flex items-center gap-1 text-xs font-medium"
                        >
                          <X size={14} aria-hidden />
                          Bỏ xử phạt
                        </button>
                      )
                    }
                  >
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
                  </FormSection>
                ) : (
                  <button
                    type="button"
                    aria-expanded={false}
                    onClick={() => setPenaltyExpanded(true)}
                    className="border-border text-muted-foreground hover:border-primary hover:text-primary flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-3 text-sm font-medium transition"
                  >
                    <Gavel size={16} aria-hidden />
                    Thêm xử phạt
                  </button>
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
          <div className="border-border flex justify-end gap-2 border-t pt-4">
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
