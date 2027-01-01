import { Fragment } from 'react';
import type { FacilityStatisticsType } from '@/features/facility/types/facility.types';
import {
  formatNumber,
  getPercent,
} from '@/features/facility/statistics/statistics-chart-data';

const emptyLabel = 'Chưa nhập';

export function StatisticFacilityTab({
  data,
}: {
  data: FacilityStatisticsType;
}) {
  const { total, active, new: fresh, ended } = data.totalFacilities;
  const summary = [
    { label: 'Đang hiệu lực', value: active },
    { label: 'Cơ sở mới', value: fresh },
    { label: 'Đã kết thúc', value: ended },
  ];

  return (
    <div className="border-border overflow-hidden rounded-lg border">
      <div className="bg-muted/30 flex flex-wrap items-baseline gap-x-8 gap-y-2 px-4 py-3">
        <p className="text-sm">
          <span className="text-muted-foreground">Tổng số cơ sở </span>
          <strong className="text-primary text-lg font-semibold tabular-nums">
            {formatNumber(total)}
          </strong>
        </p>
        {summary.map((item) => (
          <p key={item.label} className="text-sm">
            <span className="text-muted-foreground">{item.label} </span>
            <strong className="font-semibold tabular-nums">
              {formatNumber(item.value)}
            </strong>
            <span className="text-muted-foreground ml-1 text-xs tabular-nums">
              ({getPercent(item.value, total)}%)
            </span>
          </p>
        ))}
      </div>

      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="bg-muted border-border border-y">
            <th className="text-muted-foreground px-4 py-2 text-xs font-semibold tracking-wide uppercase">
              Giá trị
            </th>
            <th className="text-muted-foreground w-28 px-4 py-2 text-right text-xs font-semibold tracking-wide uppercase">
              Số cơ sở
            </th>
            <th className="text-muted-foreground w-64 px-4 py-2 text-xs font-semibold tracking-wide uppercase">
              Tỉ lệ
            </th>
          </tr>
        </thead>
        <tbody>
          {data.columns.map((column) => (
            <Fragment key={column.id}>
              <tr className="border-border border-t">
                <td
                  colSpan={3}
                  className="text-foreground px-4 pt-4 pb-1 text-sm font-semibold"
                >
                  {column.label}
                </td>
              </tr>
              {column.rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="text-muted-foreground px-4 pb-3 pl-8 text-sm"
                  >
                    Chưa có dữ liệu
                  </td>
                </tr>
              ) : (
                column.rows.map((row, index) => {
                  const empty = row.name === emptyLabel;
                  const percent = getPercent(row.count, total);
                  const last = index === column.rows.length - 1;
                  return (
                    <tr key={row.name} className="hover:bg-muted/40 transition">
                      <td
                        className={`px-4 py-1.5 pl-8 ${last ? 'pb-3' : ''} ${
                          empty ? 'text-muted-foreground italic' : ''
                        }`}
                      >
                        {row.name}
                      </td>
                      <td
                        className={`px-4 py-1.5 text-right font-medium tabular-nums ${last ? 'pb-3' : ''}`}
                      >
                        {formatNumber(row.count)}
                      </td>
                      <td className={`px-4 py-1.5 ${last ? 'pb-3' : ''}`}>
                        <div className="flex items-center gap-3">
                          <div className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
                            <div
                              className={`h-full rounded-full ${
                                empty ? 'bg-muted-foreground/40' : 'bg-primary'
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <span className="text-muted-foreground w-9 text-right text-xs tabular-nums">
                            {percent}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
