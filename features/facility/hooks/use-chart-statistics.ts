'use client';

import { useEffect, useMemo, useState } from 'react';

import { facilityService } from '@/features/facility/facility.service';
import { industryService } from '@/features/industry/industry.service';
import type { FacilityStatisticsType } from '@/features/facility/types/facility.types';
import type { IndustryStatisticType } from '@/features/industry/types/industry.types';
import {
  getFieldData,
  getTopIndustries,
  getTotalIndustryFacilities,
  type TopOption,
} from '@/features/facility/statistics/statistics-chart-data';

interface StatisticsChartTabProps {
  batchId: string;
  accountId?: string;
}

type ChartSection = 'overview' | 'appendix' | 'approval' | 'industry';

export function useChartStatistics({
  batchId,
  accountId,
}: StatisticsChartTabProps) {
  const [facilityStats, setFacilityStats] =
    useState<FacilityStatisticsType | null>(null);

  const [industryStats, setIndustryStats] = useState<IndustryStatisticType[]>(
    [],
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [section, setSection] = useState<ChartSection>('overview');
  const [topOption, setTopOption] = useState<TopOption>(10);
  const [sortDesc, setSortDesc] = useState(true);
  const [search, setSearch] = useState('');

  // ======================================================
  // FETCH DATA
  // ======================================================

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        const [facilityResponse, industryResponse] = await Promise.all([
          facilityService.getFacilityStatistics(batchId, accountId),
          industryService.getFieldStatistic(batchId, accountId),
        ]);

        if (!mounted) return;

        setFacilityStats(facilityResponse);
        setIndustryStats(industryResponse ?? []);
      } catch (err) {
        console.error('Lỗi lấy dữ liệu biểu đồ:', err);

        if (mounted) {
          setError('Không thể tải dữ liệu thống kê. Vui lòng thử lại.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [batchId, accountId]);

  // ======================================================
  // DERIVED DATA
  // ======================================================

  const totalFacilities = facilityStats?.totalFacilities;

  const fieldData = useMemo(
    () => getFieldData(industryStats, search, sortDesc, topOption),
    [industryStats, search, sortDesc, topOption],
  );

  const topIndustries = useMemo(
    () => getTopIndustries(industryStats, search, sortDesc, topOption),
    [industryStats, search, sortDesc, topOption],
  );

  const totalIndustryFacilities = getTotalIndustryFacilities(industryStats);

  return {
    facilityStats,
    industryStats,
    loading,
    error,
    section,
    setSection,
    topOption,
    setTopOption,
    sortDesc,
    setSortDesc,
    search,
    setSearch,
    totalFacilities,
    fieldData,
    topIndustries,
    totalIndustryFacilities,
  };
}
