'use client';

import { useCallback, useState } from 'react';
import { ScheduleHint } from '@/shared/ui/schedule-hint';
import { useReportAction } from '../hooks/use-report-action';
import { useReportWindow } from '../hooks/use-report-window';
import { reportService } from '../report.service';
import { secondaryButton } from './report-controls';
import { WindowBar } from './report-window';

export default function ReportWindowSettings() {
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((current) => current + 1), []);
  const { data, error } = useReportWindow(`settings:${version}`, refresh);
  const { busy, run } = useReportAction(refresh);

  return (
    <div className="max-w-2xl space-y-3">
      <WindowBar data={data} error={error} refresh={refresh}>
        <button
          type="button"
          disabled={busy || !data}
          className={secondaryButton}
          onClick={() => {
            if (data)
              void run(
                () => reportService.setManual(!data.isOpen),
                data.isOpen ? 'Đã khóa nhập báo cáo' : 'Đã mở nhập báo cáo',
              );
          }}
        >
          {!data
            ? 'Đang tải…'
            : data.isOpen
              ? 'Khóa nhập ngay'
              : 'Mở nhập ngay'}
        </button>
      </WindowBar>
      <p className="text-muted-foreground text-sm">
        Mở hoặc khóa thủ công có hiệu lực đến mốc tự động tiếp theo.
      </p>
      <ScheduleHint />
    </div>
  );
}
