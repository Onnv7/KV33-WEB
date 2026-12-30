import assert from 'node:assert/strict';
import test from 'node:test';

import { FIELD_KEYS, computeDefaults, resolveValues } from './defaults.ts';

const row = (name, day, ward, streetName = null) => ({
  inspectionDay: day,
  facility: { name, ward, streetName },
});
const me = { name: 'Nguyễn Văn A' };
const today = new Date('2026-12-30T18:00:00Z');

test('computes dates, ward, month and officer', () => {
  const { values } = computeDefaults(
    [
      row('B', '2027-01-05', 'Dĩ An'),
      row('A', '2026-12-31', 'Đông Hòa'),
      row('C', '2027-01-07', 'Dĩ An'),
    ],
    me,
    today,
    {},
  );
  assert.equal(values.phuong, 'Dĩ An');
  assert.equal(values.thang_kiem_tra, '12/2026');
  assert.equal(values.so_co_so, '3');
  assert.equal(values.can_bo_lap, 'Nguyễn Văn A');
  assert.equal(values.ngay_ky, '31');
  assert.equal(values.thang_ky, '12');
  assert.equal(values.nam_ky, '2026');
  assert.equal(values.ngay_thong_bao, '31/12/2026');
  assert.deepEqual(Object.keys(values).sort(), [...FIELD_KEYS].sort());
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

test('keeps remembered values but recomputes the rest', () => {
  const { values } = computeDefaults(
    [row('A', '2027-01-05', 'Dĩ An')],
    me,
    today,
    { so_van_ban: '12', truong_doan: 'Trần B', ngay_ky: '01', phuong: 'Cũ' },
  );
  assert.equal(values.so_van_ban, '12');
  assert.equal(values.so_thong_bao, '12');
  assert.equal(values.truong_doan, 'Trần B');
  assert.equal(values.ngay_ky, '31');
  assert.equal(values.phuong, 'Dĩ An');
  assert.equal(
    computeDefaults([], me, today, { so_van_ban: '12', so_thong_bao: '9' })
      .values.so_thong_bao,
    '9',
  );
});

test('builds sorted table rows', () => {
  const { rows } = computeDefaults(
    [
      row('Zeta', null, null),
      row('Bình', '2027-01-05', 'Dĩ An', '12 Lê Lợi'),
      row('An', '2027-01-05', 'Dĩ An', ''),
      row('Cường', '2027-01-02', null, '3 Trần Phú'),
    ],
    me,
    today,
    {},
  );
  assert.deepEqual(rows, [
    { name: 'Cường', address: '3 Trần Phú', time: '02/01/2027', note: '' },
    { name: 'An', address: 'Dĩ An', time: '05/01/2027', note: '' },
    { name: 'Bình', address: '12 Lê Lợi, Dĩ An', time: '05/01/2027', note: '' },
    { name: 'Zeta', address: '', time: '', note: '' },
  ]);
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
