import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { RowAction } from '@/shared/ui/row-action';
import { AlertCircle, Trash2 } from 'lucide-react';

import { Badge } from '@/shared/ui/badge';
import {
  ownerTypeTones,
  facilityAppendixTones,
  facilityStatusTones,
  ownerTypeMap,
  facilityAppendixMap,
  facilityStatusMap,
} from '@/shared/constants/enum.constant';
import type { ExcelRow } from '@/features/facility/import/excel-row';

type ExcelPreviewTableProps = {
  rows: ExcelRow[];
  columns: TableColumn[];
  invalidCount: number;
  onClear: () => void;
  onDeleteRow: (id: number) => void;
};

export function ExcelPreviewTable({
  rows,
  columns,
  invalidCount,
  onClear,
  onDeleteRow,
}: ExcelPreviewTableProps) {
  return (
    <div className="border-border overflow-hidden rounded-xl border">
      <div className="border-border bg-muted/30 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <div>
          <h3 className="text-foreground text-sm font-semibold">
            Xem trước dữ liệu
          </h3>

          <p className="text-muted-foreground mt-0.5 text-xs">
            Kiểm tra lỗi trước khi xác nhận tạo cơ sở.
          </p>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="text-muted-foreground inline-flex items-center gap-1.5 text-xs transition hover:text-red-500"
        >
          <Trash2 size={14} />
          Xóa dữ liệu
        </button>
      </div>
      <div className="max-h-[430px] overflow-auto">
        <table className="w-full min-w-[1450px] border-collapse text-left text-xs">
          <thead className="bg-muted/50 sticky top-0 z-10">
            <tr>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Dòng Excel
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Tên cơ sở
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Chủ sở hữu
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Mã PC07
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Mã trung tâm
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Khai báo CSDL
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Cam kết truyền tin
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Lắp đặt thiết bị truyền tin
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Năm thành lập
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Phân loại
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Trạng thái cơ sở
              </th>
              {columns.map((column) => (
                <th
                  key={column.id}
                  className="border-border border-b px-3 py-3 font-semibold"
                >
                  {column.label}
                </th>
              ))}
              <th className="border-border border-b px-3 py-3 font-semibold">
                Kiểm tra dữ liệu
              </th>
              <th className="border-border border-b px-3 py-3 font-semibold">
                Thao tác
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-border border-b last:border-0">
                <td className="text-muted-foreground px-3 py-3">
                  {row.excelRow}
                </td>
                <td className="text-foreground max-w-[220px] truncate px-3 py-3 font-medium">
                  {row.data.name || '—'}
                </td>
                <td className="text-foreground px-3 py-3">
                  {row.data.ownerType === undefined ? (
                    '—'
                  ) : (
                    <Badge tone={ownerTypeTones[row.data.ownerType]}>
                      {ownerTypeMap[row.data.ownerType] ?? row.data.ownerType}
                    </Badge>
                  )}
                </td>
                <td className="text-foreground px-3 py-3">
                  {row.data.pc07RecordCode || '—'}
                </td>
                <td className="text-foreground px-3 py-3">
                  {row.data.commandCenter?.code || '—'}
                </td>
                <td className="text-foreground px-3 py-3">
                  {row.data.commandCenter.isDbDeclared === undefined
                    ? '—'
                    : row.data.commandCenter.isDbDeclared
                      ? 'Có'
                      : 'Không'}
                </td>
                <td className="text-foreground px-3 py-3">
                  {row.data.commandCenter?.isTransmissionCommitted === undefined
                    ? '—'
                    : row.data.commandCenter.isTransmissionCommitted
                      ? 'Có'
                      : 'Không'}
                </td>
                <td className="text-foreground px-3 py-3">
                  {row.data.commandCenter?.hasInstalledTransmission ===
                  undefined
                    ? '—'
                    : row.data.commandCenter.hasInstalledTransmission
                      ? 'Có'
                      : 'Không'}
                </td>
                <td className="text-foreground px-3 py-3">
                  {Number.isFinite(row.data.establishedYear)
                    ? row.data.establishedYear
                    : '—'}
                </td>
                <td className="text-foreground px-3 py-3">
                  {row.data.facilityAppendixList.length ? (
                    <div className="flex flex-wrap gap-1">
                      {row.data.facilityAppendixList
                        .filter((item) => facilityAppendixMap[item])
                        .map((item) => (
                          <Badge key={item} tone={facilityAppendixTones[item]}>
                            {facilityAppendixMap[item]}
                          </Badge>
                        ))}
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="text-foreground px-3 py-3">
                  {row.data.facilityStatus === undefined ? (
                    '—'
                  ) : (
                    <Badge tone={facilityStatusTones[row.data.facilityStatus]}>
                      {facilityStatusMap[row.data.facilityStatus] ?? '—'}
                    </Badge>
                  )}
                </td>
                {columns.map((column) => (
                  <td key={column.id} className="text-foreground px-3 py-3">
                    {row.customDisplay[column.id] || '—'}
                  </td>
                ))}
                <td className="px-3 py-3">
                  {row.errors.length === 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                      Hợp lệ
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-1 text-[11px] font-medium text-red-600">
                      <span className="size-1.5 rounded-full bg-red-500" />
                      {row.errors.length} lỗi
                    </span>
                  )}
                </td>
                <td className="px-3 py-3">
                  <RowAction
                    icon={Trash2}
                    label={`Xóa dòng ${row.excelRow}`}
                    hint="Xóa dòng"
                    tone="danger"
                    onClick={() => onDeleteRow(row.id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {invalidCount > 0 && (
        <div className="border-t border-red-200 bg-red-50/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <AlertCircle size={17} className="text-red-600" />
            <h4 className="text-sm font-semibold text-red-700">
              Chi tiết lỗi dữ liệu
            </h4>
          </div>
          <div className="max-h-[250px] space-y-3 overflow-y-auto">
            {rows
              .filter((row) => row.errors.length > 0)
              .map((row) => (
                <div
                  key={row.id}
                  className="rounded-lg border border-red-200 bg-white p-3"
                >
                  <p className="text-xs font-semibold text-red-700">
                    Dòng Excel {row.excelRow}:{' '}
                    {row.data.name || 'Chưa có tên cơ sở'}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {row.errors.map((message, index) => (
                      <li
                        key={`${row.id}-${index}`}
                        className="text-xs leading-5 text-red-600"
                      >
                        • {message}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
