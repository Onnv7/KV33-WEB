'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { facilityService } from '@/lib/features/facility/facility.service';
import type { FacilityStatisticsType } from '@/lib/features/facility/types/facility.type';
import { useAuth } from '../../../../../../lib/hooks/useContext/auth/use-auth';
import { FacilityStatisticalDetailsModal } from './statistical-details-modal';
import {
  getDetailedStatistics,
  getSummaryStatistics,
} from './facility-statistics-data';
import { FacilityStatisticsSummary } from './facility-statistics-summary';

type FacilityStatisticsProps = {
  batchId: string;
};

export function FacilityStatisticsComponent({
  batchId,
}: FacilityStatisticsProps) {
  const { user } = useAuth();
  const [data, setData] = useState<FacilityStatisticsType | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    if (!batchId) {
      setData(null);
      return;
    }

    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);

        const isMyFacilityPage = pathname === '/dashboard/facility/my-facility';

        const result = await facilityService.getFacilityStatistics(
          batchId,
          isMyFacilityPage ? user?.accountId : undefined,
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
  }, [batchId, user]);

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
        open={open}
        onClose={() => setOpen(false)}
        detailGroups={detailGroups}
      />
    </>
  );
}
