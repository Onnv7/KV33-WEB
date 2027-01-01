import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  HardDrive,
  Images,
  Loader2,
  MinusCircle,
  Workflow,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { cardNames } from '@/features/automation/automation-graph';
import type { NodeType } from '@/features/automation/automation.types';
import { vietnamTime } from '@/features/daily-report/date-ranges';
import { RouteConstant } from '@/shared/constants/route.constant';
import type {
  OverviewAutomationRun,
  OverviewView,
} from '../types/overview.types';

type RunState = {
  key: 'ok' | 'error' | 'running' | 'skipped' | 'idle';
  label: string;
  icon: LucideIcon;
  tint: string;
};

const states: Record<RunState['key'], RunState> = {
  ok: {
    key: 'ok',
    label: 'Hoàn tất',
    icon: CheckCircle2,
    tint: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  },
  error: {
    key: 'error',
    label: 'Lỗi',
    icon: XCircle,
    tint: 'bg-rose-50 text-rose-600 ring-rose-100',
  },
  running: {
    key: 'running',
    label: 'Đang chạy',
    icon: Loader2,
    tint: 'bg-sky-50 text-sky-600 ring-sky-100',
  },
  skipped: {
    key: 'skipped',
    label: 'Bỏ qua',
    icon: MinusCircle,
    tint: 'bg-slate-100 text-slate-500 ring-slate-200',
  },
  idle: {
    key: 'idle',
    label: 'Chưa chạy',
    icon: CircleDashed,
    tint: 'bg-slate-50 text-slate-400 ring-slate-200',
  },
};

function stateOf(run: OverviewAutomationRun) {
  if (run.status === 'ok') return states.ok;
  if (run.status === 'error' || run.status === 'failed') return states.error;
  if (run.status === 'running') return states.running;
  if (run.status === 'skipped') return states.skipped;
  return states.idle;
}

const formatNumber = new Intl.NumberFormat('vi-VN');

function automationName(type: string) {
  return type in cardNames ? cardNames[type as NodeType] : type;
}

function runTime(at: string | null) {
  if (!at) return '';
  const time = new Date(at);
  return Number.isFinite(time.getTime()) ? vietnamTime(time) : '';
}

function storageOf(storage: unknown) {
  if (storage === null || typeof storage !== 'object') return null;
  const { count, bytes } = storage as { count?: unknown; bytes?: unknown };
  if (typeof count !== 'number' || typeof bytes !== 'number') return null;
  return { count, bytes };
}

function sizeText(bytes: number) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return {
    value: value.toLocaleString('vi-VN', {
      maximumFractionDigits: value < 10 && unit > 0 ? 1 : 0,
    }),
    unit: units[unit],
  };
}

function AutomationCard({ runs }: { runs: OverviewAutomationRun[] }) {
  const tally = (key: RunState['key']) =>
    runs.filter((run) => stateOf(run).key === key).length;
  const summary = [
    { state: states.ok, count: tally('ok') },
    { state: states.error, count: tally('error') },
    { state: states.running, count: tally('running') },
    { state: states.idle, count: tally('idle') + tally('skipped') },
  ].filter(({ count }) => count > 0);
  return (
    <section className="border-border bg-card min-w-0 overflow-hidden rounded-2xl border shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-violet-100">
            <Workflow size={20} aria-hidden />
          </span>
          <div>
            <h2 className="text-foreground text-base font-semibold">
              Tự động hóa hôm nay
            </h2>
            <p className="text-muted-foreground text-xs">
              {runs.length
                ? `${formatNumber.format(runs.length)} tác vụ được lên lịch`
                : 'Chưa có tác vụ nào'}
            </p>
          </div>
        </div>
        <Link
          href={RouteConstant.dashboard.settings.jobs}
          className="text-muted-foreground hover:text-primary group inline-flex items-center gap-1 text-xs font-medium"
        >
          Cài đặt tác vụ
          <ArrowRight
            size={14}
            aria-hidden
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </header>
      {summary.length > 0 && (
        <div className="flex flex-wrap gap-2 px-5 pb-3">
          {summary.map(({ state, count }) => (
            <span
              key={state.key}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${state.tint}`}
            >
              <state.icon size={13} aria-hidden />
              {formatNumber.format(count)} {state.label.toLowerCase()}
            </span>
          ))}
        </div>
      )}
      {runs.length ? (
        <ul className="border-border divide-border divide-y border-t">
          {runs.map((run) => {
            const state = stateOf(run);
            const time = runTime(run.at);
            return (
              <li
                key={run.type}
                className="hover:bg-muted/60 flex items-center gap-3 px-5 py-3 transition-colors"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ${state.tint}`}
                >
                  <state.icon
                    size={16}
                    aria-hidden
                    className={state.key === 'running' ? 'animate-spin' : ''}
                  />
                </span>
                <span className="text-foreground min-w-0 flex-1 truncate text-sm font-medium">
                  {automationName(run.type)}
                </span>
                <span className="flex shrink-0 flex-col items-end leading-tight">
                  <span
                    className={`text-xs font-semibold ${state.tint.split(' ')[1]}`}
                  >
                    {state.label}
                  </span>
                  <span className="text-muted-foreground text-[11px] tabular-nums">
                    {time ? `lúc ${time}` : '—'}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="border-border text-muted-foreground flex flex-col items-center gap-2 border-t px-5 py-10 text-sm">
          <CircleDashed size={28} aria-hidden className="text-slate-300" />
          Chưa có tác vụ tự động nào.
        </div>
      )}
    </section>
  );
}

function StorageCard({ storage }: { storage: unknown }) {
  const usage = storageOf(storage);
  const total = usage ? sizeText(usage.bytes) : null;
  const average =
    usage && usage.count ? sizeText(usage.bytes / usage.count) : null;
  return (
    <section className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-5 text-white shadow-sm">
      <HardDrive
        size={140}
        aria-hidden
        className="pointer-events-none absolute -right-8 -bottom-8 text-white/5"
      />
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
          <HardDrive size={20} aria-hidden />
        </span>
        <div>
          <h2 className="text-base font-semibold">Dung lượng sơ đồ mặt bằng</h2>
          <p className="text-xs text-white/60">Ảnh sơ đồ đã tải lên máy chủ</p>
        </div>
      </div>
      {usage && total ? (
        <>
          <p className="mt-6 flex items-baseline gap-1.5">
            <span className="text-4xl font-bold tracking-tight tabular-nums">
              {total.value}
            </span>
            <span className="text-lg font-medium text-white/70">
              {total.unit}
            </span>
          </p>
          <dl className="mt-auto grid grid-cols-2 gap-3 pt-6">
            <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
              <dt className="flex items-center gap-1.5 text-[11px] text-white/60">
                <Images size={13} aria-hidden />
                Số ảnh
              </dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">
                {formatNumber.format(usage.count)}
              </dd>
            </div>
            <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
              <dt className="text-[11px] text-white/60">Trung bình / ảnh</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">
                {average ? `${average.value} ${average.unit}` : '—'}
              </dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-6 text-sm text-white/60">Chưa có dữ liệu</p>
      )}
    </section>
  );
}

export function AdminPanel({
  admin,
}: {
  admin: NonNullable<OverviewView['admin']>;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <AutomationCard runs={admin.automation} />
      <StorageCard storage={admin.storage} />
    </div>
  );
}
