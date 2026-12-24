'use client';

import { CalendarPlus, Search } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import {
  inspectionApi,
  type InspectionSchedule,
  type RegistrationBatch,
} from '@/api/inspection.api';
import { DataTable, type ColumnDef } from '@/components/ui/data-table';
import TextInput from '@/components/ui/text-input';
import { formatFacilityAddress } from './facility-summary';
import { useAuth } from '@/lib/hooks/useContext/auth/use-auth';
import { inspectionStatusLabels, inspectionTypeLabels } from './labels';
import { RegistrationForm } from './registration-form';

const buttonClass =
  'border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-10 shrink-0 items-center justify-center rounded-lg border px-3 text-sm font-medium disabled:opacity-50';

const columns: ColumnDef<InspectionSchedule>[] = [
  {
    id: 'date',
    header: 'Ngày kiểm tra',
    width: '130px',
    cell: (item) => (
      <span className="whitespace-nowrap tabular-nums">
        {item.inspectionDay?.split('-').reverse().join('/') ?? '—'}
      </span>
    ),
  },
  {
    id: 'facility',
    header: 'Cơ sở',
    width: '260px',
    cell: ({ facility }) => (
      <>
        <p className="font-medium">{facility.name}</p>
        <p className="text-muted-foreground text-xs">
          {formatFacilityAddress(facility)}
        </p>
      </>
    ),
  },
  {
    id: 'type',
    header: 'Loại kiểm tra',
    width: '135px',
    cell: (item) => inspectionTypeLabels[item.type] ?? '—',
  },
  {
    id: 'status',
    header: 'Trạng thái',
    width: '135px',
    cell: (item) =>
      item.inspectionStatus
        ? inspectionStatusLabels[item.inspectionStatus]
        : '—',
  },
  {
    id: 'note',
    header: 'Ghi chú',
    width: '240px',
    cell: (item) => (
      <p className="wrap-anywhere whitespace-pre-line">
        {item.registrationNote || '—'}
      </p>
    ),
  },
];

export default function InspectionSchedulePage() {
  const { user } = useAuth();
  const accountId = user?.accountId;
  const [activeBatch, setActiveBatch] = useState<RegistrationBatch | null>();
  const [batchError, setBatchError] = useState(false);
  const [batchAttempt, setBatchAttempt] = useState(0);
  const [showRegistration, setShowRegistration] = useState(false);
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof inspectionApi.listMine>>>();
  const [listError, setListError] = useState(false);
  const [query, setQuery] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [refresh, setRefresh] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!accountId) return;
    let active = true;
    inspectionApi
      .getRegistrationBatch()
      .then((batch) => {
        if (active) setActiveBatch(batch);
      })
      .catch(() => {
        if (active) setBatchError(true);
      });
    return () => {
      active = false;
    };
  }, [accountId, batchAttempt]);

  useEffect(() => {
    if (!accountId) return;
    let active = true;
    inspectionApi
      .listMine(page, pageSize, keyword)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active) setListError(true);
      });
    return () => {
      active = false;
    };
  }, [accountId, keyword, page, pageSize, refresh]);

  function reloadSchedules() {
    setResult(undefined);
    setListError(false);
    setRefresh((current) => current + 1);
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setKeyword(query.trim());
    reloadSchedules();
  }

  function onRegistered() {
    setShowRegistration(false);
    setSaved(true);
    setPage(1);
    setKeyword('');
    setQuery('');
    reloadSchedules();
  }

  return (
    <div className="flex h-full min-w-0 flex-col gap-2">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold tracking-tight">
          Lịch kiểm tra của tôi
        </h1>
        <button
          type="button"
          disabled={!activeBatch}
          onClick={() => {
            setSaved(false);
            setShowRegistration(true);
          }}
          className="bg-primary hover:bg-primary-hover inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-white transition disabled:opacity-50"
        >
          <CalendarPlus size={16} aria-hidden /> Đăng ký lịch kiểm tra
        </button>
      </header>
      {batchError && (
        <p
          role="alert"
          className="text-destructive flex items-center gap-2 text-sm"
        >
          Không thể tải thông tin đợt.
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setBatchError(false);
              setBatchAttempt((attempt) => attempt + 1);
            }}
          >
            Thử lại
          </button>
        </p>
      )}
      {activeBatch === null && (
        <p className="text-muted-foreground text-sm">
          Cần có đợt đang mở để đăng ký lịch kiểm tra.
        </p>
      )}
      {saved && (
        <p
          role="status"
          className="rounded-md bg-green-50 px-3 py-2 text-sm font-medium text-green-800"
        >
          Đã đăng ký lịch kiểm tra.
        </p>
      )}
      {showRegistration && activeBatch && (
        <RegistrationForm
          batchId={activeBatch.id}
          batchName={activeBatch.name}
          onRegistered={onRegistered}
          onClose={() => setShowRegistration(false)}
        />
      )}
      <form
        onSubmit={search}
        className="border-border bg-card flex shrink-0 items-center gap-2 rounded-xl border p-2"
      >
        <div className="min-w-0 flex-1 sm:max-w-96">
          <TextInput
            variant="compact"
            aria-label="Tìm trong lịch đã đăng ký"
            leftIcon={<Search size={16} aria-hidden />}
            placeholder="Tìm theo cơ sở hoặc mã PC07"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <button type="submit" className={buttonClass}>
          Tìm kiếm
        </button>
      </form>
      {listError ? (
        <div
          role="alert"
          className="border-border bg-card text-destructive flex items-center gap-2 rounded-xl border p-3 text-sm"
        >
          Không thể tải lịch kiểm tra.
          <button
            type="button"
            className={buttonClass}
            onClick={reloadSchedules}
          >
            Thử lại
          </button>
        </div>
      ) : (
        <div className="min-h-96 min-w-0 flex-1">
          <DataTable
            tableId="inspection-schedules"
            columns={columns}
            data={result?.facilityList ?? []}
            getRowId={(row) => row.id}
            loading={!result}
            emptyMessage={
              keyword
                ? 'Không tìm thấy lịch phù hợp.'
                : 'Bạn chưa đăng ký lịch kiểm tra nào.'
            }
            pagination={{
              page,
              pageSize,
              totalItems: result?.totalItems ?? 0,
              onPageChange: (nextPage) => {
                setPage(nextPage);
                setResult(undefined);
              },
              onPageSizeChange: (nextSize) => {
                if (pageSize === nextSize) return;
                setPageSize(nextSize);
                setPage(1);
                setResult(undefined);
              },
            }}
          />
        </div>
      )}
    </div>
  );
}
