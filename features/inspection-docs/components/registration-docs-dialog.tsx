'use client';

import { useState, type FormEvent } from 'react';
import { downloadWord } from '@/features/daily-word/daily-word-download';
import { AppError } from '@/shared/errors/app-error';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { choiceClass, inputClass } from '@/shared/ui/form-classes';
import { Modal } from '@/shared/ui/modal';
import {
  computeDefaults,
  formatLongDate,
  formatRowTime,
  parseLongDate,
  parseRowTime,
  type FieldKey,
} from '../defaults';
import { inspectionDocsApi } from '../inspection-docs.api';
import type {
  RegistrationDefaults,
  RegistrationRow,
  RegistrationSchedule,
} from '../types';

type Field = {
  key: FieldKey;
  label: string;
  span: string;
  long?: boolean;
  date?: boolean;
};

const field = (
  key: FieldKey,
  label: string,
  span = 'sm:col-span-6',
  long = false,
): Field => ({ key, label, span, long });

const groups: { title: string; rows: Field[][] }[] = [
  {
    title: 'Văn bản',
    rows: [
      [
        field('thang_kiem_tra', 'Tháng kiểm tra', 'sm:col-span-3'),
        field('phuong', 'Phường', 'sm:col-span-5'),
        field('so_co_so', 'Số cơ sở', 'sm:col-span-2'),
        field('nam_ky', 'Năm ký', 'sm:col-span-2'),
      ],
      [
        field(
          'ke_hoach',
          'Căn cứ kế hoạch (cả đoạn, Thông báo tự đổi thành "Thực hiện …")',
          'sm:col-span-12',
          true,
        ),
      ],
      [
        field('so_to_trinh', 'Số tờ trình', 'sm:col-span-4'),
        {
          ...field('ngay_to_trinh', 'Ngày tờ trình', 'sm:col-span-8'),
          date: true,
        },
      ],
    ],
  },
  {
    title: 'Đoàn kiểm tra',
    rows: [
      [
        field('truong_doan', 'Trưởng đoàn', 'sm:col-span-4'),
        field('truong_doan_chuc_vu', 'Chức vụ trưởng đoàn', 'sm:col-span-8'),
      ],
      [
        field('pho_truong_doan', 'Phó trưởng đoàn', 'sm:col-span-4'),
        field(
          'pho_truong_doan_chuc_vu',
          'Chức vụ phó trưởng đoàn',
          'sm:col-span-8',
        ),
      ],
      [
        field('thanh_vien', 'Thành viên', 'sm:col-span-4'),
        field('thanh_vien_chuc_vu', 'Chức vụ thành viên', 'sm:col-span-8'),
      ],
      [
        field('can_bo_lien_he', 'Cán bộ liên hệ', 'sm:col-span-8'),
        field('sdt_lien_he', 'Số điện thoại liên hệ', 'sm:col-span-4'),
      ],
    ],
  },
  {
    title: 'Ký và nơi nhận',
    rows: [
      [
        field('nguoi_ky', 'Người ký'),
        field('pho_truong_phong_nhan', 'Phó trưởng phòng nhận'),
      ],
      [
        field('can_bo_lap', 'Cán bộ lập', 'sm:col-span-6'),
        field('nguoi_soan', 'Người soạn', 'sm:col-span-4'),
        field('so_ban', 'Số bản', 'sm:col-span-2'),
      ],
    ],
  },
];

const rowFields: [keyof RegistrationRow, string, string][] = [
  ['name', 'Tên cơ sở', ''],
  ['address', 'Địa chỉ', ''],
  ['time', 'Thời gian', 'w-[300px]'],
  ['note', 'Ghi chú', 'w-[140px]'],
];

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
  const [red, setRed] = useState(false);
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
        values,
        rows,
        red,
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
            <div className="space-y-3">
              {group.rows.map((row) => (
                <div
                  key={row.map((item) => item.key).join()}
                  className="grid gap-3 sm:grid-cols-12"
                >
                  {row.map(({ key, label, span, long, date }) => {
                    const change = (value: string) =>
                      setValues((current) => ({ ...current, [key]: value }));
                    return (
                      <label
                        key={key}
                        className={`min-w-0 space-y-1 text-xs font-medium ${span}`}
                      >
                        <span>{label}</span>
                        {date ? (
                          <input
                            type="date"
                            value={parseLongDate(values[key])}
                            onChange={(event) =>
                              change(formatLongDate(event.target.value))
                            }
                            className={inputClass()}
                          />
                        ) : long ? (
                          <textarea
                            value={values[key]}
                            rows={3}
                            maxLength={500}
                            onChange={(event) => change(event.target.value)}
                            className={`${inputClass()} h-auto resize-y py-2 leading-relaxed`}
                          />
                        ) : (
                          <input
                            value={values[key]}
                            maxLength={500}
                            onChange={(event) => change(event.target.value)}
                            className={inputClass()}
                          />
                        )}
                      </label>
                    );
                  })}
                </div>
              ))}
            </div>
          </fieldset>
        ))}
        <fieldset disabled={busy} className="min-w-0">
          <legend className="text-foreground mb-2 text-sm font-semibold">
            Danh sách cơ sở ({rows.length})
          </legend>
          <div className="border-border overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[960px] text-sm">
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
                        {key === 'time' ? (
                          <TimeCell
                            value={row.time}
                            row={index + 1}
                            onChange={(time) =>
                              setRows((current) =>
                                current.map((item, position) =>
                                  position === index ? { ...item, time } : item,
                                ),
                              )
                            }
                          />
                        ) : (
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
                        )}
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
        <label className="mr-auto flex h-10 items-center gap-2 text-sm">
          <input
            type="checkbox"
            className={choiceClass}
            checked={red}
            disabled={busy}
            onChange={(event) => setRed(event.currentTarget.checked)}
          />
          Tô đỏ phần được điền
        </label>
        {error && (
          <p role="alert" className="text-destructive text-sm">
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

function TimeCell({
  value,
  row,
  onChange,
}: {
  value: string;
  row: number;
  onChange: (value: string) => void;
}) {
  const { date, time } = parseRowTime(value);
  return (
    <div className="grid w-[290px] grid-cols-[160px_1fr] gap-1">
      <input
        type="date"
        value={date}
        aria-label={`Ngày kiểm tra dòng ${row}`}
        onChange={(event) => onChange(formatRowTime(event.target.value, time))}
        className={inputClass()}
      />
      <input
        type="time"
        value={time}
        disabled={!date}
        aria-label={`Giờ kiểm tra dòng ${row}`}
        onChange={(event) => onChange(formatRowTime(date, event.target.value))}
        className={`${inputClass()} min-w-0`}
      />
    </div>
  );
}
