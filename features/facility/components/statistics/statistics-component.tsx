'use client';

import { useEffect, useState } from 'react';
import { ChartNoAxesCombined } from 'lucide-react';
import { facilityService } from '@/features/facility/facility.service';
import type { FacilityStatisticsType } from '@/features/facility/types/facility.types';
import {
  getDetailedStatistics,
  getSummaryStatistics,
} from '@/features/facility/statistics/facility-statistics-data';
import { FacilityStatisticalDetailsModal } from './statistical-details-modal';
import { FacilityStatisticsSummary } from './facility-statistics-summary';

type FacilityStatisticsProps = {
  batchId: string;
  accountId?: string;
  reloadCount: number;
};

export function FacilityStatisticsButton({
  batchId,
  accountId,
  reloadCount,
}: FacilityStatisticsProps) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<FacilityStatisticsType | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !batchId) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    facilityService
      .getFacilityStatistics(batchId, accountId)
      .then((result) => active && setData(result))
      .catch(() => active && setData(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [open, batchId, accountId, reloadCount]);

  const message = !batchId
    ? 'Vui lòng chọn đợt thống kê.'
    : loading && !data
      ? 'Đang tải dữ liệu thống kê...'
      : !data
        ? 'Không có dữ liệu thống kê.'
        : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition"
      >
        <ChartNoAxesCombined size={16} />
        Thống kê
      </button>
      <FacilityStatisticalDetailsModal
        batchId={batchId}
        accountId={accountId}
        open={open}
        onClose={() => setOpen(false)}
        detailGroups={data ? getDetailedStatistics(data) : []}
        header={
          message ? (
            <p className="text-muted-foreground py-6 text-center text-sm">
              {message}
            </p>
          ) : (
            data && (
              <FacilityStatisticsSummary
                summaryStats={getSummaryStatistics(data)}
              />
            )
          )
        }
      />
    </>
  );
}
