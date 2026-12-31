'use client';

import { formatDate } from '@/shared/format-date';
import { OfficerFacilities } from './officer-facilities';
import { ScheduleImport } from './schedule-import-dialog';
import { ScheduleExport } from './schedule-export-button';
import { CalendarPlus, CheckSquare, FileText } from 'lucide-react';
import { loadSchedules } from '../schedule-pages';
import { useState } from 'react';
import { RegistrationDocsDialog } from '@/features/inspection-docs/components/registration-docs-dialog';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { DataTable } from '@/shared/ui/data-table';
import {
  currentStatMonth,
  statMonthRange,
} from '@/features/inspection/schedule-month';
import { getInspectionColumns } from './schedule-columns';
import { ScheduleFilters } from './schedule-filters';
import { MonthStatistics } from './schedule-statistics';
import { RegistrationForm } from './schedule-form';

import { useInspectionSchedule } from '../hooks/use-inspection-schedule';
import type { InspectionSchedule } from '../types/inspection.types';
import { useScheduleHeaderFilters } from '../hooks/use-schedule-header-filters';
import { useScheduleSelection } from '../hooks/use-schedule-selection';
import { arrangeColumns } from '@/features/table-column/arrange-columns';
import { useColumnGroups } from '@/features/table-column/hooks/use-column-groups';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
export default function InspectionSchedulePage() {
  const {
    isAuthLoading,
    toast,
    accountId,
    isAdmin,
    isManager,
    canAct,
    canViewStatistics,
    currentMonth,
    range,
    setRange,
    officerFilter,
    setOfficerFilter,
    statusList,
    setStatusList,
    headerFilters,
    setHeaderFilters,
    changeHeaderFilter,
    sorting,
    setSorting,
    changeSorting,
    query,
    setQuery,
    setKeyword,
    page,
    setPage,
    pageSize,
    setPageSize,
    setRefresh,
    formState,
    setFormState,
    deleting,
    setDeleting,
    isDeleting,
    validRange,
    rangeLabel,
    defaults,
    changeRange,
    activeOfficer,
    batchResource,
    officersResource,
    statsResource,
    filters,
    listResource,
    selectionScope,
    activeBatch,
    hasActiveFilters,
    handleSaved,
    handleConfirmDelete,
  } = useInspectionSchedule();
  const layout = useTableLayout('schedule');
  const groups = useColumnGroups('schedule');
  const facilityLayout = useTableLayout('facility');
  const selection = useScheduleSelection(
    selectionScope,
    listResource.data?.facilityList,
  );
  const [docsOpen, setDocsOpen] = useState(false);
  const [selectingMonth, setSelectingMonth] = useState(false);

  const [pickedMonth, setPickedMonth] = useState(selection.currentMonth);
  const docsOfficerId = isAdmin ? activeOfficer : accountId;
  const docsSchedules = selection.selectedSchedules.filter(
    (schedule) => schedule.accountId === docsOfficerId,
  );
  const officerHint =
    isAdmin && !activeOfficer
      ? 'Chọn một cán bộ ở bộ lọc để tạo hồ sơ'
      : undefined;

  async function selectWholeMonth() {
    const [year, month] = pickedMonth.split('-').map(Number);
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    setSelectingMonth(true);
    try {
      const rows = await loadSchedules({
        ...filters,
        accountId: isManager ? docsOfficerId : filters.accountId,
        from: `${pickedMonth}-01`,
        to: `${pickedMonth}-${String(last).padStart(2, '0')}`,
      });
      const inMonth = rows.filter(
        (row) =>
          row.accountId === docsOfficerId &&
          row.inspectionDay?.startsWith(pickedMonth),
      );
      selection.selectOnly(inMonth);
      toast.success({
        title: `Đã chọn ${inMonth.length} lịch trong tháng ${month}/${year}`,
        message: inMonth.length
          ? 'Bấm "Tạo hồ sơ đăng ký" để tạo file.'
          : 'Không có lịch nào trong tháng đã chọn.',
      });
    } catch (error) {
      toast.error({
        title: 'Không chọn được',
        message:
          error instanceof Error && error.message
            ? error.message
            : 'Không tải được lịch trong tháng.',
      });
    } finally {
      setSelectingMonth(false);
    }
  }
  const columnFilters = useScheduleHeaderFilters({
    selected: headerFilters,
    onChange: changeHeaderFilter,
    statusList,
    onStatusChange: (nextStatuses) => {
      setStatusList(nextStatuses);
      setPage(1);
    },
    isManager,
    officers: officersResource.data ?? [],
    layout: layout.data,
    facilityLayout: facilityLayout.data,
  });
  if (isAuthLoading) return null;

  const columns = getInspectionColumns({
    isAdmin,
    isManager,
    showActions: canAct,
    isDeleting,
    onEdit: (schedule) => setFormState({ mode: 'edit', schedule }),
    onDelete: (schedule) => setDeleting(schedule),
  });
  const managedColumns = new Map(layout.data?.map((item) => [item.id, item]));
  const tableColumns = layout.loading
    ? []
    : arrangeColumns(
        columns,
        layout.data,
        facilityLayout.data,
        groups.data,
      ).map((column) => {
        const item = managedColumns.get(column.id);
        return item
          ? {
              ...column,
              ...(item.sourceKey === 'name' && {
                width: '260px',
                cell: ({ facility }: InspectionSchedule) => (
                  <p className="font-medium">{facility.name}</p>
                ),
              }),
              sort: {
                key: item.builtin ? item.id : `column:${item.id}`,
              },
              filter: columnFilters.get(item.id),
            }
          : column;
      });
  const rows = (listResource.data?.facilityList ?? []).map((row) => ({
    ...row,
    customValues: row.scheduleValues,
  }));

  return (
    <div className="flex h-full min-w-0 flex-col gap-2">
      <header className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto sm:flex-wrap">
          <ScheduleExport
            filters={filters}
            isManager={isManager}
            disabled={!validRange || isAuthLoading || !accountId}
            className={`w-full justify-center sm:w-auto sm:justify-start ${canAct ? '' : 'col-span-2 sm:col-span-1'}`}
          />
          {canAct && (
            <ScheduleImport
              key={JSON.stringify([activeBatch?.id, activeOfficer, accountId])}
              batchId={activeBatch?.id}
              templateOfficerId={isAdmin ? activeOfficer : accountId}
              scopeOfficerId={isAdmin ? undefined : accountId}
              className="w-full justify-center sm:w-auto sm:justify-start"
              onSaved={(count, entries) => {
                const outside =
                  validRange &&
                  entries.some(
                    ({ date }) => date < range.from || date > range.to,
                  );
                toast.success({
                  title: 'Đã nhập ' + count + ' lịch kiểm tra',
                  message: outside
                    ? 'Một số ngày kiểm tra nằm ngoài khoảng ngày đang xem.'
                    : 'Danh sách và số liệu đang được cập nhật.',
                });
                setRefresh((value) => value + 1);
              }}
            />
          )}
          <div className="col-span-2 flex min-w-0 items-center gap-2">
            <input
              type="month"
              aria-label="Tháng cần chọn"
              value={pickedMonth}
              disabled={selectingMonth}
              onChange={(event) => setPickedMonth(event.target.value)}
              className="border-border bg-background text-foreground focus:border-primary h-9 min-w-0 flex-1 rounded-lg border px-2 text-sm outline-none disabled:opacity-50 sm:w-40 sm:flex-none"
            />
            <button
              type="button"
              disabled={
                selectingMonth ||
                isAuthLoading ||
                !accountId ||
                !docsOfficerId ||
                !pickedMonth
              }
              title={officerHint}
              onClick={selectWholeMonth}
              className="border-border bg-background hover:bg-muted inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckSquare size={16} aria-hidden />
              {selectingMonth ? 'Đang chọn…' : 'Chọn hết tháng'}
            </button>
          </div>
          <button
            type="button"
            disabled={docsSchedules.length === 0}
            title={officerHint}
            onClick={() => setDocsOpen(true)}
            className="border-border bg-background hover:bg-muted col-span-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:justify-start"
          >
            <FileText size={16} aria-hidden />
            Tạo hồ sơ đăng ký ({docsSchedules.length})
          </button>
          {canAct && (
            <button
              type="button"
              disabled={!activeBatch}
              title={
                activeBatch === null
                  ? 'Cần có đợt đang mở để đăng ký lịch kiểm tra'
                  : undefined
              }
              onClick={() => setFormState({ mode: 'create' })}
              className="bg-primary hover:bg-primary-hover col-span-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:justify-start"
            >
              <CalendarPlus size={16} aria-hidden />
              Đăng ký lịch kiểm tra
            </button>
          )}
        </div>
      </header>

      {officerHint && (
        <p className="text-muted-foreground shrink-0 text-sm">{officerHint}.</p>
      )}

      {canAct && batchResource.error && (
        <p
          role="alert"
          className="text-destructive flex shrink-0 items-center gap-2 text-sm"
        >
          Không thể tải thông tin đợt đang mở.
          <button
            type="button"
            onClick={batchResource.retry}
            className="border-border text-foreground hover:bg-muted inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium transition"
          >
            Thử lại
          </button>
        </p>
      )}

      {canAct && activeBatch === null && (
        <p className="text-muted-foreground shrink-0 text-sm">
          Cần có đợt đang mở để đăng ký lịch kiểm tra. Danh sách vẫn dùng bình
          thường.
        </p>
      )}

      {validRange && canViewStatistics && (
        <MonthStatistics
          rangeLabel={rangeLabel}
          data={statsResource.data}
          loading={statsResource.loading}
          error={statsResource.error}
          onRetry={statsResource.retry}
          showOfficerBreakdown={isManager && !officerFilter}
        />
      )}

      <ScheduleFilters
        range={range}
        onRangeChange={changeRange}
        month={range.from ? currentStatMonth(range.from) : currentMonth}
        currentMonth={currentMonth}
        onMonthChange={(next) => changeRange(statMonthRange(next))}
        isManager={isManager}
        officers={officersResource.data ?? []}
        officersError={officersResource.error}
        onRetryOfficers={officersResource.retry}
        officerId={officerFilter}
        onOfficerChange={(nextId) => {
          setOfficerFilter(nextId);
          setPage(1);
        }}
        statusList={statusList}
        onStatusChange={(nextStatuses) => {
          setStatusList(nextStatuses);
          setPage(1);
        }}
        query={query}
        onQueryChange={setQuery}
        hasActiveFilters={hasActiveFilters}
        onSearchSubmit={() => {
          setKeyword(query.trim());
          setPage(1);
        }}
        onResetFilters={() => {
          setRange(defaults);
          setQuery('');
          setKeyword('');
          setStatusList([]);
          setOfficerFilter('');
          setHeaderFilters({});
          setSorting(undefined);
          setPage(1);
        }}
      />

      {isAdmin && activeBatch && activeOfficer && (
        <OfficerFacilities
          key={activeOfficer}
          batch={activeBatch}
          officerId={activeOfficer}
        />
      )}
      {listResource.error ? (
        <div
          role="alert"
          className="border-border bg-card text-destructive flex shrink-0 items-center gap-2 rounded-xl border p-3 text-sm"
        >
          Không thể tải lịch kiểm tra.
          <button
            type="button"
            onClick={listResource.retry}
            className="border-border text-foreground hover:bg-muted inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium transition"
          >
            Thử lại
          </button>
        </div>
      ) : (
        <div className="min-h-96 min-w-0 flex-1">
          <DataTable
            tableId={
              isManager
                ? 'inspection-schedules-manager'
                : 'inspection-schedules-mine'
            }
            columns={tableColumns}
            data={rows}
            sorting={sorting}
            onSortChange={changeSorting}
            getRowId={(row) => row.id}
            selectable
            selectedRowIds={selection.selectedIds}
            onSelectionChange={selection.changeSelection}
            loading={listResource.loading}
            emptyMessage={
              !validRange
                ? 'Vui lòng chọn đủ ngày và bảo đảm ngày bắt đầu không sau ngày kết thúc.'
                : hasActiveFilters
                  ? 'Không tìm thấy lịch kiểm tra phù hợp.'
                  : `Chưa có lịch kiểm tra nào ${rangeLabel}.`
            }
            pagination={{
              page,
              pageSize,
              totalItems: listResource.data?.totalItems ?? 0,
              onPageChange: setPage,
              onPageSizeChange: (nextSize) => {
                if (pageSize === nextSize) return;
                setPageSize(nextSize);
                setPage(1);
              },
            }}
          />
        </div>
      )}

      {formState && (formState.mode === 'edit' || activeBatch) && (
        <RegistrationForm
          mode={formState.mode}
          batch={activeBatch ?? null}
          isAdmin={isAdmin}
          accountId={accountId}
          officers={officersResource.data ?? []}
          officersError={officersResource.error}
          onRetryOfficers={officersResource.retry}
          initialSchedule={
            formState.mode === 'edit' ? formState.schedule : undefined
          }
          onSaved={handleSaved}
          onClose={() => setFormState(null)}
        />
      )}

      {docsOpen && docsOfficerId && (
        <RegistrationDocsDialog
          schedules={docsSchedules}
          officerId={docsOfficerId}
          onClose={() => setDocsOpen(false)}
        />
      )}

      <ConfirmModal
        open={Boolean(deleting)}
        title="Xóa lịch kiểm tra"
        confirmLabel="Xóa lịch"
        loadingLabel="Đang xóa..."
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleting(null)}
      >
        Bạn có chắc chắn muốn xóa lịch kiểm tra cơ sở{' '}
        <strong>{deleting?.facility.name}</strong> ngày{' '}
        <strong>{formatDate(deleting?.inspectionDay ?? null)}</strong> không?
      </ConfirmModal>
    </div>
  );
}
