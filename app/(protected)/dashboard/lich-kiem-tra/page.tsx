'use client';

import { CalendarPlus } from 'lucide-react';
import { useRef, useState } from 'react';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { DataTable } from '@/components/ui/data-table';
import { Role } from '@/lib/constant/enum.constant';
import { inspectionService } from '@/lib/features/inspection/inspection.service';
import type {
  InspectionSchedule,
  InspectionStatus,
} from '@/lib/features/inspection/inspection.types';
import {
  currentStatMonth,
  formatIsoDateVi,
  formatStatMonth,
  formatStatMonthRange,
  isSameStatMonth,
  statMonthRange,
  todayInVietnam,
  type StatMonth,
} from '@/lib/features/inspection/schedule-month';
import { useAuth } from '@/lib/hooks/useContext/auth/use-auth';
import { useToast } from '@/lib/hooks/useContext/toast/use-toast';
import { getInspectionColumns } from './columns';
import { ScheduleFilters } from './filters';
import { MonthStatistics } from './month-statistics';
import { RegistrationForm } from './registration-form';
import { useResource } from './use-resource';

type FormState =
  { mode: 'create' } | { mode: 'edit'; schedule: InspectionSchedule };

export default function InspectionSchedulePage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const toast = useToast();
  const roles = user?.roles ?? [];
  const accountId = user?.accountId ?? '';
  const isAdmin = roles.includes(Role.ADMIN);
  const isLeaderOrDeputy =
    roles.includes(Role.LEADER) || roles.includes(Role.DEPUTY);
  const isManager = isAdmin || isLeaderOrDeputy;
  const canAct = isAdmin || roles.includes(Role.INSPECTION_OFFICER);
  const canViewStatistics = isManager || canAct;

  const [currentMonth] = useState<StatMonth>(() =>
    currentStatMonth(todayInVietnam()),
  );
  const [month, setMonth] = useState<StatMonth>(currentMonth);
  const [officerFilter, setOfficerFilter] = useState('');
  const [statusList, setStatusList] = useState<InspectionStatus[]>([]);
  const [query, setQuery] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [refresh, setRefresh] = useState(0);

  const [formState, setFormState] = useState<FormState | null>(null);
  const [deleting, setDeleting] = useState<InspectionSchedule | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteInProgress = useRef(false);

  const range = statMonthRange(month);
  const activeOfficer = isManager ? officerFilter || undefined : undefined;
  const statusKey = [...statusList].sort().join(',');

  const batchResource = useResource(
    !isAuthLoading && accountId && canAct ? `batch::${accountId}` : null,
    () => inspectionService.getRegistrationBatch(),
  );

  const officersResource = useResource(
    !isAuthLoading && accountId && isManager ? `officers::${accountId}` : null,
    () => inspectionService.getOfficers(),
  );

  const statsKey =
    !isAuthLoading && accountId && canViewStatistics
      ? `stats::${accountId}::${isManager}::${range.from}::${range.to}::${activeOfficer ?? ''}::${refresh}`
      : null;
  const statsResource = useResource(statsKey, () =>
    inspectionService.getStatistics({
      from: range.from,
      to: range.to,
      accountId: activeOfficer,
    }),
  );

  const listKey =
    !isAuthLoading && accountId
      ? `list::${accountId}::${isManager}::${range.from}::${range.to}::${page}::${pageSize}::${keyword}::${activeOfficer ?? ''}::${statusKey}::${refresh}`
      : null;
  const listResource = useResource(
    listKey,
    () =>
      inspectionService.listSchedules({
        isManager,
        page,
        pageSize,
        key: keyword,
        from: range.from,
        to: range.to,
        statusList,
        accountId: activeOfficer,
      }),
    {
      onSuccess: (data) => {
        if (data.facilityList.length === 0 && page > 1) {
          setPage((current) => (current > 1 ? current - 1 : current));
        }
      },
    },
  );

  const activeBatch = batchResource.data;
  const hasActiveFilters = Boolean(
    keyword || statusList.length > 0 || (isManager && officerFilter),
  );

  function handleSaved(savedDate: string, mode: 'create' | 'edit') {
    setFormState(null);
    const savedMonth = currentStatMonth(savedDate);
    const isOutside = !isSameStatMonth(savedMonth, month);
    const title =
      mode === 'create'
        ? 'Đã đăng ký lịch kiểm tra'
        : 'Đã cập nhật lịch kiểm tra';
    const message = isOutside
      ? `Lịch ngày ${formatIsoDateVi(savedDate)} thuộc ${formatStatMonth(savedMonth)} (${formatStatMonthRange(savedMonth)}), ngoài tháng đang xem.`
      : `Lịch ngày ${formatIsoDateVi(savedDate)} đã được lưu.`;

    if (isOutside) {
      toast.info({ title, message, duration: 6000 });
    } else {
      toast.success({ title, message });
    }
    if (mode === 'create') setPage(1);
    setRefresh((current) => current + 1);
  }

  async function handleConfirmDelete() {
    if (!deleting || deleteInProgress.current) return;
    deleteInProgress.current = true;
    setIsDeleting(true);
    try {
      await inspectionService.remove(deleting.id);
      const shouldStepBack =
        listResource.data?.facilityList.length === 1 && page > 1;
      toast.success({
        title: 'Đã xóa lịch kiểm tra',
        message: `Đã xóa lịch kiểm tra ${deleting.facility.name}.`,
      });
      setDeleting(null);
      if (shouldStepBack) setPage((current) => current - 1);
      setRefresh((current) => current + 1);
    } catch {
      // axiosAuth đã hiện thông báo lỗi.
    } finally {
      deleteInProgress.current = false;
      setIsDeleting(false);
    }
  }

  if (isAuthLoading) return null;

  const columns = getInspectionColumns({
    isManager,
    showActions: canAct,
    isDeleting,
    onEdit: (schedule) => setFormState({ mode: 'edit', schedule }),
    onDelete: (schedule) => setDeleting(schedule),
  });

  return (
    <div className="flex h-full min-w-0 flex-col gap-2">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <h1 className="text-foreground text-xl font-bold tracking-tight">
          {isManager ? 'Đăng ký lịch kiểm tra' : 'Lịch kiểm tra của tôi'}
        </h1>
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
            className="bg-primary hover:bg-primary-hover inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CalendarPlus size={16} aria-hidden />
            Đăng ký lịch kiểm tra
          </button>
        )}
      </header>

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

      {canViewStatistics && (
        <MonthStatistics
          month={month}
          data={statsResource.data}
          loading={statsResource.loading}
          error={statsResource.error}
          onRetry={statsResource.retry}
          showOfficerBreakdown={isManager && !officerFilter}
        />
      )}

      <ScheduleFilters
        month={month}
        currentMonth={currentMonth}
        onMonthChange={(nextMonth) => {
          setMonth(nextMonth);
          setPage(1);
        }}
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
          setQuery('');
          setKeyword('');
          setStatusList([]);
          setOfficerFilter('');
          setPage(1);
        }}
      />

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
            columns={columns}
            data={listResource.data?.facilityList ?? []}
            getRowId={(row) => row.id}
            loading={listResource.loading}
            emptyMessage={
              hasActiveFilters
                ? 'Không tìm thấy lịch kiểm tra phù hợp.'
                : `Chưa có lịch kiểm tra nào trong ${formatStatMonth(month)}.`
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
        <strong>{formatIsoDateVi(deleting?.inspectionDay ?? null)}</strong>{' '}
        không?
      </ConfirmModal>
    </div>
  );
}
