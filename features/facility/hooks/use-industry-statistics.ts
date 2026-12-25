'use client';

import { useEffect, useMemo, useState } from 'react';

import { industryService } from '@/features/industry/industry.service';

import type { IndustryStatisticType } from '@/features/industry/types/industry.types';
import {
  filterIndustryStatistics,
  getIndustryStatistics,
  getIndustryCopyText,
  type ViewMode,
} from '@/features/facility/statistics/statistics-industry-data';
import { downloadIndustryExcel } from '@/features/facility/statistics/statistics-industry-excel';

// ======================================================
// COMPONENT
// ======================================================

interface StatisticsIndustryTabProps {
  batchId: string;
  accountId?: string;
}

export function useIndustryStatistics({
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
        // The API returns IndustryStatisticType[] directly.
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

    if (search.trim()) {
      setExpandedFields(filteredData.map((field) => field.id));
    }
  };

  return {
    data,
    loading,
    error,
    viewMode,
    setViewMode,
    search,
    setSearch,
    expandedFields,
    copied,
    setCopied,
    exporting,
    statistics,
    filteredData,
    handleCopy,
    handleExportExcel,
    toggleField,
    showDetail,
  };
}
