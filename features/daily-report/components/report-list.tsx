import { formatDate } from '@/shared/format-date';
import { Search, ClipboardList } from 'lucide-react';
import {
  formatCurrency,
  type DailyReport,
} from '@/features/daily-report/daily-report-data';

export function ReportList({
  filteredReports,
  searchKey,
  setSearchKey,
}: {
  filteredReports: DailyReport[];
  searchKey: string;
  setSearchKey: (value: string) => void;
}) {
  return (
    <section className="border-border bg-card min-w-0 rounded-xl border">
      <div className="border-border flex flex-col justify-between gap-3 border-b p-4 md:flex-row md:items-center md:p-5">
        <div>
          <h2 className="text-sm font-semibold">Danh sách báo cáo</h2>
          <p className="text-muted-foreground mt-1 text-xs">
            Hiển thị {filteredReports.length} báo cáo
          </p>
        </div>

        <div className="border-border flex h-9 w-full items-center gap-2 rounded-lg border px-3 md:w-72">
          <Search size={16} className="text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Tìm cơ sở, người báo cáo..."
            value={searchKey}
            onChange={(event) => setSearchKey(event.target.value)}
            className="placeholder:text-muted-foreground w-full min-w-0 bg-transparent text-xs outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-muted/60">
            <tr className="text-muted-foreground text-xs">
              <th className="w-16 px-4 py-3 text-center font-semibold">STT</th>
              <th className="w-36 px-4 py-3 font-semibold">Ngày báo cáo</th>
              <th className="px-4 py-3 font-semibold">Cơ sở kiểm tra</th>
              <th className="w-36 px-4 py-3 text-center font-semibold">
                Xử phạt
              </th>
              <th className="w-44 px-4 py-3 text-right font-semibold">
                Số tiền
              </th>
              <th className="w-48 px-4 py-3 font-semibold">Người báo cáo</th>
            </tr>
          </thead>

          <tbody className="divide-border divide-y">
            {filteredReports.length > 0 ? (
              filteredReports.map((report, index) => (
                <tr
                  key={report.id}
                  className="hover:bg-muted/40 transition-colors"
                >
                  <td className="text-muted-foreground px-4 py-4 text-center">
                    {index + 1}
                  </td>

                  <td className="px-4 py-4 whitespace-nowrap tabular-nums">
                    {formatDate(report.reportDate, 'report')}
                  </td>

                  <td className="px-4 py-4 font-medium">
                    {report.facilityName}
                  </td>

                  <td className="px-4 py-4 text-center">
                    {report.hasPenalty ? (
                      <span className="bg-destructive/10 text-destructive inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium">
                        Có xử phạt
                      </span>
                    ) : (
                      <span className="bg-success/10 text-success inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium">
                        Không
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-4 text-right font-medium whitespace-nowrap tabular-nums">
                    {report.hasPenalty
                      ? formatCurrency(report.penaltyAmount)
                      : '-'}
                  </td>

                  <td className="px-4 py-4">{report.reporter}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-12">
                  <div className="text-muted-foreground flex flex-col items-center justify-center gap-2">
                    <ClipboardList size={34} strokeWidth={1.5} />
                    <p className="text-sm">Không tìm thấy báo cáo phù hợp.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-border flex items-center justify-between border-t px-4 py-3">
        <p className="text-muted-foreground text-xs">
          Tổng cộng {filteredReports.length} báo cáo
        </p>
      </div>
    </section>
  );
}
