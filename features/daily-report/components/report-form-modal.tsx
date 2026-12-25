import type { Dispatch, FormEvent, SetStateAction } from 'react';
import { Plus, X } from 'lucide-react';
import type { ReportFormData } from '@/features/daily-report/daily-report-data';

export function ReportFormModal({
  formData,
  setFormData,
  onClose,
  handleSubmit,
}: {
  formData: ReportFormData;
  setFormData: Dispatch<SetStateAction<ReportFormData>>;
  onClose: () => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        className="border-border bg-card flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border shadow-2xl"
      >
        {/* Modal Header */}
        <div className="border-border flex shrink-0 items-center justify-between border-b px-5 py-4">
          <div>
            <h2 id="report-modal-title" className="text-base font-semibold">
              Thêm báo cáo công tác
            </h2>

            <p className="text-muted-foreground mt-1 text-xs">
              Nhập thông tin kết quả thực hiện nhiệm vụ.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg p-2 transition-colors"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          {/* Modal Body */}
          <div className="space-y-4 overflow-y-auto p-5">
            <div className="space-y-2">
              <label htmlFor="reportDate" className="block text-xs font-medium">
                Ngày báo cáo <span className="text-destructive">*</span>
              </label>

              <input
                id="reportDate"
                type="date"
                required
                value={formData.reportDate}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    reportDate: event.target.value,
                  }))
                }
                className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="facilityName"
                className="block text-xs font-medium"
              >
                Cơ sở kiểm tra <span className="text-destructive">*</span>
              </label>

              <input
                id="facilityName"
                type="text"
                required
                placeholder="Nhập tên cơ sở kiểm tra"
                value={formData.facilityName}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    facilityName: event.target.value,
                  }))
                }
                className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="reporter" className="block text-xs font-medium">
                Người báo cáo <span className="text-destructive">*</span>
              </label>

              <input
                id="reporter"
                type="text"
                required
                placeholder="Nhập họ và tên người báo cáo"
                value={formData.reporter}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    reporter: event.target.value,
                  }))
                }
                className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2"
              />
            </div>

            <div className="border-border space-y-3 rounded-lg border p-4">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.hasPenalty}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      hasPenalty: event.target.checked,
                      penaltyAmount: event.target.checked
                        ? previous.penaltyAmount
                        : '',
                    }))
                  }
                  className="accent-primary size-4"
                />

                <span className="text-sm font-medium">
                  Có phát sinh xử phạt vi phạm
                </span>
              </label>

              {formData.hasPenalty && (
                <div className="space-y-2">
                  <label
                    htmlFor="penaltyAmount"
                    className="block text-xs font-medium"
                  >
                    Số tiền xử phạt (VNĐ){' '}
                    <span className="text-destructive">*</span>
                  </label>

                  <input
                    id="penaltyAmount"
                    type="number"
                    min={1}
                    required
                    placeholder="Nhập số tiền xử phạt"
                    value={formData.penaltyAmount}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        penaltyAmount: event.target.value,
                      }))
                    }
                    className="border-border bg-background focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border px-3 text-sm outline-none focus:ring-2"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="border-border flex shrink-0 justify-end gap-2 border-t px-5 py-4">
            <button
              type="button"
              onClick={onClose}
              className="border-border hover:bg-muted h-10 rounded-lg border px-4 text-sm font-medium transition-colors"
            >
              Hủy
            </button>

            <button
              type="submit"
              className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition-colors"
            >
              <Plus size={16} />
              Lưu báo cáo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
