import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  codeSecondsLeft,
  insertTag,
  nextBlockKey,
  referencedKeys,
  removeBlock,
  renameBlock,
  summarizeReminders,
  validateBlockKey,
  settingsPayload,
  validateCommandName,
  validateReminders,
} from './notify-domain.ts';

test('settings preserve the stored token unless a replacement is supplied', () => {
  assert.deepEqual(
    settingsPayload({
      token: ' ',
      enabled: false,
      mode: 'polling',
      webhookBaseUrl: '',
    }),
    { enabled: false, mode: 'polling' },
  );
  assert.deepEqual(
    settingsPayload({
      token: ' new-token ',
      enabled: true,
      mode: 'webhook',
      webhookBaseUrl: ' https://bot.example/api/ ',
    }),
    {
      token: 'new-token',
      enabled: true,
      mode: 'webhook',
      webhookBaseUrl: 'https://bot.example/api',
    },
  );
});

test('countdown rounds up until the code expires and handles invalid dates', () => {
  const now = Date.parse('2026-12-29T00:00:00Z');
  assert.equal(codeSecondsLeft('2026-12-29T00:10:00Z', now + 1), 600);
  assert.equal(codeSecondsLeft('2026-12-29T00:10:00Z', now + 599_001), 1);
  assert.equal(codeSecondsLeft('2026-12-29T00:10:00Z', now + 600_000), 0);
  assert.equal(codeSecondsLeft('invalid', now), 0);
});

test('tag insertion replaces the selection and returns the new caret position', () => {
  assert.deepEqual(insertTag('Chào bạn!', 5, 8, '{ten}'), {
    text: 'Chào {ten}!',
    caret: 10,
  });
  assert.deepEqual(insertTag('', 0, 0, '{ngay}'), { text: '{ngay}', caret: 6 });
});

test('custom command names follow the API rules and exclude system names', () => {
  for (const name of [
    'lienket',
    'huylienket',
    'help',
    'toi',
    'homnay',
    'a',
    'Bad',
    '/ok',
    'a'.repeat(21),
  ]) {
    assert.ok(validateCommandName(name), name);
  }
  assert.equal(validateCommandName('lich_2'), '');
  assert.equal(validateCommandName('a'.repeat(20)), '');
});

test('reminders use HH:mm and schedule lead time is an integer from zero to seven', () => {
  const schedule = {
    kind: 'schedule',
    enabled: true,
    time: '06:30',
    daysBefore: 7,
  };
  const word = {
    kind: 'word_report',
    enabled: true,
    time: '00:00',
    daysBefore: 0,
  };
  assert.equal(validateReminders([schedule, word]), '');
  assert.equal(validateReminders([{ ...schedule, daysBefore: 0 }]), '');
  assert.ok(validateReminders([{ ...schedule, daysBefore: 8 }]));
  assert.ok(validateReminders([{ ...schedule, daysBefore: 1.5 }]));
  assert.ok(validateReminders([{ ...schedule, time: '24:00' }]));
  assert.ok(validateReminders([{ ...schedule, time: '6:30' }]));
  assert.ok(validateReminders([{ ...word, time: '' }]));
});

test('reminder summary lists enabled reminders in a fixed order', () => {
  assert.equal(
    summarizeReminders([
      { kind: 'pending', enabled: true, time: '16:30', daysBefore: 0 },
      { kind: 'daily_stats', enabled: false, time: '18:00', daysBefore: 0 },
      { kind: 'schedule', enabled: true, time: '07:00', daysBefore: 1 },
      { kind: 'word_report', enabled: true, time: '00:00', daysBefore: 0 },
    ]),
    'Lịch 07:00 · Chưa nhập 16:30 · Báo cáo Word',
  );
  assert.equal(summarizeReminders([]), '');
});

test('block keys are unique and never shadow system tags', () => {
  assert.equal(nextBlockKey('dem', ['dem_1', 'dem_2']), 'dem_3');
  assert.equal(validateBlockKey('tong_tien', [], ['{ten}']), '');
  assert.notEqual(validateBlockKey('ten', [], ['{ten}']), '');
  assert.notEqual(validateBlockKey('Tong', [], []), '');
  assert.notEqual(validateBlockKey('dem_1', ['dem_1'], []), '');
});

test('renaming and removing a block updates the reply', () => {
  const blocks = { dem_1: { kind: 'text', text: 'a' } };
  const reply = 'Có {dem_1} và {dem_1} của {ten}';
  assert.deepEqual(referencedKeys(reply), ['dem_1', 'dem_1', 'ten']);
  assert.deepEqual(renameBlock(reply, blocks, 'dem_1', 'so_vu'), {
    reply: 'Có {so_vu} và {so_vu} của {ten}',
    blocks: { so_vu: { kind: 'text', text: 'a' } },
  });
  assert.deepEqual(removeBlock(reply, blocks, 'dem_1'), {
    reply: 'Có  và  của {ten}',
    blocks: {},
  });
});
