import { useEffect, useState } from 'react';
import { facilityPlansApi } from './facility-plans.api';

const formatNumber = new Intl.NumberFormat('vi-VN');

export function FacilityPlanUsage({
  revision,
  facilityRevision,
}: {
  revision: number;
  facilityRevision: number;
}) {
  const [usage, setUsage] = useState<Awaited<
    ReturnType<typeof facilityPlansApi.getUsage>
  > | null>();

  useEffect(() => {
    let active = true;
    facilityPlansApi.getUsage().then(
      (result) => {
        if (active) setUsage(result);
      },
      () => {
        if (active) setUsage(null);
      },
    );
    return () => {
      active = false;
    };
  }, [revision, facilityRevision]);

  return (
    <p className="text-muted-foreground px-1 text-xs">
      {usage
        ? `Dung lượng sơ đồ mặt bằng — ${formatNumber.format(usage.count)} ảnh, ${formatNumber.format(usage.bytes)} byte`
        : usage === null
          ? 'Không thể tải dung lượng sơ đồ mặt bằng.'
          : 'Đang tải dung lượng sơ đồ mặt bằng...'}
    </p>
  );
}
