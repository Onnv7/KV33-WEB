import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addGroup,
  cardTypes,
  expectedClock,
  formatWeekdays,
  isCycle,
  moveInfoToGroup,
  moveToGroup,
  removeGroup,
  renameGroup,
  earlierThanParent,
  earliestClock,
  timingText,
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
  weekdays: [0, 1, 2, 3, 4, 5, 6],
  notBefore: null,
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
const info = {
  key: 'zalo_pending',
  label: 'Nhắc việc',
  kind: 'reminder',
  summary: 'Chưa ai bật',
  chainId: null,
  x: 0,
  y: 0,
};
const draft = (cards = base, infoCards = [info]) => ({
  chains: [chain],
  cards,
  infoCards,
});

test('job nodes are free on the board and edges stay inside a group', () => {
  const root = inChain(word);
  const child = inChain(zalo, after(word.id, 5));
  const node = toFlowNode(child);
  assert.equal(node.parentId, undefined);
  assert.deepEqual(node.position, { x: child.x, y: child.y });
  assert.deepEqual(
    toEdges([root, child]).map(({ source, target }) => [source, target]),
    [[root.id, child.id]],
  );
  assert.deepEqual(toEdges([word, child]), []);
});

test('jobs keep their own fixed time when moved into or out of a group', () => {
  const schedule = fixed('18:00', [1, 4]);
  const cards = [figures, open, lock, { ...word, timing: schedule }, zalo];
  const first = moveToGroup(draft(cards), word.id, chain.id);
  const second = moveToGroup(first, lock.id, chain.id);
  assert.deepEqual(second.cards[3].timing, schedule);
  assert.deepEqual(second.cards[2].timing, lock.timing);
  assert.notDeepEqual(
    [second.cards[2].x, second.cards[2].y],
    [second.cards[3].x, second.cards[3].y],
  );
  assert.deepEqual(validateDraft(second), {});
  const out = moveToGroup(second, word.id, null);
  assert.equal(out.cards[3].chainId, null);
  assert.deepEqual(out.cards[3].timing, schedule);
  assert.equal(moveToGroup(out, word.id, 'missing'), out);
  assert.equal(moveToGroup(out, word.id, null), out);
});

test('moving a parent out fixes the jobs that ran after it at their expected time', () => {
  const initial = draft([
    figures,
    open,
    inChain(lock),
    inChain(word, after(lock.id, 2)),
    inChain(zalo, after(word.id, 5)),
  ]);
  const result = moveToGroup(initial, word.id, null, {
    daily_word: '2026-12-30T10:05:31.000Z',
    zalo_word_link: '2026-12-30T10:11:00.000Z',
  });
  assert.deepEqual(result.cards[3].timing, fixed('17:06'));
  assert.deepEqual(result.cards[4].timing, fixed('17:11'));
  assert.equal(result.cards[4].chainId, chain.id);
  assert.deepEqual(validateDraft(result), {});
  const root = moveToGroup(initial, lock.id, null);
  assert.deepEqual(root.cards[2].timing, lock.timing);
  assert.deepEqual(root.cards[3].timing, fixed('07:00'));
  assert.deepEqual(root.cards[4].timing, after(word.id, 5));
  assert.deepEqual(validateDraft(root), {});
});

test('removing a group keeps its jobs and ungroups its info cards', () => {
  const initial = draft(
    [figures, open, lock, inChain(word), inChain(zalo, after(word.id))],
    [{ ...info, chainId: chain.id }],
  );
  const result = removeGroup(initial, chain.id, { zalo_word_link: '18:00' });
  assert.deepEqual(result.chains, []);
  assert.deepEqual(result.cards.slice(0, 3), [figures, open, lock]);
  assert.deepEqual(
    result.cards.slice(3).map((item) => [item.chainId, item.timing]),
    [
      [null, word.timing],
      [null, fixed('18:00')],
    ],
  );
  assert.equal(result.infoCards[0].chainId, null);
  assert.deepEqual(validateDraft(result), {});
});

test('info cards move between groups without blocking validation', () => {
  const moved = moveInfoToGroup(draft(), info.key, chain.id);
  assert.equal(moved.infoCards[0].chainId, chain.id);
  assert.deepEqual(validateDraft(moved), {});
  assert.equal(moveInfoToGroup(moved, info.key, 'missing'), moved);
  assert.equal(
    moveInfoToGroup(moved, info.key, null).infoCards[0].chainId,
    null,
  );
});

test('empty groups are valid and get unique names', () => {
  const first = addGroup(draft());
  const second = addGroup(
    renameGroup(first, first.chains[1].id, '  NHÓM MỚI 1  '),
  );
  assert.equal(first.chains[1].name, 'Nhóm mới 1');
  assert.equal(second.chains[1].name, 'NHÓM MỚI 1');
  assert.equal(second.chains[2].name, 'Nhóm mới 2');
  assert.deepEqual(validateDraft(second), {});
  const duplicate = renameGroup(second, second.chains[2].id, ' nhóm mới 1 ');
  assert.match(validateDraft(duplicate)[second.chains[2].id], /trùng/);
});

test('a group may hold several jobs with their own times', () => {
  assert.deepEqual(
    validateDraft(draft([figures, open, lock, inChain(word), inChain(zalo)])),
    {},
  );
});

test('validation rejects cycles, cross-group links', () => {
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
    /cùng nhóm/,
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
    /chưa thuộc nhóm/,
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

test('a chained card keeps its own weekdays', () => {
  const card = {
    id: 'c',
    type: 'figures_random',
    enabled: true,
    runOnFailure: false,
    timing: { ...after('p'), weekdays: [1, 2, 3, 4, 5, 6] },
    config: {},
    x: 0,
    y: 0,
    chainId: 'g',
  };
  const parent = {
    ...card,
    id: 'p',
    type: 'report_lock',
    timing: { mode: 'fixed', time: '17:00', weekdays: [0, 1, 2, 3, 4, 5, 6] },
  };
  assert.equal(
    timingText(card, { p: parent, c: card }),
    'Ngay sau Khóa báo cáo · T2–T7',
  );
  assert.equal(
    timingText({ ...card, timing: after('p') }, { p: parent }),
    'Ngay sau Khóa báo cáo',
  );
  assert.equal(
    timingText(
      { ...card, timing: { ...after('p'), notBefore: '17:30' } },
      { p: parent },
    ),
    'Lúc 17:30, sau Khóa báo cáo',
  );
});

test('a chained time may not be earlier than the card before it', () => {
  const base = {
    enabled: true,
    runOnFailure: false,
    config: {},
    x: 0,
    y: 0,
    chainId: 'g',
  };
  const lock = {
    ...base,
    id: 'lock',
    type: 'report_lock',
    timing: { mode: 'fixed', time: '17:00', weekdays: [0, 1, 2, 3, 4, 5, 6] },
  };
  const figures = {
    ...base,
    id: 'fig',
    type: 'figures_random',
    timing: { ...after('lock', 10), notBefore: '16:00' },
  };
  const word = {
    ...base,
    id: 'word',
    type: 'daily_word',
    timing: after('fig', 5),
  };
  const drafts = { lock, fig: figures, word };
  assert.equal(earlierThanParent(figures, drafts), '17:00');
  assert.equal(earliestClock(word, drafts), '17:15');
  const later = {
    ...figures,
    timing: { ...figures.timing, notBefore: '17:30' },
  };
  assert.equal(earlierThanParent(later, { ...drafts, fig: later }), null);
  assert.equal(earliestClock(word, { ...drafts, fig: later }), '17:35');
});
