'use client';

import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Plus,
  Search,
  FileText,
  Wallet,
  Filter,
  X,
  ClipboardList,
  CircleCheck,
} from 'lucide-react';

type DailyReport = {
  id: string;
  reportDate: string;
  facilityName: string;
  hasPenalty: boolean;
  penaltyAmount: number;
  reporter: string;
};

type ReportFormData = {
  reportDate: string;
  facilityName: string;
  hasPenalty: boolean;
  penaltyAmount: string;
  reporter: string;
};

const getToday = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};

const formatDate = (value: string) => {
  if (!value) return '-';

  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);

const createInitialForm = (): ReportFormData => ({
  reportDate: getToday(),
  facilityName: '',
  hasPenalty: false,
  penaltyAmount: '',
  reporter: '',
});

// Mock data - thay bằng API sau
const initialReports: DailyReport[] = [
  {
    id: '1',
    reportDate: getToday(),
    facilityName: 'Công ty TNHH Sản xuất ABC',
    hasPenalty: true,
    penaltyAmount: 15000000,
    reporter: 'Nguyễn Văn A',
  },
  {
    id: '2',
    reportDate: getToday(),
    facilityName: 'Công ty TNHH Thương mại XYZ',
    hasPenalty: false,
    penaltyAmount: 0,
    reporter: 'Trần Văn B',
  },
  {
    id: '3',
    reportDate: '2026-11-07',
    facilityName: 'Kho hàng Minh Phát',
    hasPenalty: true,
    penaltyAmount: 8000000,
    reporter: 'Lê Văn C',
  },
  {
    id: '4',
    reportDate: '2026-11-06',
    facilityName: 'Công ty Cổ phần Thành Công',
    hasPenalty: false,
    penaltyAmount: 0,
    reporter: 'Phạm Văn D',
  },
];

export default function DailyWorkReportPage() {
  // ======================================================
  // STATE
  // ======================================================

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

  const filteredReports = useMemo(() => {
    const keyword = searchKey.trim().toLowerCase();

    return reports
      .filter((report) => {
        const matchesStartDate =
          !appliedStartDate || report.reportDate >= appliedStartDate;

        const matchesEndDate =
          !appliedEndDate || report.reportDate <= appliedEndDate;

        const matchesKeyword =
          !keyword ||
          report.facilityName.toLowerCase().includes(keyword) ||
          report.reporter.toLowerCase().includes(keyword);

        return matchesStartDate && matchesEndDate && matchesKeyword;
      })
      .sort((a, b) => b.reportDate.localeCompare(a.reportDate));
  }, [reports, appliedStartDate, appliedEndDate, searchKey]);

  // ======================================================
  // STATISTICS
  // ======================================================

  const statistics = useMemo(() => {
    const penaltyReports = filteredReports.filter(
      (report) => report.hasPenalty,
    );

    return {
      totalReports: filteredReports.length,
      penaltyReports: penaltyReports.length,
      totalPenaltyAmount: penaltyReports.reduce(
        (total, report) => total + report.penaltyAmount,
        0,
      ),
    };
  }, [filteredReports]);

  // ======================================================
  // CREATE REPORT
  // ======================================================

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

    const newReport: DailyReport = {
      id: crypto.randomUUID(),
      reportDate: formData.reportDate,
      facilityName: formData.facilityName.trim(),
      hasPenalty: formData.hasPenalty,
      penaltyAmount: formData.hasPenalty ? Number(formData.penaltyAmount) : 0,
      reporter: formData.reporter.trim(),
    };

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

      <section className="border-border bg-card min-w-0 rounded-xl border">
        <div className="border-border flex flex-col justify-between gap-3 border-b p-4 md:flex-row md:items-center md:p-5">
          <div>
            <h2 className="text-sm font-semibold">Danh sách báo cáo</h2>
            <p className="text-muted-foreground mt-1 text-xs">
              Hiển thị {filteredReports.length} báo cáo
            </p>
          </div>

          <div className="border-border flex h-9 w-full items-center gap-2 rounded-lg border px-3 md:w-72">
            <Search size={16} className="text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Tìm cơ sở, người báo cáo..."
              value={searchKey}
              onChange={(event) => setSearchKey(event.target.value)}
              className="placeholder:text-muted-foreground w-full min-w-0 bg-transparent text-xs outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-muted/60">
              <tr className="text-muted-foreground text-xs">
                <th className="w-16 px-4 py-3 text-center font-semibold">
                  STT
                </th>
                <th className="w-36 px-4 py-3 font-semibold">Ngày báo cáo</th>
                <th className="px-4 py-3 font-semibold">Cơ sở kiểm tra</th>
                <th className="w-36 px-4 py-3 text-center font-semibold">
                  Xử phạt
                </th>
                <th className="w-44 px-4 py-3 text-right font-semibold">
                  Số tiền
                </th>
                <th className="w-48 px-4 py-3 font-semibold">Người báo cáo</th>
              </tr>
            </thead>

            <tbody className="divide-border divide-y">
              {filteredReports.length > 0 ? (
                filteredReports.map((report, index) => (
                  <tr
                    key={report.id}
                    className="hover:bg-muted/40 transition-colors"
                  >
                    <td className="text-muted-foreground px-4 py-4 text-center">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap tabular-nums">
                      {formatDate(report.reportDate)}
                    </td>

                    <td className="px-4 py-4 font-medium">
                      {report.facilityName}
                    </td>

                    <td className="px-4 py-4 text-center">
                      {report.hasPenalty ? (
                        <span className="bg-destructive/10 text-destructive inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium">
                          Có xử phạt
                        </span>
                      ) : (
                        <span className="bg-success/10 text-success inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium">
                          Không
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-right font-medium whitespace-nowrap tabular-nums">
                      {report.hasPenalty
                        ? formatCurrency(report.penaltyAmount)
                        : '-'}
                    </td>

                    <td className="px-4 py-4">{report.reporter}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12">
                    <div className="text-muted-foreground flex flex-col items-center justify-center gap-2">
                      <ClipboardList size={34} strokeWidth={1.5} />
                      <p className="text-sm">Không tìm thấy báo cáo phù hợp.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-border flex items-center justify-between border-t px-4 py-3">
          <p className="text-muted-foreground text-xs">
            Tổng cộng {filteredReports.length} báo cáo
          </p>
        </div>
      </section>

      {/* ================================================== */}
      {/* CREATE REPORT MODAL */}
      {/* ================================================== */}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            className="border-border bg-card flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border shadow-2xl"
          >
            {/* Modal Header */}
            <div className="border-border flex shrink-0 items-center justify-between border-b px-5 py-4">
              <div>
                <h2 id="report-modal-title" className="text-base font-semibold">
                  Thêm báo cáo công tác
                </h2>

                <p className="text-muted-foreground mt-1 text-xs">
                  Nhập thông tin kết quả thực hiện nhiệm vụ.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Đóng"
                className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg p-2 transition-colors"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              {/* Modal Body */}
              <div className="space-y-4 overflow-y-auto p-5">
                <div className="space-y-2">
                  <label
                    htmlFor="reportDate"
                    className="block text-xs font-medium"
                  >
                    Ngày báo cáo <span className="text-destructive">*</span>
                  </label>

                  <input
                    id="reportDate"
                    type="date"
                    required
                    value={formData.reportDate}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        reportDate: event.target.value,
                      }))
                    }
                    className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="facilityName"
                    className="block text-xs font-medium"
                  >
                    Cơ sở kiểm tra <span className="text-destructive">*</span>
                  </label>

                  <input
                    id="facilityName"
                    type="text"
                    required
                    placeholder="Nhập tên cơ sở kiểm tra"
                    value={formData.facilityName}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        facilityName: event.target.value,
                      }))
                    }
                    className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="reporter"
                    className="block text-xs font-medium"
                  >
                    Người báo cáo <span className="text-destructive">*</span>
                  </label>

                  <input
                    id="reporter"
                    type="text"
                    required
                    placeholder="Nhập họ và tên người báo cáo"
                    value={formData.reporter}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        reporter: event.target.value,
                      }))
                    }
                    className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2"
                  />
                </div>

                <div className="border-border space-y-3 rounded-lg border p-4">
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.hasPenalty}
                      onChange={(event) =>
                        setFormData((previous) => ({
                          ...previous,
                          hasPenalty: event.target.checked,
                          penaltyAmount: event.target.checked
                            ? previous.penaltyAmount
                            : '',
                        }))
                      }
                      className="accent-primary size-4"
                    />

                    <span className="text-sm font-medium">
                      Có phát sinh xử phạt vi phạm
                    </span>
                  </label>

                  {formData.hasPenalty && (
                    <div className="space-y-2">
                      <label
                        htmlFor="penaltyAmount"
                        className="block text-xs font-medium"
                      >
                        Số tiền xử phạt (VNĐ){' '}
                        <span className="text-destructive">*</span>
                      </label>

                      <input
                        id="penaltyAmount"
                        type="number"
                        min={1}
                        required
                        placeholder="Nhập số tiền xử phạt"
                        value={formData.penaltyAmount}
                        onChange={(event) =>
                          setFormData((previous) => ({
                            ...previous,
                            penaltyAmount: event.target.value,
                          }))
                        }
                        className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="border-border flex shrink-0 justify-end gap-2 border-t px-5 py-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border-border hover:bg-muted h-10 rounded-lg border px-4 text-sm font-medium transition-colors"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition-colors"
                >
                  <Plus size={16} />
                  Lưu báo cáo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
