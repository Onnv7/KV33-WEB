import assert from 'node:assert/strict';
import test from 'node:test';

import {
  FIELD_KEYS,
  computeDefaults,
  formatLongDate,
  formatRowTime,
  parseLongDate,
  parseRowTime,
} from './defaults.ts';

const row = (name, day, ward, streetName = null) => ({
  inspectionDay: day,
  facility: { name, ward, streetName },
});
const me = {
  rank: 'Đại úy',
  name: 'Nguyễn Văn A',
  givenName: 'A',
  phone: '0900000000',
};
const today = new Date('2026-12-30T18:00:00Z');

test('computes month, year, ward and officer fields and leaves blanks', () => {
  const { values } = computeDefaults(
    [
      row('B', '2027-01-05', 'Dĩ An'),
      row('A', '2027-01-04', 'Đông Hòa'),
      row('C', '2027-02-07', 'Dĩ An'),
    ],
    me,
    today,
    {},
  );
  assert.equal(values.phuong, 'Dĩ An và Đông Hòa');
  assert.equal(values.thang_kiem_tra, '01/2027');
  assert.equal(values.so_co_so, '3');
  assert.equal(values.nam_ky, '2026');
  assert.equal(values.so_ban, '3');
  assert.match(
    values.ke_hoach,
    /^Căn cứ Kế hoạch số 4650\/KH-PC07 .* năm 2027;$/,
  );
  for (const key of ['pho_truong_doan', 'can_bo_lap', 'can_bo_lien_he'])
    assert.equal(values[key], 'Đại úy Nguyễn Văn A');
  assert.equal(values.sdt_lien_he, '0900000000');
  assert.equal(values.nguoi_soan, 'A');
  assert.equal(values.nguoi_ky, 'Thượng tá Trần Xuân Phương');
  assert.equal(values.truong_doan, 'Trung tá Phạm Duy Tùng');
  assert.equal(values.thanh_vien, 'Trung úy Nguyễn Văn D');
  assert.equal(values.so_to_trinh, '239');
  assert.match(values.pho_truong_doan_chuc_vu, /^Cán bộ Tổ Tuyên truyền/);
  assert.deepEqual(Object.keys(values).sort(), [...FIELD_KEYS].sort());
});

test('uses the bare name and empty phone when rank and phone are missing', () => {
  const { values } = computeDefaults(
    [],
    { ...me, rank: null, phone: null },
    today,
    {},
  );
  assert.equal(values.can_bo_lap, 'Nguyễn Văn A');
  assert.equal(values.sdt_lien_he, '');
});

test('lists every ward, most facilities first, without the ward prefix', () => {
  const { values } = computeDefaults(
    [
      row('B', '2027-01-06', 'Dĩ An'),
      row('A', '2027-01-05', 'Phường Đông Hòa'),
      row('C', '2027-01-07', 'Đông Hòa'),
      row('D', '2027-01-08', 'An Bình'),
    ],
    me,
    today,
    {},
  );
  assert.equal(values.phuong, 'Đông Hòa, Dĩ An và An Bình');
});

test('keeps remembered values but never the document numbers and dates', () => {
  const remembered = {
    nam_ky: '2000',
    phuong: 'Cũ',
    so_to_trinh: '239',
    ngay_to_trinh: '14 tháng 12 năm 2026',
    ke_hoach: 'Kế hoạch số 1/KH-PC07',
    so_ban: '99',
    truong_doan: 'Trần B',
    pho_truong_doan: 'Lê C',
    can_bo_lap: 'Lê D',
    can_bo_lien_he: 'Lê E',
    sdt_lien_he: '0911111111',
    nguoi_soan: 'Nam',
  };
  const { values } = computeDefaults(
    [row('A', '2027-01-05', 'Dĩ An')],
    me,
    today,
    remembered,
  );
  assert.equal(values.nam_ky, '2026');
  assert.equal(values.phuong, 'Dĩ An');
  assert.equal(values.so_ban, '1');
  for (const key of [
    'so_to_trinh',
    'ngay_to_trinh',
    'ke_hoach',
    'truong_doan',
    'pho_truong_doan',
    'can_bo_lap',
    'can_bo_lien_he',
    'sdt_lien_he',
    'nguoi_soan',
  ])
    assert.equal(values[key], remembered[key]);
});

test('builds sorted table rows with the inspection day only', () => {
  const { rows } = computeDefaults(
    [
      row('Zeta', null, null),
      row('Bình', '2027-01-05', 'Phường Dĩ An', '12 Lê Lợi'),
      row('An', '2027-01-05', 'Dĩ An'),
      row('Cường', '2027-01-02', null),
    ],
    me,
    today,
    {},
  );
  const address = 'phường Dĩ An, thành phố Hồ Chí Minh';
  assert.deepEqual(rows, [
    {
      name: 'Cường',
      address: 'thành phố Hồ Chí Minh',
      time: '02/01/2027',
      note: '',
    },
    { name: 'An', address, time: '05/01/2027', note: '' },
    { name: 'Bình', address, time: '05/01/2027', note: '' },
    { name: 'Zeta', address: 'thành phố Hồ Chí Minh', time: '', note: '' },
  ]);
});

test('formats a picked day with or without a time like the sample', () => {
  assert.equal(formatRowTime('2027-01-04', '08:00'), '08h00 - 04/01/2027');
  assert.equal(formatRowTime('2027-01-04', ''), '04/01/2027');
  assert.equal(formatRowTime('', '08:00'), '');
  assert.deepEqual(parseRowTime('13h30 - 4/1/2027'), {
    date: '2027-01-04',
    time: '13:30',
  });
  assert.deepEqual(parseRowTime('04/01/2027'), {
    date: '2027-01-04',
    time: '',
  });
  assert.deepEqual(parseRowTime('sáng thứ hai'), { date: '', time: '' });
});

test('turns a picked day into the long Vietnamese date and back', () => {
  assert.equal(formatLongDate('2026-12-04'), '4 tháng 12 năm 2026');
  assert.equal(formatLongDate(''), '');
  assert.equal(parseLongDate('14 tháng 12 năm 2026'), '2026-12-14');
  assert.equal(parseLongDate('4 tháng 1 năm 2027'), '2027-01-04');
  assert.equal(parseLongDate('hôm qua'), '');
});
