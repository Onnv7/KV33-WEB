'use client';

import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Plus,
  Search,
  FileText,
  Wallet,
  Filter,
  CircleCheck,
} from 'lucide-react';
import {
  createInitialForm,
  createReport,
  filterReports,
  formatCurrency,
  getToday,
  initialReports,
  summarizeReports,
  type DailyReport,
  type ReportFormData,
} from '@/features/daily-report/daily-report-data';
import { ReportFormModal } from './report-form-modal';
import { ReportList } from './report-list';

export default function DailyWorkReportPage() {
  const [reports, setReports] = useState<DailyReport[]>(initialReports);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [appliedStartDate, setAppliedStartDate] = useState('');
  const [appliedEndDate, setAppliedEndDate] = useState('');

  const [searchKey, setSearchKey] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<ReportFormData>(createInitialForm);

  // ======================================================
  // FILTER
  // ======================================================

  const handleFilter = () => {
    if (startDate && endDate && startDate > endDate) {
      return;
    }

    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
  };

  const handleToday = () => {
    const today = getToday();

    setStartDate(today);
    setEndDate(today);
    setAppliedStartDate(today);
    setAppliedEndDate(today);
  };

  const handleResetFilter = () => {
    setStartDate('');
    setEndDate('');
    setAppliedStartDate('');
    setAppliedEndDate('');
    setSearchKey('');
  };

  // ======================================================
  // FILTERED DATA
  // ======================================================

  const filteredReports = useMemo(
    () => filterReports(reports, appliedStartDate, appliedEndDate, searchKey),
    [reports, appliedStartDate, appliedEndDate, searchKey],
  );

  const statistics = useMemo(
    () => summarizeReports(filteredReports),
    [filteredReports],
  );

  const handleOpenModal = () => {
    setFormData(createInitialForm());
    setIsModalOpen(true);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      formData.hasPenalty &&
      (!formData.penaltyAmount || Number(formData.penaltyAmount) <= 0)
    ) {
      return;
    }

    const newReport = createReport(formData, crypto.randomUUID());

    setReports((previous) => [newReport, ...previous]);
    setIsModalOpen(false);
  };

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-muted-foreground mb-2 flex items-center gap-2 text-xs">
            <span>Quản lý công tác PCCC</span>
            <span>/</span>
            <span>Báo cáo</span>
          </div>

          <h1 className="text-xl font-bold tracking-tight md:text-2xl">
            Báo cáo công tác hằng ngày
          </h1>

          <p className="text-muted-foreground mt-1.5 text-sm">
            Theo dõi và tổng hợp kết quả thực hiện công tác kiểm tra cơ sở hằng
            ngày.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenModal}
          className="bg-primary hover:bg-primary-hover inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition-colors"
        >
          <Plus size={17} />
          Thêm báo cáo
        </button>
      </div>

      {/* ================================================== */}
      {/* STATISTICS */}
      {/* ================================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="border-border bg-card flex items-center gap-4 rounded-xl border p-4">
          <div className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
            <FileText size={21} />
          </div>

          <div className="min-w-0">
            <p className="text-muted-foreground text-sm">Tổng số báo cáo</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {statistics.totalReports}
            </p>
          </div>
        </div>

        <div className="border-border bg-card flex items-center gap-4 rounded-xl border p-4">
          <div className="bg-warning/10 text-warning flex size-11 shrink-0 items-center justify-center rounded-xl">
            <CircleCheck size={21} />
          </div>

          <div className="min-w-0">
            <p className="text-muted-foreground text-sm">Báo cáo có xử phạt</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {statistics.penaltyReports}
            </p>
          </div>
        </div>

        <div className="border-border bg-card flex items-center gap-4 rounded-xl border p-4 sm:col-span-2 xl:col-span-1">
          <div className="bg-success/10 text-success flex size-11 shrink-0 items-center justify-center rounded-xl">
            <Wallet size={21} />
          </div>

          <div className="min-w-0">
            <p className="text-muted-foreground text-sm">Tổng tiền xử phạt</p>
            <p className="mt-1 truncate text-xl font-bold tabular-nums">
              {formatCurrency(statistics.totalPenaltyAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* ================================================== */}
      {/* FILTER */}
      {/* ================================================== */}

      <section className="border-border bg-card rounded-xl border p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-primary" />
            <h2 className="text-sm font-semibold">Bộ lọc báo cáo</h2>
          </div>

          <button
            type="button"
            onClick={handleToday}
            className="border-border hover:border-primary hover:text-primary inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors"
          >
            <CalendarDays size={15} />
            Hôm nay
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 items-end gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_auto]">
          <div className="space-y-2">
            <label htmlFor="startDate" className="block text-xs font-medium">
              Từ ngày
            </label>

            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm transition outline-none focus:ring-2"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="endDate" className="block text-xs font-medium">
              Đến ngày
            </label>

            <input
              id="endDate"
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm transition outline-none focus:ring-2"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleFilter}
              className="bg-primary hover:bg-primary-hover inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition-colors xl:flex-none"
            >
              <Search size={16} />
              Lọc dữ liệu
            </button>

            <button
              type="button"
              onClick={handleResetFilter}
              className="border-border hover:bg-muted h-10 rounded-lg border px-4 text-sm font-medium transition-colors"
            >
              Đặt lại
            </button>
          </div>
        </div>

        {startDate && endDate && startDate > endDate && (
          <p className="text-destructive mt-3 text-xs">
            Ngày bắt đầu không được lớn hơn ngày kết thúc.
          </p>
        )}
      </section>

      {/* ================================================== */}
      {/* REPORT TABLE */}
      {/* ================================================== */}

      <ReportList
        filteredReports={filteredReports}
        searchKey={searchKey}
        setSearchKey={setSearchKey}
      />

      {isModalOpen && (
        <ReportFormModal
          formData={formData}
          setFormData={setFormData}
          onClose={() => setIsModalOpen(false)}
          handleSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
