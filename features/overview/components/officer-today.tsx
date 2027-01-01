import Link from 'next/link';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import {
  inspectionStatusLabels,
  inspectionStatusTones,
} from '@/features/inspection/labels';
import type { InspectionStatus } from '@/features/inspection/types/inspection.types';
import { RouteConstant } from '@/shared/constants/route.constant';
import { formatDate } from '@/shared/format-date';
import { Badge } from '@/shared/ui/badge';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { progressChart, trendChart } from '../overview-charts';
import type {
  OverviewDailyReport,
  OverviewSchedule,
  OverviewView,
} from '../types/overview.types';
import { ChartPair, OverviewChart } from './overview-chart';
import { StatTiles } from './stat-tiles';

function scheduleStatus(
  schedule: OverviewSchedule,
  today: string,
): InspectionStatus {
  if (schedule.reported) return 'REPORTED';
  if (schedule.postponed) return 'RESCHEDULED';
  if (schedule.inspectionDay < today) return 'OVERDUE';
  if (schedule.inspectionDay === today) return 'DUE_TODAY';
  return 'UPCOMING';
}

function scheduleColumns(today: string): ColumnDef<OverviewSchedule>[] {
  return [
    {
      id: 'inspectionDay',
      header: 'Ngày kiểm tra',
      width: '130px',
      cell: (row) => formatDate(row.inspectionDay),
    },
    {
      id: 'facilityName',
      header: 'Cơ sở',
      cell: (row) => (
        <span className="block max-w-[16rem] wrap-anywhere whitespace-normal">
          {row.facilityName}
        </span>
      ),
    },
    {
      id: 'address',
      header: 'Địa chỉ',
      cell: (row) => (
        <span className="block max-w-[20rem] wrap-anywhere whitespace-normal">
          {row.address ?? '—'}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      width: '140px',
      cell: (row) => {
        const status = scheduleStatus(row, today);
        return (
          <Badge tone={inspectionStatusTones[status]}>
            {inspectionStatusLabels[status]}
          </Badge>
        );
      },
    },
  ];
}

function sortedSchedules(schedules: OverviewSchedule[], today: string) {
  const rank: Record<InspectionStatus, number> = {
    OVERDUE: 0,
    DUE_TODAY: 1,
    UPCOMING: 2,
    RESCHEDULED: 3,
    REPORTED: 4,
  };
  return [...schedules].sort(
    (a, b) =>
      rank[scheduleStatus(a, today)] - rank[scheduleStatus(b, today)] ||
      a.inspectionDay.localeCompare(b.inspectionDay),
  );
}

function ChecklistItem({
  done,
  href,
  label,
  detail,
}: {
  done: boolean;
  href: string;
  label: string;
  detail: string;
}) {
  const Icon = done ? CheckCircle2 : Circle;
  return (
    <li>
      <Link
        href={href}
        className="hover:bg-muted flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition"
      >
        <Icon
          size={18}
          aria-hidden
          className={`shrink-0 ${done ? 'text-emerald-600' : 'text-muted-foreground'}`}
        />
        <span className="min-w-0 flex-1 font-medium">{label}</span>
        <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
          {detail}
        </span>
      </Link>
    </li>
  );
}

function DailyReportChecklist({ report }: { report: OverviewDailyReport }) {
  const routes = RouteConstant.dashboard.dailyReport;
  return (
    <section className="border-border bg-card rounded-xl border p-3 shadow-sm">
      <h2 className="text-sm font-semibold">Báo cáo hằng ngày</h2>
      <ul className="mt-2 space-y-1">
        <ChecklistItem
          done={report.due > 0 && report.reported >= report.due}
          href={routes.inspections}
          label="Báo cáo kiểm tra"
          detail={`${report.reported.toLocaleString('vi-VN')}/${report.due.toLocaleString('vi-VN')} lịch`}
        />
        <ChecklistItem
          done={report.figures}
          href={routes.figures}
          label="Số liệu trong ngày"
          detail={report.figures ? 'Đã nhập' : 'Chưa nhập'}
        />
        <ChecklistItem
          done={report.outreach > 0}
          href={routes.outreach}
          label="Tuyên truyền"
          detail={`${report.outreach.toLocaleString('vi-VN')} lượt`}
        />
        <ChecklistItem
          done={report.penalties > 0}
          href={routes.penalties}
          label="Xử phạt"
          detail={`${report.penalties.toLocaleString('vi-VN')} trường hợp`}
        />
      </ul>
    </section>
  );
}

export function OfficerToday({
  today,
  officer,
}: {
  today: string;
  officer: NonNullable<OverviewView['officer']>;
}) {
  const { counts } = officer;
  const inspection = RouteConstant.dashboard.inspection;
  return (
    <div className="space-y-3">
      <StatTiles
        tiles={[
          {
            id: 'managed',
            label: 'Cơ sở quản lý',
            value: counts.managed,
            icon: Building2,
            tone: 'bg-blue-50 text-blue-900',
            href: `${RouteConstant.dashboard.facility}/my-facility`,
          },
          {
            id: 'due-today',
            label: 'Đến hạn hôm nay',
            value: counts.dueToday,
            icon: CalendarDays,
            tone: 'bg-sky-50 text-sky-900',
            href: inspection,
          },
          {
            id: 'overdue',
            label: 'Quá hạn',
            value: counts.overdue,
            icon: AlertTriangle,
            tone: 'bg-red-50 text-red-900',
            href: inspection,
          },
          {
            id: 'upcoming',
            label: 'Sắp tới 7 ngày',
            value: counts.upcoming7,
            icon: CalendarClock,
            tone: 'bg-violet-50 text-violet-900',
            href: inspection,
          },
        ]}
      />
      <ChartPair>
        <OverviewChart dataset={progressChart(officer.progress)} />
        <OverviewChart dataset={trendChart(officer.trend, today)} />
      </ChartPair>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0 space-y-2">
          <h2 className="text-sm font-semibold">Lịch kiểm tra cần làm</h2>
          <div className="h-80">
            <DataTable
              tableId="overview-officer-schedules"
              columns={scheduleColumns(today)}
              data={sortedSchedules(officer.schedules, today)}
              getRowId={(row) => row.id}
              emptyMessage="Không có lịch kiểm tra cần làm"
            />
          </div>
        </section>
        <DailyReportChecklist report={officer.dailyReport} />
      </div>
    </div>
  );
}
