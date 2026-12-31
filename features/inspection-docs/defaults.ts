import type {
  RegistrationOfficer,
  RegistrationRow,
  RegistrationSchedule,
  RegistrationValues,
} from './types';

export const FIELD_KEYS = [
  'thang_kiem_tra',
  'so_co_so',
  'can_bo_lap',
  'nguoi_ky',
  'nam_ky',
  'ke_hoach',
  'so_to_trinh',
  'ngay_to_trinh',
  'phuong',
  'truong_doan',
  'truong_doan_chuc_vu',
  'pho_truong_doan',
  'pho_truong_doan_chuc_vu',
  'thanh_vien',
  'thanh_vien_chuc_vu',
  'pho_truong_phong_nhan',
  'nguoi_soan',
  'so_ban',
  'can_bo_lien_he',
  'sdt_lien_he',
] as const;

export type FieldKey = (typeof FIELD_KEYS)[number];

const NOT_REMEMBERED: readonly FieldKey[] = [
  'thang_kiem_tra',
  'so_co_so',
  'so_ban',
  'nam_ky',
  'phuong',
];

const SAMPLE_VALUES: Partial<Record<FieldKey, string>> = {
  ke_hoach:
    'Căn cứ Kế hoạch số 4650/KH-PC07 ngày 11 tháng 12 năm 2026 của Phòng Cảnh sát PCCC và CNCH về Kiểm tra về PCCC đối với cơ sở, phương tiện giao thông thuộc diện quản lý về PCCC của cơ quan Công an trên địa bàn Thành phố Hồ Chí Minh năm 2027;',
  so_to_trinh: '239',
  ngay_to_trinh: '14 tháng 12 năm 2026',
  truong_doan: 'Trung tá Phạm Duy Tùng',
  truong_doan_chuc_vu:
    'Phó Đội trưởng Đội Chữa cháy và cứu nạn, cứu hộ Khu vực 33',
  pho_truong_doan_chuc_vu:
    'Cán bộ Tổ Tuyên truyền, hướng dẫn, kiểm tra an toàn về PCCC và CNCH - Đội Chữa cháy và cứu nạn, cứu hộ Khu vực 33',
  thanh_vien: 'Trung úy Nguyễn Văn D',
  thanh_vien_chuc_vu:
    'Cán bộ Tổ Chữa cháy và cứu nạn, cứu hộ Đội Chữa cháy và cứu nạn, cứu hộ Khu vực 33',
  nguoi_ky: 'Thượng tá Trần Xuân Phương',
  pho_truong_phong_nhan: 'Lê Tấn Châu',
};

function vietnamDate(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return { day: get('day'), month: get('month'), year: get('year') };
}

function splitDay(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-');
  return { day, month, year };
}

function wardName(ward: string | null | undefined) {
  return (ward ?? '').trim().replace(/^phường\s+/i, '');
}

function wardList(schedules: RegistrationSchedule[]) {
  const counts = new Map<string, number>();
  for (const { facility } of schedules) {
    const ward = wardName(facility.ward);
    if (ward) counts.set(ward, (counts.get(ward) ?? 0) + 1);
  }
  const wards = [...counts.keys()].sort(
    (a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0),
  );
  return wards.length > 1
    ? `${wards.slice(0, -1).join(', ')} và ${wards.at(-1)}`
    : (wards[0] ?? '');
}

function byDayThenName(a: RegistrationSchedule, b: RegistrationSchedule) {
  const dayA = a.inspectionDay ?? '9999';
  const dayB = b.inspectionDay ?? '9999';
  if (dayA !== dayB) return dayA < dayB ? -1 : 1;
  return a.facility.name.localeCompare(b.facility.name, 'vi');
}

export function formatLongDate(date: string) {
  if (!date) return '';
  const { day, month, year } = splitDay(date);
  return `${Number(day)} tháng ${Number(month)} năm ${year}`;
}

export function parseLongDate(text: string) {
  const match = /^(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})$/i.exec(
    text.trim(),
  );
  if (!match) return '';
  const [, day, month, year] = match;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

export function formatRowTime(date: string, time: string) {
  if (!date) return '';
  const { day, month, year } = splitDay(date);
  const dayText = `${day}/${month}/${year}`;
  if (!time) return dayText;
  const [hour, minute] = time.split(':');
  return `${hour}h${minute} - ${dayText}`;
}

export function parseRowTime(text: string) {
  const match =
    /^(?:(\d{1,2})h(\d{2})\s*-\s*)?(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(
      text.trim(),
    );
  if (!match) return { date: '', time: '' };
  const [, hour, minute, day, month, year] = match;
  const pad = (value: string) => value.padStart(2, '0');
  return {
    date: `${year}-${pad(month)}-${pad(day)}`,
    time: hour ? `${pad(hour)}:${minute}` : '',
  };
}

function toTableRows(schedules: RegistrationSchedule[]): RegistrationRow[] {
  return schedules.map(({ facility, inspectionDay }) => {
    const ward = wardName(facility.ward);
    return {
      name: facility.name,
      address: [ward && `phường ${ward}`, 'thành phố Hồ Chí Minh']
        .filter(Boolean)
        .join(', '),
      time: formatRowTime(inspectionDay?.slice(0, 10) ?? '', ''),
      note: '',
    };
  });
}

export function computeDefaults(
  schedules: RegistrationSchedule[],
  officer: RegistrationOfficer,
  today: Date,
  remembered: Record<string, string>,
): { values: RegistrationValues; rows: RegistrationRow[] } {
  const sorted = [...schedules].sort(byDayThenName);
  const earliest = sorted[0]?.inspectionDay;
  const inspectionMonth = earliest ? splitDay(earliest) : null;
  const signed = vietnamDate(today);
  const officerLabel = [officer.rank, officer.name].filter(Boolean).join(' ');
  const values = Object.fromEntries(
    FIELD_KEYS.map((key) => [
      key,
      NOT_REMEMBERED.includes(key)
        ? ''
        : remembered[key] || (SAMPLE_VALUES[key] ?? ''),
    ]),
  ) as RegistrationValues;

  return {
    values: {
      ...values,
      thang_kiem_tra: inspectionMonth
        ? `${inspectionMonth.month}/${inspectionMonth.year}`
        : '',
      so_co_so: String(sorted.length),
      so_ban: String(sorted.length),
      phuong: wardList(sorted),
      nam_ky: signed.year,
      pho_truong_doan: values.pho_truong_doan || officerLabel,
      can_bo_lap: values.can_bo_lap || officerLabel,
      can_bo_lien_he: values.can_bo_lien_he || officerLabel,
      sdt_lien_he: values.sdt_lien_he || (officer.phone ?? ''),
      nguoi_soan: values.nguoi_soan || officer.givenName,
    },
    rows: toTableRows(sorted),
  };
}
