'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Layers3,
  BriefcaseBusiness,
  Building2,
  X,
  Check,
  Copy,
  FileSpreadsheet,
  Loader2,
} from 'lucide-react';

import { industryService } from '@/features/industry/industry.service';

import type { IndustryStatisticType } from '@/features/industry/types/industry.types';
import {
  filterIndustryStatistics,
  getIndustryStatistics,
  getIndustryCopyText,
  type ViewMode,
} from '@/features/facility/statistics/statistics-industry-data';
import { downloadIndustryExcel } from '@/features/facility/statistics/statistics-industry-excel';
import { StatisticsIndustryOverviewTable } from './statistics-industry-overview-table';
import { StatisticsIndustryDetailTable } from './statistics-industry-detail-table';

// ======================================================
// COMPONENT
// ======================================================

interface StatisticsIndustryTabProps {
  batchId: string;
  accountId?: string;
}

export function StatisticsIndustryTab({
  batchId,
  accountId,
}: StatisticsIndustryTabProps) {
  const [data, setData] = useState<IndustryStatisticType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [search, setSearch] = useState('');
  const [expandedFields, setExpandedFields] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  // ======================================================
  // FETCH DATA
  // ======================================================

  useEffect(() => {
    if (!batchId) return;

    let active = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await industryService.getFieldStatistic(
          batchId,
          accountId,
        );

        if (!active) return;
        // API trả về trực tiếp IndustryStatisticType[]
        setData(response ?? []);
      } catch (err) {
        console.error('Lỗi lấy thống kê lĩnh vực:', err);
        if (active) setError('Không thể tải dữ liệu thống kê.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, [batchId, accountId]);

  // ======================================================
  // STATISTICS
  // ======================================================
  const statistics = useMemo(() => getIndustryStatistics(data), [data]);
  const filteredData = useMemo(
    () => filterIndustryStatistics(data, search),
    [data, search],
  );

  // ======================================================
  // COPY
  // ======================================================

  const handleCopy = async () => {
    try {
      const content = getIndustryCopyText(viewMode, data, filteredData);

      await navigator.clipboard.writeText(content);
      setCopied(true);
    } catch (error) {
      console.error('Lỗi sao chép dữ liệu:', error);
      window.alert('Không thể sao chép dữ liệu. Vui lòng thử lại.');
    }
  };

  // ======================================================
  // EXPORT EXCEL
  // ======================================================

  const handleExportExcel = async () => {
    try {
      setExporting(true);

      await downloadIndustryExcel(data, filteredData);
    } catch (error) {
      console.error('Lỗi xuất Excel:', error);
      window.alert('Không thể xuất file Excel. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };
  // ======================================================
  // EXPAND / COLLAPSE
  // ======================================================

  const toggleField = (fieldId: string) => {
    setExpandedFields((prev) =>
      prev.includes(fieldId)
        ? prev.filter((id) => id !== fieldId)
        : [...prev, fieldId],
    );
  };

  const showDetail = () => {
    setViewMode('detail');

    // Tự động mở các lĩnh vực khi đang tìm kiếm
    if (search.trim()) {
      setExpandedFields(filteredData.map((field) => field.id));
    }
  };

  // ======================================================
  // LOADING / ERROR / EMPTY
  // ======================================================

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="text-muted-foreground text-sm">
          Đang tải dữ liệu thống kê...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-destructive flex min-h-40 items-center justify-center text-sm">
        {error}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center text-sm">
        Chưa có dữ liệu thống kê.
      </div>
    );
  }

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div className="space-y-5">
      {/* Thống kê tổng quan */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatisticCard
          icon={<Layers3 size={18} />}
          label="Lĩnh vực"
          value={statistics.totalFields}
        />

        <StatisticCard
          icon={<BriefcaseBusiness size={18} />}
          label="Ngành nghề"
          value={statistics.totalIndustries}
        />

        <StatisticCard
          icon={<Building2 size={18} />}
          label="Tổng số cơ sở"
          value={statistics.totalFacilities}
        />
      </div>

      {/* Thanh công cụ */}
      <div className="flex flex-col gap-3">
        {/* Chuyển chế độ xem */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          {/* Chuyển chế độ xem */}
          <div className="bg-muted/60 flex w-fit items-center gap-1 rounded-lg p-1">
            <button
              type="button"
              onClick={() => {
                setViewMode('overview');
                setCopied(false);
              }}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                viewMode === 'overview'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Tổng quan
            </button>

            <button
              type="button"
              onClick={showDetail}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                viewMode === 'detail'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Chi tiết ngành nghề
            </button>
          </div>

          {/* Copy và tải Excel */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="border-border bg-background text-foreground hover:bg-muted flex h-9 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition"
            >
              {copied ? (
                <>
                  <Check size={16} className="text-emerald-600" />
                  Đã copy
                </>
              ) : (
                <>
                  <Copy size={16} />
                  Copy
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              disabled={exporting}
              className="bg-primary text-background hover:bg-primary/90 flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exporting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Đang xuất...
                </>
              ) : (
                <>
                  <FileSpreadsheet size={16} />
                  Tải Excel
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tìm kiếm */}
        <div className="relative">
          <Search
            size={18}
            className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              viewMode === 'overview'
                ? 'Tìm kiếm lĩnh vực...'
                : 'Tìm kiếm lĩnh vực hoặc ngành nghề...'
            }
            className="border-input bg-background focus:ring-primary/20 h-10 w-full rounded-lg border pr-10 pl-10 text-sm outline-none focus:ring-2"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2"
              title="Xóa tìm kiếm"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Danh sách lĩnh vực */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">
            {viewMode === 'overview'
              ? 'Danh sách lĩnh vực'
              : 'Danh sách lĩnh vực và ngành nghề'}
          </h3>

          <span className="text-muted-foreground text-xs">
            {filteredData.length} lĩnh vực
          </span>
        </div>

        {filteredData.length === 0 ? (
          <div className="border-border text-muted-foreground rounded-lg border border-dashed py-10 text-center text-sm">
            Không tìm thấy kết quả phù hợp.
          </div>
        ) : viewMode === 'overview' ? (
          <StatisticsIndustryOverviewTable data={filteredData} />
        ) : (
          <StatisticsIndustryDetailTable
            data={filteredData}
            expandedFields={expandedFields}
            toggleField={toggleField}
          />
        )}
      </div>
    </div>
  );
}

// ======================================================
// STATISTIC CARD
// ======================================================

function StatisticCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="border-border bg-card flex items-center gap-3 rounded-lg border p-4">
      <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{label}</p>

        <p className="text-foreground text-xl font-semibold tabular-nums">
          {value.toLocaleString('vi-VN')}
        </p>
      </div>
    </div>
  );
}
