import { ArrowRight, History } from 'lucide-react';
import type { FacilityChange } from '../types/report.types';
import { reportText } from '../report-values';

export function FacilityChangedBadge({
  changes,
}: {
  changes?: FacilityChange[];
}) {
  if (!changes?.length) return null;
  return (
    <span
      title={changes.map(({ label }) => label).join(', ')}
      className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-amber-200"
    >
      <History className="size-3" aria-hidden />
      Đã đổi thông tin
    </span>
  );
}

export function FacilityChangesDetail({
  changes,
}: {
  changes?: FacilityChange[];
}) {
  if (!changes?.length) return null;
  return (
    <div className="overflow-hidden rounded-lg border border-amber-200 bg-amber-50/60">
      <p className="flex items-center gap-1.5 border-b border-amber-200 px-3 py-2 text-xs font-semibold text-amber-800">
        <History className="size-3.5" aria-hidden />
        Thông tin cơ sở đã thay đổi so với lúc báo cáo
      </p>
      <table className="w-full text-xs">
        <thead>
          <tr className="text-amber-700/80">
            <th className="px-3 py-1.5 text-left font-medium">Thông tin</th>
            <th className="px-3 py-1.5 text-left font-medium">Lúc báo cáo</th>
            <th aria-hidden />
            <th className="px-3 py-1.5 text-left font-medium">Hiện nay</th>
          </tr>
        </thead>
        <tbody>
          {changes.map((change) => (
            <tr key={change.label} className="border-t border-amber-100">
              <td className="px-3 py-1.5 font-medium text-slate-700">
                {change.label}
              </td>
              <td className="px-3 py-1.5 text-slate-500 line-through decoration-slate-300">
                {reportText(change.reported)}
              </td>
              <td className="text-amber-500">
                <ArrowRight className="size-3.5" aria-hidden />
              </td>
              <td className="px-3 py-1.5 font-medium text-slate-900">
                {reportText(change.current)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
