import type {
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
  'can_bo_lap',
  'ngay_ky',
  'thang_ky',
  'nam_ky',
  'ngay_thong_bao',
  'phuong',
];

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

function toTableRow({
  facility,
  inspectionDay,
}: RegistrationSchedule): RegistrationRow {
  const day = inspectionDay ? splitDay(inspectionDay) : null;
  return {
    name: facility.name,
    address: [facility.streetName, facility.ward]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join(', '),
    time: day ? `${day.day}/${day.month}/${day.year}` : '',
    note: '',
  };
}

export function resolveValues<T extends Partial<RegistrationValues>>(
  values: T,
): T {
  return { ...values, so_thong_bao: values.so_thong_bao || values.so_van_ban };
}

export function computeDefaults(
  schedules: RegistrationSchedule[],
  me: { name: string },
  today: Date,
  remembered: Record<string, string>,
): { values: RegistrationValues; rows: RegistrationRow[] } {
  const sorted = [...schedules].sort(byDayThenName);
  const earliest = sorted[0]?.inspectionDay;
  const inspectionMonth = earliest ? splitDay(earliest) : null;
  const signed = vietnamDate(today);
  const values = Object.fromEntries(
    FIELD_KEYS.map((key) => [
      key,
      NOT_REMEMBERED.includes(key) ? '' : (remembered[key] ?? ''),
    ]),
  ) as RegistrationValues;

  return {
    values: resolveValues({
      ...values,
      thang_kiem_tra: inspectionMonth
        ? `${inspectionMonth.month}/${inspectionMonth.year}`
        : '',
      so_co_so: String(sorted.length),
      can_bo_lap: me.name,
      phuong: mostFrequentWard(sorted),
      ngay_ky: signed.day,
      thang_ky: signed.month,
      nam_ky: signed.year,
      ngay_thong_bao: `${signed.day}/${signed.month}/${signed.year}`,
    }),
    rows: sorted.map(toTableRow),
  };
}
