'use client';

import Link from 'next/link';
import { Pencil } from 'lucide-react';
import {
  LoadError,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { formatNotifyDate } from '@/features/notify/notify.constants';
import { Badge } from '@/shared/ui/badge';
import { useResource } from '@/shared/hooks/use-resource';
import { settingsApi, type AutomaticJob } from '../settings.api';

function formatRun(value: string | null) {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value))
    return value.split('-').reverse().join('/');
  return formatNotifyDate(value);
}

function resultTone(result: string) {
  return result.startsWith('Thất bại') ? 'red' : 'emerald';
}

function JobCard({ job }: { job: AutomaticJob }) {
  return (
    <li className="border-border bg-card space-y-3 rounded-xl border p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold">{job.name}</h2>
            <Badge tone={job.enabled ? 'emerald' : 'neutral'}>
              {job.enabled ? 'Đang bật' : 'Đang tắt'}
            </Badge>
            {!job.configurable && <Badge tone="sky">Cố định</Badge>}
          </div>
          <p className="text-muted-foreground text-sm">{job.description}</p>
        </div>
        {job.editPath && (
          <Link href={job.editPath} className={secondaryButton}>
            <Pencil size={16} />
            {job.configurable ? 'Sửa lịch' : 'Xem cấu hình'}
          </Link>
        )}
      </div>
      <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground text-xs">Lịch chạy</dt>
          <dd className="font-medium">{job.schedule}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-xs">Lần chạy gần nhất</dt>
          <dd className="font-medium">
            {job.lastRunAt ? formatRun(job.lastRunAt) : 'Không ghi nhận'}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-xs">Kết quả</dt>
          <dd>
            {job.lastResult ? (
              <Badge tone={resultTone(job.lastResult)}>{job.lastResult}</Badge>
            ) : (
              <span className="font-medium">Không ghi nhận</span>
            )}
          </dd>
        </div>
      </dl>
    </li>
  );
}

export default function AutomaticJobs() {
  const { data, error, loading, retry } = useResource(
    'settings:jobs',
    settingsApi.jobs,
  );
  return (
    <div className="max-w-4xl space-y-3">
      <p className="text-muted-foreground text-sm">
        Các tác vụ máy chủ tự chạy theo giờ Việt Nam. Bấm “Sửa lịch” để đổi
        giờ hoặc bật, tắt tại trang cấu hình của từng chức năng. Tác vụ “Cố
        định” có lịch đặt sẵn trong hệ thống và chỉ xem được.
      </p>
      {loading && (
        <p role="status" className="text-sm">
          Đang tải lịch chạy…
        </p>
      )}
      {error && (
        <LoadError retry={retry}>Không tải được lịch chạy tự động.</LoadError>
      )}
      {data && (
        <ul className="space-y-3">
          {data.map((job) => (
            <JobCard key={job.key} job={job} />
          ))}
        </ul>
      )}
    </div>
  );
}
