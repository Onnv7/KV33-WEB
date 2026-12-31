'use client';

import { useState, type FormEvent } from 'react';
import { downloadWord } from '@/features/daily-word/daily-word-download';
import { AppError } from '@/shared/errors/app-error';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { inputClass } from '@/shared/ui/form-classes';
import { Modal } from '@/shared/ui/modal';
import { computeDefaults, resolveValues, type FieldKey } from '../defaults';
import { inspectionDocsApi } from '../inspection-docs.api';
import type {
  RegistrationDefaults,
  RegistrationRow,
  RegistrationSchedule,
} from '../types';

const groups: { title: string; fields: [FieldKey, string][] }[] = [
  {
    title: 'Văn bản',
    fields: [
      ['thang_kiem_tra', 'Tháng kiểm tra'],
      ['phuong', 'Phường'],
      ['so_co_so', 'Số cơ sở'],
      ['so_van_ban', 'Số văn bản'],
      ['so_thong_bao', 'Số thông báo'],
      ['ngay_thong_bao', 'Ngày thông báo'],
      ['ngay_ky', 'Ngày ký'],
      ['thang_ky', 'Tháng ký'],
      ['nam_ky', 'Năm ký'],
      ['so_ke_hoach', 'Số kế hoạch'],
      ['ngay_ke_hoach', 'Ngày kế hoạch'],
      ['nam_ke_hoach_ap_dung', 'Năm áp dụng kế hoạch'],
      ['so_to_trinh', 'Số tờ trình'],
      ['ngay_to_trinh', 'Ngày tờ trình'],
    ],
  },
  {
    title: 'Đoàn kiểm tra',
    fields: [
      ['truong_doan', 'Trưởng đoàn'],
      ['truong_doan_chuc_vu', 'Chức vụ trưởng đoàn'],
      ['pho_truong_doan', 'Phó trưởng đoàn'],
      ['pho_truong_doan_chuc_vu', 'Chức vụ phó trưởng đoàn'],
      ['thanh_vien', 'Thành viên'],
      ['thanh_vien_chuc_vu', 'Chức vụ thành viên'],
      ['can_bo_lien_he', 'Cán bộ liên hệ'],
      ['sdt_lien_he', 'Số điện thoại liên hệ'],
    ],
  },
  {
    title: 'Ký và nơi nhận',
    fields: [
      ['nguoi_ky', 'Người ký'],
      ['pho_truong_phong_nhan', 'Phó trưởng phòng nhận'],
      ['can_bo_lap', 'Cán bộ lập'],
      ['nguoi_soan', 'Người soạn'],
      ['so_ban', 'Số bản'],
    ],
  },
];

const rowFields: [keyof RegistrationRow, string, string][] = [
  ['name', 'Tên cơ sở', 'sm:w-[34%]'],
  ['address', 'Địa chỉ', 'sm:w-[34%]'],
  ['time', 'Thời gian', 'sm:w-32'],
  ['note', 'Ghi chú', ''],
];

const placeholders: Partial<Record<FieldKey, string>> = {
  ngay_ke_hoach: '11 tháng 12 năm 2026',
};

type Props = {
  schedules: RegistrationSchedule[];
  officerId: string;
  onClose: () => void;
};

function RegistrationDocsForm({
  schedules,
  officerId,
  defaults,
  onClose,
}: Props & { defaults: RegistrationDefaults }) {
  const [initial] = useState(() =>
    computeDefaults(schedules, defaults.officer, new Date(), defaults.values),
  );
  const [values, setValues] = useState(initial.values);
  const [rows, setRows] = useState(initial.rows);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await inspectionDocsApi.generate({
        officerId,
        inspectionIds: schedules.map((schedule) => schedule.id),
        values: resolveValues(values),
        rows,
      });
      const month = values.thang_kiem_tra.replaceAll('/', '-');
      downloadWord(response, `Ho_so_dang_ky_kiem_tra_${month}.zip`);
      toast.success({ message: 'Đã tạo hồ sơ đăng ký.' });
      onClose();
    } catch (error) {
      setError(
        (error instanceof AppError && error.subErrorMessage) ||
          'Không thể tạo hồ sơ. Vui lòng thử lại.',
      );
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="space-y-5">
        {groups.map((group) => (
          <fieldset key={group.title} disabled={busy} className="min-w-0">
            <legend className="text-foreground mb-2 text-sm font-semibold">
              {group.title}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.fields.map(([key, label]) => (
                <label key={key} className="space-y-1 text-xs font-medium">
                  <span>{label}</span>
                  <input
                    value={values[key]}
                    placeholder={placeholders[key]}
                    maxLength={500}
                    onChange={(event) => {
                      const { value } = event.target;
                      setValues((current) => ({ ...current, [key]: value }));
                    }}
                    className={inputClass()}
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <fieldset disabled={busy} className="min-w-0">
          <legend className="text-foreground mb-2 text-sm font-semibold">
            Danh sách cơ sở ({rows.length})
          </legend>
          <div className="border-border overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-muted text-left text-xs">
                <tr>
                  <th className="w-12 px-2 py-2 text-center">STT</th>
                  {rowFields.map(([key, label, width]) => (
                    <th key={key} className={`px-2 py-2 ${width}`}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index} className="border-border border-t">
                    <td className="px-2 py-1 text-center">{index + 1}</td>
                    {rowFields.map(([key, label]) => (
                      <td key={key} className="px-1 py-1">
                        <input
                          value={row[key]}
                          aria-label={`${label} dòng ${index + 1}`}
                          onChange={(event) => {
                            const { value } = event.target;
                            setRows((current) =>
                              current.map((item, position) =>
                                position === index
                                  ? { ...item, [key]: value }
                                  : item,
                              ),
                            );
                          }}
                          className={inputClass()}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </fieldset>
      </div>
      <div className="border-border flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        {error && (
          <p role="alert" className="text-destructive mr-auto text-sm">
            {error}
          </p>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="border-border hover:bg-muted inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium transition disabled:opacity-50"
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={busy}
          className="bg-primary hover:bg-primary-hover inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-white transition disabled:opacity-50"
        >
          {busy ? 'Đang tạo...' : 'Tạo'}
        </button>
      </div>
    </form>
  );
}

export function RegistrationDocsDialog(props: Props) {
  const defaults = useResource(
    `inspection-docs-defaults::${props.officerId}`,
    () => inspectionDocsApi.getDefaults(props.officerId),
  );

  return (
    <Modal
      open
      onClose={props.onClose}
      title="Tạo hồ sơ đăng ký kiểm tra"
      maxWidth="max-w-5xl"
    >
      {defaults.data ? (
        <RegistrationDocsForm {...props} defaults={defaults.data} />
      ) : defaults.error ? (
        <p role="alert" className="text-destructive text-sm">
          Không tải được thông tin đã nhớ.{' '}
          <button type="button" onClick={defaults.retry} className="underline">
            Thử lại
          </button>
        </p>
      ) : (
        <p className="text-muted-foreground text-sm">Đang tải...</p>
      )}
    </Modal>
  );
}
