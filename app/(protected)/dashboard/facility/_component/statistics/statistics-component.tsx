'use client';

import { useEffect, useState } from 'react';
import {
  Building2,
  ShieldCheck,
  ShieldAlert,
  Landmark,
  ChartNoAxesCombined,
  Layers,
  Users,
  ClipboardList,
} from 'lucide-react';

import { facilityService } from '@/lib/features/facility/facility.service';
import { useAuth } from '../../../../../../lib/hooks/useContext/auth/use-auth';
import { usePathname } from 'next/navigation';
import { FacilityStatisticalDetailsModal } from './statistical-details-modal';

export type FacilityStatisticsType = {
  totalFacilities: {
    total: number;
    active: number;
    new: number;
    ended: number;
  };

  facilityClassificationStatistics: {
    appendix2Group1: number;
    appendix2Group2: number;
    appendix3: number;
    appendix4: number;
  };

  fireSafetyApprovalStatistics: {
    notSubjectToApproval: number;
    approvedAndAccepted: number;
    approvedNotAccepted: number;
    notApprovedNotAccepted: number;
  };

  insuranceStatistics: {
    subjectToInsurance: number;
    notSubjectToInsurance: number;
  };

  ownerTypeStatistics: {
    individual: number;
    organization: number;
  };
};

type FacilityStatisticsProps = {
  batchId: string;
};

type StatisticItem = {
  label: string;
  value: number;
};

export type StatisticGroup = {
  title: string;
  icon: React.ElementType;
  items: StatisticItem[];
};

export const formatNumber = (value: number) => value.toLocaleString('vi-VN');

function StatisticCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="border-border/70 bg-card flex min-w-0 items-center gap-3 rounded-lg border p-3">
      <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-muted-foreground truncate text-xs">{title}</p>

        <p className="text-xl font-semibold tabular-nums">
          {formatNumber(value)}
        </p>

        <p className="text-muted-foreground truncate text-[11px]">
          {description}
        </p>
      </div>
    </div>
  );
}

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
      } catch (error) {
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

  // Summary statistics
  const summaryStats = [
    {
      title: 'Tổng số cơ sở',
      value: data.totalFacilities.total,
      description: 'Cơ sở đang quản lý',
      icon: Building2,
    },
    {
      title: 'Đã nghiệm thu PCCC',
      value: data.fireSafetyApprovalStatistics.approvedAndAccepted,
      description: 'Đã thẩm duyệt và nghiệm thu',
      icon: ShieldCheck,
    },
    {
      title: 'Thuộc diện bảo hiểm',
      value: data.insuranceStatistics.subjectToInsurance,
      description: 'Bảo hiểm cháy, nổ',
      icon: ShieldAlert,
    },
    {
      title: 'Chủ thể tổ chức',
      value: data.ownerTypeStatistics.organization,
      description: `${formatNumber(data.ownerTypeStatistics.individual)} cá nhân`,
      icon: Landmark,
    },
  ];

  // Detailed statistics
  const detailGroups: StatisticGroup[] = [
    {
      title: 'Tình hình quản lý cơ sở',
      icon: Building2,
      items: [
        {
          label: 'Tổng số cơ sở',
          value: data.totalFacilities.total,
        },
        {
          label: 'Đang hiệu lực',
          value: data.totalFacilities.active,
        },
        {
          label: 'Cơ sở mới',
          value: data.totalFacilities.new,
        },
        {
          label: 'Đã kết thúc',
          value: data.totalFacilities.ended,
        },
      ],
    },
    {
      title: 'Phân loại cơ sở',
      icon: Layers,
      items: [
        {
          label: 'Phụ lục II - Nhóm 1',
          value: data.facilityClassificationStatistics.appendix2Group1,
        },
        {
          label: 'Phụ lục II - Nhóm 2',
          value: data.facilityClassificationStatistics.appendix2Group2,
        },
        {
          label: 'Phụ lục III',
          value: data.facilityClassificationStatistics.appendix3,
        },
        {
          label: 'Phụ lục IV',
          value: data.facilityClassificationStatistics.appendix4,
        },
      ],
    },
    {
      title: 'Tình hình thẩm duyệt và nghiệm thu PCCC',
      icon: ShieldCheck,
      items: [
        {
          label: 'Không thuộc diện thẩm duyệt',
          value: data.fireSafetyApprovalStatistics.notSubjectToApproval,
        },
        {
          label: 'Đã thẩm duyệt và nghiệm thu',
          value: data.fireSafetyApprovalStatistics.approvedAndAccepted,
        },
        {
          label: 'Đã thẩm duyệt, chưa nghiệm thu',
          value: data.fireSafetyApprovalStatistics.approvedNotAccepted,
        },
        {
          label: 'Chưa thẩm duyệt, chưa nghiệm thu',
          value: data.fireSafetyApprovalStatistics.notApprovedNotAccepted,
        },
      ],
    },
    {
      title: 'Tình hình bảo hiểm cháy, nổ',
      icon: ShieldAlert,
      items: [
        {
          label: 'Thuộc diện bảo hiểm',
          value: data.insuranceStatistics.subjectToInsurance,
        },
        {
          label: 'Không thuộc diện bảo hiểm',
          value: data.insuranceStatistics.notSubjectToInsurance,
        },
      ],
    },
    {
      title: 'Phân loại chủ thể quản lý',
      icon: Users,
      items: [
        {
          label: 'Cá nhân',
          value: data.ownerTypeStatistics.individual,
        },
        {
          label: 'Tổ chức',
          value: data.ownerTypeStatistics.organization,
        },
      ],
    },
  ];

  return (
    <>
      <section className="border-border bg-card rounded-xl border p-3">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ChartNoAxesCombined size={18} className="text-primary" />

            <h3 className="text-sm font-semibold">Thống kê cơ sở</h3>
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="border-border hover:bg-accent inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors hover:cursor-pointer"
          >
            <ClipboardList size={15} />
            Chi tiết thống kê
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
          {summaryStats.map((item) => (
            <StatisticCard
              key={item.title}
              title={item.title}
              value={item.value}
              description={item.description}
              icon={item.icon}
            />
          ))}
        </div>
      </section>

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
