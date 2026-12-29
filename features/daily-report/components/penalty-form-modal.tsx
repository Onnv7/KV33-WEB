import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import { FacilityRoleValues } from '@/features/facility/components/facility-role-values';
import { useState, type FormEvent } from 'react';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { CustomValueGroups } from '@/features/table-column/components/custom-value-sections';
import {
  customDraft,
  editableColumns,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import type { CustomValues } from '@/features/table-column/types/table-column.types';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { Modal } from '@/shared/ui/modal';
import { reportDate } from '../date-ranges';
import { useReportAction } from '../hooks/use-report-action';
import { useReportPage } from '../hooks/use-report-page';
import { penaltyApi } from '../penalty.api';
import { reportService } from '../report.service';
import { reportText } from '../report-values';
import type { ReportPenalty } from '../types/penalty.types';
import type { Report, ReportFilter } from '../types/report.types';
import {
  DateRangeFilter,
  LoadError,
  primaryButton,
  ReportSearch,
  secondaryButton,
  validRange,
} from './report-controls';

export type PenaltyTarget = {
  inspectionId: string;
  facilityName: string;
  address: string | null;
  facilityValues: CustomValues | null;
  officerName: string;
  inspectionReportedOn: string;
  penalty: Pick<ReportPenalty, 'customValues'> | null;
  customValues?: CustomValues | null;
};

export function PenaltyFormModal({
  target,
  onClose,
  onSaved,
  disabled = false,
}: {
  target?: PenaltyTarget;
  onClose: () => void;
  onSaved: () => void;
  disabled?: boolean;
}) {
  const [selected, setSelected] = useState(target);
  const [customEdits, setCustomEdits] = useState<CustomDraft>({});
  const [error, setError] = useState('');
  const layout = useTableLayout('penalty');
  const { busy, run } = useReportAction(onSaved);
  const customColumns = layout.data ? editableColumns(layout.data) : [];
  const customValuesDraft: CustomDraft = {
    ...customDraft(
      layout.data ?? [],
      selected?.customValues ?? selected?.penalty?.customValues,
    ),
    ...customEdits,
  };
  const guard = useDirtyClose(
    selected !== target ||
      JSON.stringify(customValuesDraft) !==
        JSON.stringify(
          customDraft(
            layout.data ?? [],
            selected?.customValues ?? selected?.penalty?.customValues,
          ),
        ),
    onClose,
  );
  const close = () => {
    if (!busy) guard.close();
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || disabled || layout.loading) return;
    if (!layout.data || layout.error) return;
    const parsed = parseCustomDraft(layout.data, customValuesDraft);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    const body = { customValues: parsed.values };
    setError('');
    void run(
      () => penaltyApi.save(selected.inspectionId, body),
      'Đã lưu xử phạt',
    );
  };
  return (
    <>
      <Modal
        open
        title={target?.penalty ? 'Sửa xử phạt' : 'Thêm xử phạt'}
        maxWidth="max-w-4xl"
        fitContent
        onClose={close}
      >
        {!selected ? (
          <InspectionPicker
            onSelect={(row) => {
              setSelected({
                inspectionId: row.id,
                facilityName: row.facility.name,
                address: row.facility.address,
                facilityValues: row.facilityValues,
                officerName: row.officerName,
                inspectionReportedOn: row.reportedOn,
                penalty: row.penalty,
                customValues: row.penalty?.customValues,
              });
              setCustomEdits({});
            }}
          />
        ) : (
          <form noValidate onSubmit={submit} className="space-y-4 text-sm">
            <div className="bg-muted rounded-lg p-3">
              <p className="font-semibold">{selected.facilityName}</p>
              <p className="text-muted-foreground">
                {reportText(selected.address)}
              </p>
              <FacilityRoleValues values={selected.facilityValues} />
              <p className="text-muted-foreground">
                {reportText(selected.officerName)} · Ngày báo cáo kiểm tra:{' '}
                {reportDate(selected.inspectionReportedOn)}
              </p>
            </div>
            {layout.loading ? (
              <p role="status">
                Đang tải các cột xử phạt. Vui lòng chờ trước khi lưu.
              </p>
            ) : layout.error || !layout.data ? (
              <p className="text-destructive flex items-center gap-2 text-sm">
                Không tải được các cột xử phạt. Vui lòng thử lại trước khi lưu.
                <button
                  type="button"
                  className="underline"
                  onClick={layout.retry}
                >
                  Thử lại
                </button>
              </p>
            ) : customColumns.length === 0 ? (
              <p className="text-muted-foreground">Chưa có cột nào để nhập.</p>
            ) : (
              <CustomValueGroups
                table="penalty"
                columns={layout.data}
                draft={customValuesDraft}
                onChange={setCustomEdits}
                disabled={busy || disabled}
              />
            )}
            {disabled && (
              <p role="alert" className="text-destructive">
                Đã hết giờ nhập báo cáo hoặc báo cáo đã khóa.
              </p>
            )}
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={secondaryButton}
                onClick={close}
                disabled={busy}
              >
                Hủy
              </button>
              <button
                type="submit"
                className={primaryButton}
                disabled={
                  busy ||
                  disabled ||
                  layout.loading ||
                  !layout.data ||
                  Boolean(layout.error)
                }
              >
                {busy ? 'Đang lưu…' : 'Lưu xử phạt'}
              </button>
            </div>
          </form>
        )}
      </Modal>
      {guard.confirmation}
    </>
  );
}

function InspectionPicker({ onSelect }: { onSelect: (row: Report) => void }) {
  const list = useReportPage<Report, ReportFilter>(
    'penalty-picker',
    () => {
      const to = todayInVietnam();
      const start = new Date(`${to}T00:00:00Z`);
      start.setUTCDate(start.getUTCDate() - 29);
      return {
        from: start.toISOString().slice(0, 10),
        to,
        withoutPenalty: true,
      };
    },
    reportService.list,
    validRange,
  );
  const columns: ColumnDef<Report>[] = [
    {
      id: 'facility',
      header: 'Cơ sở',
      cell: (row) => (
        <div>
          <p className="font-medium">{row.facility.name}</p>
          <p className="text-muted-foreground">
            {reportText(row.facility.address)}
          </p>
        </div>
      ),
    },
    { id: 'officer', header: 'Cán bộ', cell: (row) => row.officerName },
    {
      id: 'date',
      header: 'Ngày báo cáo kiểm tra',
      cell: (row) => reportDate(row.reportedOn),
    },
    {
      id: 'select',
      header: 'Thao tác',
      cell: (row) => (
        <button
          type="button"
          className={secondaryButton}
          onClick={() => onSelect(row)}
        >
          Chọn
        </button>
      ),
    },
  ];
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">Chọn báo cáo kiểm tra</p>
      <DateRangeFilter range={list.filters} onChange={list.changeFilters} />
      <ReportSearch
        onSearch={(keyword) =>
          list.changeFilters({ keyword: keyword || undefined })
        }
      />
      {validRange(list.filters) &&
        (list.error ? (
          <LoadError retry={list.retry}>
            Không tải được báo cáo kiểm tra.
          </LoadError>
        ) : (
          <div className="min-h-80">
            <DataTable
              tableId="penalty-inspection-picker"
              columns={columns}
              data={list.data?.items ?? []}
              loading={list.loading}
              getRowId={(row) => row.id}
              pagination={list.pagination}
            />
          </div>
        ))}
    </div>
  );
}
