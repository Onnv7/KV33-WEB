import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createCard,
  expectedClock,
  formatWeekdays,
  fromFlow,
  isCycle,
  toFlow,
  validateDraft,
} from './automation-graph.ts';

const fixed = (time) => ({
  mode: 'fixed',
  time,
  weekdays: [0, 1, 2, 3, 4, 5, 6],
});
const card = (id, type, timing = fixed('17:00')) => ({
  ...createCard(type, id, { x: 0, y: 0 }),
  timing,
});
const after = (parentId, delayMinutes = 0) => ({
  mode: 'after',
  parentId,
  delayMinutes,
});
const byId = (cards) =>
  Object.fromEntries(cards.map((item) => [item.id, item]));
const base = [card('open', 'report_open'), card('lock', 'report_lock')];

test('connecting an edge turns the target into after with delay 0', () => {
  const { nodes } = toFlow({ nodes: base });
  const next = fromFlow(
    nodes,
    [{ source: 'open', target: 'lock' }],
    byId(base),
  );
  assert.deepEqual(next[1].timing, after('open', 0));
});

test('removing the edge turns the target back to fixed 07:00 every day', () => {
  const cards = [base[0], card('lock', 'report_lock', after('open', 5))];
  const { nodes, edges } = toFlow({ nodes: cards });
  assert.equal(edges.length, 1);
  assert.deepEqual(
    fromFlow(nodes, edges, byId(cards))[1].timing,
    after('open', 5),
  );
  assert.deepEqual(fromFlow(nodes, [], byId(cards))[1].timing, fixed('07:00'));
});

test('a cycle is reported on both cards', () => {
  const errors = validateDraft([
    card('open', 'report_open', after('lock')),
    card('lock', 'report_lock', after('open')),
  ]);
  assert.match(errors.open, /vòng/);
  assert.match(errors.lock, /vòng/);
  assert.equal(
    isCycle(
      [base[0], card('lock', 'report_lock', after('open'))],
      'lock',
      'open',
    ),
    true,
  );
  assert.equal(isCycle(base, 'open', 'lock'), false);
});

test('a missing lock card is reported', () => {
  assert.match(validateDraft([base[0]]).report_lock, /Khóa báo cáo/);
  assert.deepEqual(validateDraft(base), {});
});

test('timing, recipient and account rules', () => {
  const zalo = card('zalo', 'zalo_word_link');
  assert.match(validateDraft([...base, zalo]).zalo, /người nhận/);
  const stale = { ...zalo, config: { roles: [], accountIds: ['gone'] } };
  assert.match(validateDraft([...base, stale], new Set()).zalo, /liên kết/);
  const late = card('zalo', 'daily_word', after('open', 721));
  assert.match(validateDraft([...base, late]).zalo, /720/);
  const never = card('word', 'daily_word', { ...fixed('07:00'), weekdays: [] });
  assert.match(validateDraft([...base, never]).word, /thứ/);
});

test('weekdays and expected times are readable', () => {
  assert.equal(formatWeekdays([0, 1, 2, 3, 4, 5, 6]), 'Hằng ngày');
  assert.equal(formatWeekdays([1, 2, 3, 4, 5, 6]), 'T2–T7');
  assert.equal(formatWeekdays([0, 1, 3]), 'T2, T4, CN');
  assert.equal(expectedClock('2026-12-30T10:05:00.000Z'), '17:05');
  assert.equal(expectedClock('17:05'), '17:05');
});
