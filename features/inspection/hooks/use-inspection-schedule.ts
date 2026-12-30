'use client';

import { formatDate } from '@/shared/format-date';
import { useRef, useState } from 'react';
import { Role } from '@/shared/constants/enum.constant';
import { accountApi } from '@/features/account/account.api';
import { inspectionService } from '@/features/inspection/inspection.service';
import type {
  InspectionSchedule,
  InspectionStatus,
} from '@/features/inspection/types/inspection.types';
import {
  currentStatMonth,
  statMonthRange,
  todayInVietnam,
  type StatMonth,
} from '@/features/inspection/schedule-month';
import { useAuth } from '@/features/auth/context/use-auth';
import { useToast } from '@/shared/toast/use-toast';
import { useResource } from '@/shared/hooks/use-resource';
import type { TableSorting } from '@/shared/ui/data-table';
import { scheduleFilterParams } from './use-schedule-header-filters';

type FormState =
  { mode: 'create' } | { mode: 'edit'; schedule: InspectionSchedule };

export function useInspectionSchedule() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const toast = useToast();
  const role = user?.role;
  const accountId = user?.accountId ?? '';
  const isAdmin = role === Role.ADMIN;
  const isLeaderOrDeputy = role === Role.LEADER || role === Role.DEPUTY;
  const isManager = isAdmin || isLeaderOrDeputy;
  const canAct = isAdmin || role === Role.INSPECTION_OFFICER;
  const canViewStatistics = isManager || canAct;

  const [currentMonth] = useState<StatMonth>(() =>
    currentStatMonth(todayInVietnam()),
  );
  const [range, setRange] = useState(() => statMonthRange(currentMonth));
  const [officerFilter, setOfficerFilter] = useState('');
  const [statusList, setStatusList] = useState<InspectionStatus[]>([]);
  const [query, setQuery] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [refresh, setRefresh] = useState(0);
  const [headerFilters, setHeaderFilters] = useState<Record<string, string[]>>(
    {},
  );
  const [sorting, setSorting] = useState<TableSorting>();

  const [formState, setFormState] = useState<FormState | null>(null);
  const [deleting, setDeleting] = useState<InspectionSchedule | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteInProgress = useRef(false);

  const validRange = !!range.from && !!range.to && range.from <= range.to;
  const rangeLabel = `từ ${formatDate(range.from)} đến ${formatDate(range.to)}`;
  const defaults = statMonthRange(currentMonth);
  function changeRange(next: typeof range) {
    setRange(next);
    setPage(1);
  }
  const activeOfficer = isManager ? officerFilter || undefined : undefined;
  const statusKey = [...statusList].sort().join(',');
  function changeHeaderFilter(key: string, values: string[]) {
    setHeaderFilters((current) => ({ ...current, [key]: values }));
    setPage(1);
  }
  function changeSorting(next: TableSorting) {
    setSorting(next);
    setPage(1);
  }

  const batchResource = useResource(
    !isAuthLoading && accountId && canAct ? `batch::${accountId}` : null,
    () => inspectionService.getRegistrationBatch(),
  );

  const officersResource = useResource(
    !isAuthLoading && accountId && isManager ? `officers::${accountId}` : null,
    accountApi.getOfficers,
  );

  const statsKey =
    !isAuthLoading && accountId && validRange && canViewStatistics
      ? `stats::${accountId}::${isManager}::${range.from}::${range.to}::${activeOfficer ?? ''}::${refresh}`
      : null;
  const statsResource = useResource(statsKey, () =>
    inspectionService.getStatistics({
      from: range.from,
      to: range.to,
      accountId: activeOfficer,
    }),
  );

  const filters = {
    isManager,
    ...range,
    key: keyword || undefined,
    statusList: statusList.length ? statusList : undefined,
    accountId: activeOfficer,
    ...scheduleFilterParams(headerFilters),
    ...sorting,
  };
  const selectionScope = JSON.stringify([
    accountId,
    range,
    keyword,
    activeOfficer,
    statusKey,
    headerFilters,
    refresh,
  ]);
  const listKey =
    !isAuthLoading && accountId && validRange
      ? `list::${accountId}::${isManager}::${range.from}::${range.to}::${page}::${pageSize}::${keyword}::${activeOfficer ?? ''}::${statusKey}::${JSON.stringify([headerFilters, sorting])}::${refresh}`
      : null;
  const listResource = useResource(
    listKey,
    () => inspectionService.listSchedules({ ...filters, page, pageSize }),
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
    Object.values(headerFilters).some((values) => values.length) ||
    sorting ||
    range.from !== defaults.from ||
    range.to !== defaults.to ||
    keyword ||
    statusList.length > 0 ||
    (isManager && officerFilter),
  );

  function handleSaved(savedDate: string, mode: 'create' | 'edit') {
    setFormState(null);
    const isOutside =
      validRange && (savedDate < range.from || savedDate > range.to);
    const title =
      mode === 'create'
        ? 'Đã đăng ký lịch kiểm tra'
        : 'Đã cập nhật lịch kiểm tra';
    const message = isOutside
      ? `Lịch ngày ${formatDate(savedDate)} nằm ngoài khoảng ngày đang xem.`
      : `Lịch ngày ${formatDate(savedDate)} đã được lưu.`;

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
      // axiosAuth already displays the error.
    } finally {
      deleteInProgress.current = false;
      setIsDeleting(false);
    }
  }

  return {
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
  };
}
