import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useAppData } from '@/features/dashboard/context/app-data-provider';
import { useColumnGroups } from '@/features/table-column/hooks/use-column-groups';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { inputClass } from '@/shared/ui/form-classes';
import { Modal } from '@/shared/ui/modal';
import { useTableColumns } from '@/shared/ui/data-table/use-table-columns';
import type { FacilityFilters } from '../../facility.api';
import { facilityService } from '../../facility.service';
import type { FacilityInRowType } from '../../types/facility.types';
import {
  applySavedChanges,
  batchChanges,
  countMissingRequired,
  emptyDraftTable,
  industryFields,
  pickField,
  quickEditColumns,
  updateDrafts,
} from './quick-edit-drafts';
import type { QuickEditColumn } from './quick-edit-drafts';
import { QuickEditGrid } from './quick-edit-grid';
import { useWardOptions } from '../../wards';

type QuickEditModalProps = {
  batchId: string;
  scope: 'mine' | 'all';
  accountId?: string;
  filters: FacilityFilters;
  onClose: (saved: boolean) => void;
};

export function QuickEditModal({ onClose, ...selection }: QuickEditModalProps) {
  const [{ batchId, scope, accountId, filters }] = useState(() => selection);
  const [rows, setRows] = useState<FacilityInRowType[]>([]);
  const [drafts, setDrafts] = useState(emptyDraftTable);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [hasSaved, setHasSaved] = useState(false);
  const toast = useToast();
  const navigation = useLeaveGuard(drafts.changedCount > 0);
  useEffect(() => {
    searchRef.current?.focus();
  }, []);
  const layout = useTableLayout('facility');
  const groups = useColumnGroups('facility');
  const { industryData, industryOptions } = useAppData();
  const wardOptions = useWardOptions();
  const fieldByIndustry = useMemo(
    () => industryFields(industryData),
    [industryData],
  );
  const listColumns = useMemo(
    () =>
      quickEditColumns(
        layout.data ?? [],
        groups.data ?? [],
        industryData,
        wardOptions,
      ),
    [layout.data, groups.data, industryData, wardOptions],
  );
  const { visibleColumns } = useTableColumns<FacilityInRowType>(
    scope === 'mine' ? 'my-facility-table' : 'all-facility-table',
    listColumns.map(({ id, label }) => ({ id, header: label })),
  );
  const columnKey = visibleColumns.map(({ id }) => id).join();
  const columns = useMemo(() => {
    const byId = new Map(listColumns.map((column) => [column.id, column]));
    const ids = columnKey.split(',');
    return ids.flatMap((id): QuickEditColumn[] => {
      const column = byId.get(id);
      if (!column) return [];
      if (column.kind !== 'field' || ids.includes('industry')) return [column];
      return [
        {
          ...column,
          kind: 'readonly',
          editor: undefined,
          value: undefined,
          read: (row) => row.field?.name ?? '',
        },
      ];
    });
  }, [listColumns, columnKey]);
  const facilities = useResource(
    batchId,
    async () => {
      const params = { ...filters, batchId, page: 1, pageSize: 0 };
      if (scope === 'all') return facilityService.getAllFacilityList(params);
      if (!accountId) throw new Error('Missing facility account');
      return facilityService.getMyFacilityList({ ...params, accountId });
    },
    { onSuccess: (data) => setRows(data.facilityList) },
  );

  const invalidCount = useMemo(
    () => drafts.invalidCount + countMissingRequired(rows, columns, drafts),
    [drafts, rows, columns],
  );

  const visibleRows = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase('vi');
    if (!keyword) return rows;
    return rows.filter((row) =>
      [row.name, row.pc07RecordCode, row.commandCenter.code].some((value) =>
        value?.toLocaleLowerCase('vi').includes(keyword),
      ),
    );
  }, [query, rows]);

  const edit = useCallback(
    (
      targets: readonly FacilityInRowType[],
      column: QuickEditColumn,
      values: string[],
    ) => {
      if (savingRef.current) return;
      if (column.kind !== 'field') {
        setDrafts((current) => updateDrafts(current, targets, column, values));
        return;
      }
      const industry = columns.find(({ id }) => id === 'industry');
      if (!industry) return;
      setDrafts((current) =>
        pickField(current, targets[0], industry, fieldByIndustry, values[0]),
      );
    },
    [columns, fieldByIndustry],
  );

  const close = () => {
    if (savingRef.current || confirmOpen) return;
    if (drafts.changedCount) setConfirmOpen(true);
    else onClose(hasSaved);
  };

  const save = async () => {
    if (savingRef.current || !drafts.changedCount || invalidCount) return false;
    const body = batchChanges(drafts);
    savingRef.current = true;
    setSaving(true);
    try {
      const { saved, failed } = await facilityService.batchUpdate(
        batchId,
        body,
      );
      const savedIds = new Set(saved);
      const savedChanges = new Map(
        body.items
          .filter(({ facilityId }) => savedIds.has(facilityId))
          .map(({ facilityId, changes }) => [facilityId, changes]),
      );
      if (savedChanges.size) {
        const industryLabels = new Map(
          industryOptions.map(({ value, label }) => [value, label]),
        );
        setRows((current) =>
          current.map((row) => {
            const changes = savedChanges.get(row.id);
            return changes
              ? applySavedChanges(row, changes, fieldByIndustry, industryLabels)
              : row;
          }),
        );
        setHasSaved(true);
        toast.success({
          title: 'Lưu thành công',
          message: `Đã lưu ${savedChanges.size} cơ sở.`,
        });
      }
      const remainingRows = new Map(drafts.rows);
      const remainingFields = new Map(drafts.fields);
      let changedCount = drafts.changedCount;
      for (const id of savedChanges.keys()) {
        changedCount -= remainingRows.get(id)?.size ?? 0;
        remainingRows.delete(id);
        remainingFields.delete(id);
      }
      const rowErrors = new Map(
        failed
          .filter(({ facilityId }) => remainingRows.has(facilityId))
          .map(({ facilityId, message }) => [facilityId, message]),
      );
      setDrafts({
        rows: remainingRows,
        fields: remainingFields,
        changedCount,
        invalidCount: 0,
        rowErrors,
      });
      return changedCount === 0;
    } catch (error) {
      console.error('Facility batch update failed:', error);
      return false;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const loading = facilities.loading || layout.loading || groups.loading;
  const loadError = facilities.error || layout.error;

  return (
    <>
      <Modal
        open
        title="Sửa nhanh cơ sở"
        onClose={close}
        closeOnEscape={!confirmOpen}
        showCloseButton={!saving}
        maxWidth="max-w-[96vw]"
        heightClassName="h-[92vh]"
      >
        <div className="flex h-full min-h-0 flex-col gap-3">
          <div className="relative w-full max-w-sm">
            <Search
              size={16}
              className="text-muted-foreground pointer-events-none absolute top-3 left-3"
            />
            <input
              type="search"
              ref={searchRef}
              aria-label="Tìm theo tên cơ sở, mã PC07 hoặc mã chỉ huy"
              placeholder="Tìm tên cơ sở, mã PC07, mã chỉ huy"
              className={`${inputClass()} pl-9`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          {loading ? (
            <p
              role="status"
              className="text-muted-foreground flex-1 py-4 text-sm"
            >
              Đang tải dữ liệu cơ sở...
            </p>
          ) : loadError ? (
            <div className="flex-1 py-4 text-sm">
              <p role="alert">Không thể tải dữ liệu sửa nhanh cơ sở.</p>
              <button
                type="button"
                className="text-primary mt-2 font-medium hover:underline"
                onClick={() => {
                  if (facilities.error) facilities.retry();
                  if (layout.error) layout.retry();
                }}
              >
                Thử lại
              </button>
            </div>
          ) : (
            <QuickEditGrid
              rows={visibleRows}
              columns={columns}
              drafts={drafts}
              disabled={saving}
              onEdit={edit}
            />
          )}
          <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-3">
            <div
              role="status"
              className="text-muted-foreground flex flex-wrap gap-3 text-sm"
            >
              <span>Đã sửa {drafts.changedCount} ô</span>
              {drafts.rowErrors.size > 0 && (
                <span className="text-red-600">
                  {drafts.rowErrors.size} dòng lỗi
                </span>
              )}
            </div>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                className="border-border text-foreground hover:bg-muted h-10 rounded-lg border px-4 text-sm font-medium transition disabled:opacity-50"
                onClick={close}
                disabled={saving}
              >
                Hủy
              </button>
              <button
                type="button"
                className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-lg px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
                onClick={save}
                disabled={saving || !drafts.changedCount || invalidCount > 0}
              >
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      </Modal>
      <LeaveGuardModal
        open={!!navigation.target}
        busy={saving}
        canSave={!invalidCount}
        onStay={navigation.stay}
        onDiscard={navigation.leave}
        onSave={async () => {
          if (await save()) navigation.leave();
        }}
      />
      <ConfirmModal
        open={confirmOpen}
        title="Xác nhận hủy"
        confirmLabel="Bỏ thay đổi"
        loadingLabel="Đang xử lý..."
        isLoading={false}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => onClose(hasSaved)}
      >
        Bỏ các thay đổi chưa lưu?
      </ConfirmModal>
    </>
  );
}
