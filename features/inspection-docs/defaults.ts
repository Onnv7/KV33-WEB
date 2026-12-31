import type {
  RegistrationOfficer,
  RegistrationRow,
  RegistrationSchedule,
  RegistrationValues,
} from './types';

export const FIELD_KEYS = [
  'thang_kiem_tra',
  'so_thong_bao',
  'ngay_thong_bao',
  'so_co_so',
  'can_bo_lap',
  'nguoi_ky',
  'so_van_ban',
  'ngay_ky',
  'thang_ky',
  'nam_ky',
  'so_ke_hoach',
  'ngay_ke_hoach',
  'nam_ke_hoach_ap_dung',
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
  'so_van_ban',
  'so_thong_bao',
  'ngay_ky',
  'thang_ky',
  'nam_ky',
  'ngay_thong_bao',
  'phuong',
];

const TIME_SLOTS = ['08h00', '10h00', '13h30', '15h30'];

const SAMPLE_VALUES: Partial<Record<FieldKey, string>> = {
  so_ke_hoach: '4650',
  ngay_ke_hoach: '11 tháng 12 năm 2026',
  so_to_trinh: '239',
  ngay_to_trinh: '14 tháng 12 năm 2026',
  truong_doan: 'Trung tá Nguyễn Văn C',
  truong_doan_chuc_vu:
    'Phó Đội trưởng Đội Chữa cháy và cứu nạn, cứu hộ Khu vực 33',
  pho_truong_doan_chuc_vu:
    'Cán bộ Tổ Tuyên truyền, hướng dẫn, kiểm tra an toàn về PCCC và CNCH - Đội Chữa cháy và cứu nạn, cứu hộ Khu vực 33',
  thanh_vien: 'Trung úy Nguyễn Văn D',
  thanh_vien_chuc_vu:
    'Cán bộ Tổ Chữa cháy và cứu nạn, cứu hộ Đội Chữa cháy và cứu nạn, cứu hộ Khu vực 33',
  nguoi_ky: 'Thượng tá Nguyễn Văn A',
  pho_truong_phong_nhan: 'Nguyễn Văn A',
  so_ban: '32',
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

function mostFrequentWard(schedules: RegistrationSchedule[]) {
  const counts = new Map<string, number>();
  for (const { facility } of schedules) {
    const ward = wardName(facility.ward);
    if (ward) counts.set(ward, (counts.get(ward) ?? 0) + 1);
  }
  let best = '';
  for (const [ward, count] of counts)
    if (count > (counts.get(best) ?? 0)) best = ward;
  return best;
}

function byDayThenName(a: RegistrationSchedule, b: RegistrationSchedule) {
  const dayA = a.inspectionDay ?? '9999';
  const dayB = b.inspectionDay ?? '9999';
  if (dayA !== dayB) return dayA < dayB ? -1 : 1;
  return a.facility.name.localeCompare(b.facility.name, 'vi');
}

function toTableRows(schedules: RegistrationSchedule[]): RegistrationRow[] {
  const perDay = new Map<string, number>();
  return schedules.map(({ facility, inspectionDay }) => {
    const date = inspectionDay?.slice(0, 10);
    let time = '';
    if (date) {
      const position = perDay.get(date) ?? 0;
      perDay.set(date, position + 1);
      const { day, month, year } = splitDay(date);
      const slot = TIME_SLOTS[Math.min(position, TIME_SLOTS.length - 1)];
      time = `${slot} - ${day}/${month}/${year}`;
    }
    const ward = wardName(facility.ward);
    return {
      name: facility.name,
      address: [ward && `phường ${ward}`, 'thành phố Hồ Chí Minh']
        .filter(Boolean)
        .join(', '),
      time,
      note: '',
    };
  });
}

export function resolveValues<T extends Partial<RegistrationValues>>(
  values: T,
): T {
  return { ...values, so_thong_bao: values.so_thong_bao || values.so_van_ban };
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
      phuong: mostFrequentWard(sorted),
      nam_ky: signed.year,
      nam_ke_hoach_ap_dung:
        values.nam_ke_hoach_ap_dung || (inspectionMonth?.year ?? ''),
      pho_truong_doan: values.pho_truong_doan || officerLabel,
      can_bo_lap: values.can_bo_lap || officerLabel,
      can_bo_lien_he: values.can_bo_lien_he || officerLabel,
      sdt_lien_he: values.sdt_lien_he || (officer.phone ?? ''),
      nguoi_soan: values.nguoi_soan || officer.givenName,
    },
    rows: toTableRows(sorted),
  };
}
