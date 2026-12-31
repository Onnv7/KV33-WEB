import assert from 'node:assert/strict';
import test from 'node:test';

import { FIELD_KEYS, computeDefaults, resolveValues } from './defaults.ts';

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
  assert.equal(values.phuong, 'Dĩ An');
  assert.equal(values.thang_kiem_tra, '01/2027');
  assert.equal(values.so_co_so, '3');
  assert.equal(values.nam_ky, '2026');
  assert.equal(values.nam_ke_hoach_ap_dung, '2027');
  for (const key of ['pho_truong_doan', 'can_bo_lap', 'can_bo_lien_he'])
    assert.equal(values[key], 'Đại úy Nguyễn Văn A');
  assert.equal(values.sdt_lien_he, '0900000000');
  assert.equal(values.nguoi_soan, 'A');
  for (const key of [
    'so_van_ban',
    'so_thong_bao',
    'ngay_thong_bao',
    'ngay_ky',
    'thang_ky',
  ])
    assert.equal(values[key], '');
  assert.equal(values.nguoi_ky, 'Thượng tá Nguyễn Văn A');
  assert.equal(values.truong_doan, 'Trung tá Nguyễn Văn C');
  assert.equal(values.thanh_vien, 'Trung úy Nguyễn Văn D');
  assert.equal(values.so_to_trinh, '239');
  assert.equal(values.so_ban, '32');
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

test('breaks ward ties by first row in order and drops the ward prefix', () => {
  const { values } = computeDefaults(
    [
      row('B', '2027-01-06', 'Dĩ An'),
      row('A', '2027-01-05', 'Phường Đông Hòa'),
    ],
    me,
    today,
    {},
  );
  assert.equal(values.phuong, 'Đông Hòa');
});

test('keeps remembered values but never the document numbers and dates', () => {
  const remembered = {
    so_van_ban: '12',
    so_thong_bao: '9',
    ngay_thong_bao: '01/01/2026',
    ngay_ky: '01',
    thang_ky: '01',
    nam_ky: '2000',
    phuong: 'Cũ',
    so_to_trinh: '239',
    ngay_to_trinh: '14 tháng 12 năm 2026',
    nam_ke_hoach_ap_dung: '2030',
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
  for (const key of [
    'so_van_ban',
    'so_thong_bao',
    'ngay_thong_bao',
    'ngay_ky',
    'thang_ky',
  ])
    assert.equal(values[key], '');
  assert.equal(values.nam_ky, '2026');
  assert.equal(values.phuong, 'Dĩ An');
  for (const key of [
    'so_to_trinh',
    'ngay_to_trinh',
    'nam_ke_hoach_ap_dung',
    'truong_doan',
    'pho_truong_doan',
    'can_bo_lap',
    'can_bo_lien_he',
    'sdt_lien_he',
    'nguoi_soan',
  ])
    assert.equal(values[key], remembered[key]);
});

test('builds sorted table rows with daily time slots', () => {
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
      time: '08h00 - 02/01/2027',
      note: '',
    },
    { name: 'An', address, time: '08h00 - 05/01/2027', note: '' },
    { name: 'Bình', address, time: '10h00 - 05/01/2027', note: '' },
    { name: 'Zeta', address: 'thành phố Hồ Chí Minh', time: '', note: '' },
  ]);
});

test('repeats the last slot after the fourth facility of a day', () => {
  const { rows } = computeDefaults(
    ['A', 'B', 'C', 'D', 'E', 'F'].map((name) =>
      row(name, '2027-01-05', 'Dĩ An'),
    ),
    me,
    today,
    {},
  );
  assert.deepEqual(
    rows.map(({ time }) => time.split(' - ')[0]),
    ['08h00', '10h00', '13h30', '15h30', '15h30', '15h30'],
  );
});

test('falls back to the document number on submit', () => {
  assert.equal(
    resolveValues({ so_van_ban: '7', so_thong_bao: '' }).so_thong_bao,
    '7',
  );
  assert.equal(
    resolveValues({ so_van_ban: '7', so_thong_bao: '8' }).so_thong_bao,
    '8',
  );
});
