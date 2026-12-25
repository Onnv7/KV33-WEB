'use client';

import { useEffect, useState } from 'react';
import { facilityService } from '@/features/facility/facility.service';
import type { FacilityStatisticsType } from '@/features/facility/types/facility.types';
import { FacilityStatisticalDetailsModal } from './statistical-details-modal';
import {
  getDetailedStatistics,
  getSummaryStatistics,
} from '@/features/facility/statistics/facility-statistics-data';
import { FacilityStatisticsSummary } from './facility-statistics-summary';

type FacilityStatisticsProps = {
  batchId: string;
  accountId?: string;
  reloadCount: number;
};

export function FacilityStatisticsComponent({
  batchId,
  accountId,
  reloadCount,
}: FacilityStatisticsProps) {
  const [data, setData] = useState<FacilityStatisticsType | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!batchId) return;

    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);

        const result = await facilityService.getFacilityStatistics(
          batchId,
          accountId,
        );

        if (isMounted) {
          setData(result);
        }
      } catch {
        if (isMounted) {
          setData(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [batchId, accountId, reloadCount]);

  // Loading
  if (loading && !data) {
    return (
      <div className="border-border bg-card flex h-24 items-center justify-center rounded-xl border">
        <p className="text-muted-foreground text-sm">
          Đang tải dữ liệu thống kê...
        </p>
      </div>
    );
  }

  // Empty
  if (!data) {
    return (
      <div className="border-border bg-card flex h-24 items-center justify-center rounded-xl border">
        <p className="text-muted-foreground text-sm">
          {batchId
            ? 'Không có dữ liệu thống kê.'
            : 'Vui lòng chọn đợt thống kê.'}
        </p>
      </div>
    );
  }

  const summaryStats = getSummaryStatistics(data);
  const detailGroups = getDetailedStatistics(data);

  return (
    <>
      <FacilityStatisticsSummary
        summaryStats={summaryStats}
        onOpenDetails={() => setOpen(true)}
      />

      {/* Detail modal */}
      <FacilityStatisticalDetailsModal
        batchId={batchId}
        accountId={accountId}
        open={open}
        onClose={() => setOpen(false)}
        detailGroups={detailGroups}
      />
    </>
  );
}
