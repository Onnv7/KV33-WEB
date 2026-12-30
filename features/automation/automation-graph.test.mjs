import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addChain,
  cardTypes,
  deleteChain,
  dropIntoChain,
  expectedClock,
  formatWeekdays,
  isCycle,
  moveOutOfChain,
  renameChain,
  toEdges,
  toFlowNode,
  validateDraft,
} from './automation-graph.ts';

const fixed = (time, weekdays = [0, 1, 2, 3, 4, 5, 6]) => ({
  mode: 'fixed',
  time,
  weekdays,
});
const after = (parentId, delayMinutes = 0) => ({
  mode: 'after',
  parentId,
  delayMinutes,
});
const chain = {
  id: 'chain',
  name: 'Evening',
  x: 0,
  y: 0,
  width: 640,
  height: 240,
  collapsed: false,
};
const base = cardTypes.map((type) => ({
  id: type,
  type,
  chainId: null,
  enabled: true,
  runOnFailure: false,
  timing: fixed('17:00'),
  config:
    type === 'zalo_word_link' ? { roles: [], accountIds: ['account'] } : {},
  x: 0,
  y: 0,
}));
const [figures, open, lock, word, zalo] = base;
const inChain = (card, timing = card.timing) => ({
  ...card,
  chainId: chain.id,
  timing,
});
const draft = (cards = base) => ({ chains: [chain], cards });

test('grouped nodes use parent-relative positions and are hidden when collapsed', () => {
  const root = inChain(word);
  const child = inChain(zalo, after(word.id, 5));
  const node = toFlowNode(child, { ...chain, collapsed: true });
  assert.equal(node.parentId, chain.id);
  assert.equal(node.extent, 'parent');
  assert.equal(node.hidden, true);
  assert.deepEqual(node.position, { x: child.x, y: child.y });
  assert.deepEqual(
    toEdges([root, child]).map(({ source, target }) => [source, target]),
    [[root.id, child.id]],
  );
});

test('moving a middle card out rewires its direct children and rounds its expected time', () => {
  const initial = draft([
    figures,
    open,
    inChain(lock),
    inChain(word, after(lock.id, 2)),
    inChain(zalo, after(word.id, 5)),
  ]);
  const result = moveOutOfChain(initial, word.id, {
    daily_word: '2026-12-30T10:05:31.000Z',
  });
  assert.equal(result.cards[3].chainId, null);
  assert.deepEqual(result.cards[3].timing, fixed('17:06'));
  assert.deepEqual(result.cards[4].timing, after(lock.id, 5));
  assert.deepEqual(validateDraft(result), {});
});

test('moving the root out promotes its first child and redirects other branches', () => {
  const schedule = fixed('18:00', [1, 4]);
  const initial = draft([
    figures,
    open,
    inChain(lock, schedule),
    inChain(word, after(lock.id, 2)),
    inChain(zalo, after(lock.id, 5)),
  ]);
  const result = moveOutOfChain(initial, lock.id, {});
  assert.deepEqual(result.cards[2].timing, fixed('07:00'));
  assert.deepEqual(result.cards[3].timing, schedule);
  assert.deepEqual(result.cards[4].timing, after(word.id, 5));
  assert.deepEqual(validateDraft(result), {});
});

test('deleting a chain keeps all cards and makes its schedules standalone and valid', () => {
  const initial = draft([
    figures,
    open,
    lock,
    inChain(word),
    inChain(zalo, after(word.id)),
  ]);
  const result = deleteChain(initial, chain.id, { daily_word: '18:00' });
  assert.deepEqual(result.chains, []);
  assert.deepEqual(result.cards.slice(0, 3), [figures, open, lock]);
  assert.deepEqual(
    result.cards.slice(3).map((item) => [item.chainId, item.timing]),
    [
      [null, fixed('18:00')],
      [null, fixed('07:00')],
    ],
  );
  assert.deepEqual(validateDraft(result), {});
});

test('dropping the first card keeps its schedule and subsequent drops use the longest branch', () => {
  const started = dropIntoChain(draft(), lock.id, chain.id);
  assert.deepEqual(started.cards[2].timing, lock.timing);
  const branched = {
    ...started,
    cards: [
      inChain(figures, after(lock.id)),
      inChain(open, after(figures.id)),
      started.cards[2],
      inChain(word, after(lock.id)),
      zalo,
    ],
  };
  const joined = dropIntoChain(branched, zalo.id, chain.id);
  assert.equal(joined.cards[4].chainId, chain.id);
  assert.deepEqual(joined.cards[4].timing, after(open.id));
  assert.deepEqual(validateDraft(joined), {});
  assert.equal(dropIntoChain(joined, zalo.id, chain.id), joined);
  assert.equal(dropIntoChain(joined, zalo.id, 'missing'), joined);
});

test('new chains have unique names and the default size', () => {
  const first = addChain(draft());
  const second = addChain(
    renameChain(first, first.chains[1].id, '  CHUỖI MỚI 1  '),
  );
  assert.equal(first.chains[1].name, 'Chuỗi mới 1');
  assert.equal(second.chains[1].name, 'CHUỖI MỚI 1');
  assert.equal(second.chains[2].name, 'Chuỗi mới 2');
  assert.deepEqual(
    [second.chains[2].width, second.chains[2].height],
    [640, 240],
  );
  assert.deepEqual(validateDraft(second), {});
  const duplicate = renameChain(second, second.chains[2].id, ' chuỗi mới 1 ');
  assert.match(validateDraft(duplicate)[second.chains[2].id], /trùng/);
});

test('validation rejects cycles, cross-chain links and multiple fixed cards', () => {
  const cyclic = [
    figures,
    inChain(open, after(lock.id)),
    inChain(lock, after(open.id)),
    word,
    zalo,
  ];
  const errors = validateDraft(draft(cyclic));
  assert.match(errors[open.id], /vòng/);
  assert.match(errors[lock.id], /vòng/);
  assert.match(errors[chain.id], /đúng một/);
  assert.equal(
    isCycle([inChain(open), inChain(lock, after(open.id))], lock.id, open.id),
    true,
  );
  assert.equal(
    isCycle([inChain(open), inChain(lock)], open.id, lock.id),
    false,
  );
  assert.match(
    validateDraft(
      draft([figures, open, inChain(lock, after(open.id)), word, zalo]),
    )[lock.id],
    /cùng chuỗi/,
  );
  assert.match(
    validateDraft(draft([figures, open, lock, inChain(word), inChain(zalo)]))[
      chain.id
    ],
    /đúng một/,
  );
});

test('validation requires five cards, standalone fixed timing and valid recipients', () => {
  assert.match(validateDraft(draft([open])).report_lock, /Khóa báo cáo/);
  assert.deepEqual(validateDraft(draft()), {});
  assert.match(
    validateDraft(draft([...base.slice(0, 4), { ...zalo, config: {} }]))[
      zalo.id
    ],
    /người nhận/,
  );
  assert.match(validateDraft(draft(), new Set())[zalo.id], /liên kết/);
  assert.match(
    validateDraft(
      draft([figures, open, lock, { ...word, timing: after(open.id) }, zalo]),
    )[word.id],
    /chạy riêng/,
  );
  assert.match(
    validateDraft(
      draft([
        figures,
        open,
        lock,
        { ...word, timing: fixed('07:00', []) },
        zalo,
      ]),
    )[word.id],
    /thứ/,
  );
  assert.match(
    validateDraft(
      draft([
        figures,
        open,
        lock,
        inChain(word),
        inChain(zalo, after(word.id, 721)),
      ]),
    )[zalo.id],
    /720/,
  );
});

test('weekdays and expected times are readable', () => {
  assert.equal(formatWeekdays([0, 1, 2, 3, 4, 5, 6]), 'Hằng ngày');
  assert.equal(formatWeekdays([1, 2, 3, 4, 5, 6]), 'T2–T7');
  assert.equal(formatWeekdays([0, 1, 3]), 'T2, T4, CN');
  assert.equal(expectedClock('2026-12-30T10:05:00.000Z'), '17:05');
  assert.equal(expectedClock('17:05'), '17:05');
});
