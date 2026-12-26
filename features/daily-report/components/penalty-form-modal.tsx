import { useState, type FormEvent } from 'react';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { ownerTypeMap, type OwnerType } from '@/shared/constants/enum.constant';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { Modal } from '@/shared/ui/modal';
import { reportDate } from '../date-ranges';
import { useReportAction } from '../hooks/use-report-action';
import { useReportPage } from '../hooks/use-report-page';
import { penaltyApi } from '../penalty.api';
import { parsePenalty, penaltyDraft } from '../penalty-values';
import { reportService } from '../report.service';
import { reportText } from '../report-values';
import type { PenaltyFields } from '../types/penalty.types';
import type { Report, ReportFilter } from '../types/report.types';
import {
  DateRangeFilter,
  LoadError,
  primaryButton,
  ReportSearch,
  secondaryButton,
  validRange,
} from './report-controls';
import { PenaltyFormFields } from './penalty-fields';

export type PenaltyTarget = {
  inspectionId: string;
  facilityName: string;
  address: string | null;
  ownerType: OwnerType | null;
  officerName: string;
  inspectionReportedOn: string;
  penalty: PenaltyFields | null;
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
  const [draft, setDraft] = useState(() => penaltyDraft(target?.penalty));
  const [error, setError] = useState('');
  const { busy, run } = useReportAction(onSaved);
  const close = () => {
    if (!busy) onClose();
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || disabled) return;
    const result = parsePenalty(draft);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setError('');
    void run(
      () => penaltyApi.save(selected.inspectionId, result.fields),
      'Đã lưu xử phạt',
    );
  };
  return (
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
              ownerType: row.facility.ownerType,
              officerName: row.officerName,
              inspectionReportedOn: row.reportedOn,
              penalty: row.penalty,
            });
            setDraft(penaltyDraft(row.penalty));
          }}
        />
      ) : (
        <form noValidate onSubmit={submit} className="space-y-4 text-sm">
          <div className="bg-muted rounded-lg p-3">
            <p className="font-semibold">{selected.facilityName}</p>
            <p className="text-muted-foreground">
              {reportText(selected.address)}
            </p>
            <p className="text-muted-foreground">
              {selected.ownerType
                ? ownerTypeMap[selected.ownerType]
                : 'Chưa rõ loại'}{' '}
              · {reportText(selected.officerName)} · Ngày báo cáo kiểm tra:{' '}
              {reportDate(selected.inspectionReportedOn)}
            </p>
          </div>
          <fieldset disabled={busy || disabled}>
            <PenaltyFormFields draft={draft} onChange={setDraft} />
          </fieldset>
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
              disabled={busy || disabled}
            >
              {busy ? 'Đang lưu…' : 'Lưu xử phạt'}
            </button>
          </div>
        </form>
      )}
    </Modal>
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
