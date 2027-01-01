import Link from 'next/link';
import { HardDrive, Workflow } from 'lucide-react';
import { cardNames } from '@/features/automation/automation-graph';
import type { NodeType } from '@/features/automation/automation.types';
import { vietnamTime } from '@/features/daily-report/date-ranges';
import { RouteConstant } from '@/shared/constants/route.constant';
import { Badge, type BadgeTone } from '@/shared/ui/badge';
import type { OverviewView } from '../types/overview.types';

const runStates: Record<string, { label: string; tone: BadgeTone }> = {
  ok: { label: 'Xong', tone: 'emerald' },
  error: { label: 'Lỗi', tone: 'red' },
  failed: { label: 'Lỗi', tone: 'red' },
  running: { label: 'Đang chạy', tone: 'sky' },
  skipped: { label: 'Bỏ qua', tone: 'neutral' },
};

const notRun = { label: 'Chưa chạy', tone: 'neutral' as BadgeTone };

const formatNumber = new Intl.NumberFormat('vi-VN');

function automationName(type: string) {
  return type in cardNames ? cardNames[type as NodeType] : type;
}

function runTime(at: string | null) {
  if (!at) return '';
  const time = new Date(at);
  return Number.isFinite(time.getTime()) ? vietnamTime(time) : '';
}

function storageText(storage: unknown) {
  if (storage === null || typeof storage !== 'object') return null;
  const { count, bytes } = storage as { count?: unknown; bytes?: unknown };
  if (typeof count !== 'number' || typeof bytes !== 'number') return null;
  const megabytes = bytes / 1024 / 1024;
  return `${formatNumber.format(count)} ảnh · ${megabytes.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} MB`;
}

export function AdminPanel({
  admin,
}: {
  admin: NonNullable<OverviewView['admin']>;
}) {
  const storage = storageText(admin.storage);
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="border-border bg-card min-w-0 rounded-xl border p-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Workflow size={18} aria-hidden className="text-muted-foreground" />
            Tự động hóa hôm nay
          </h2>
          <Link
            href={RouteConstant.dashboard.settings.jobs}
            className="text-primary text-xs font-medium hover:underline"
          >
            Xem cài đặt
          </Link>
        </div>
        {admin.automation.length ? (
          <ul className="mt-2 divide-y">
            {admin.automation.map((run) => {
              const state = runStates[run.status] ?? notRun;
              const time = runTime(run.at);
              return (
                <li
                  key={run.type}
                  className="flex items-center justify-between gap-3 py-2 text-sm"
                >
                  <span className="min-w-0 font-medium">
                    {automationName(run.type)}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {time && (
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {time}
                      </span>
                    )}
                    <Badge tone={state.tone}>{state.label}</Badge>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-muted-foreground mt-2 text-sm">
            Chưa có tác vụ tự động nào.
          </p>
        )}
      </section>
      <section className="border-border bg-card rounded-xl border p-3 shadow-sm">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <HardDrive size={18} aria-hidden className="text-muted-foreground" />
          Dung lượng sơ đồ mặt bằng
        </h2>
        <p className="mt-2 text-xl font-bold tabular-nums">
          {storage ?? 'Chưa có dữ liệu'}
        </p>
      </section>
    </div>
  );
}
