import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

const projectRoot = new URL('../../', import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/'))
      return nextResolve(
        new URL(`${specifier.slice(2)}.ts`, projectRoot).href,
        context,
      );
    return nextResolve(specifier, context);
  },
});

const { officerProgressChart, progressChart, trendChart } =
  await import('./overview-charts.ts');

test('trendChart has 30 points', () => {
  const chart = trendChart(
    [
      { day: '2027-01-01', reported: 4 },
      { day: '2026-12-03', reported: 2 },
      { day: '2026-12-02', reported: 9 },
    ],
    '2027-01-01',
  );
  assert.equal(chart.points.length, 30);
  assert.equal(chart.points[0].id, '2026-12-03');
  assert.equal(chart.points[0].label, '03/12');
  assert.deepEqual(chart.points[0].values, [2]);
  assert.deepEqual(chart.points.at(-1).values, [4]);
  assert.equal(
    chart.points.reduce((sum, point) => sum + point.values[0], 0),
    6,
  );
});

test('progressChart with all zero has shareTotal 0', () => {
  const chart = progressChart({ reported: 0, pending: 0, overdue: 0 });
  assert.equal(chart.shareTotal, 0);
  assert.deepEqual(chart.kinds, ['donut']);
  assert.deepEqual(
    chart.points.map((point) => point.label),
    ['Đã báo cáo', 'Chưa báo cáo', 'Quá hạn'],
  );
});

test('officerProgressChart one point per officer with schedules', () => {
  const officer = (accountId, dueToday, reportedToday, overdue) => ({
    accountId,
    name: `Cán bộ ${accountId}`,
    managed: 10,
    dueToday,
    reportedToday,
    overdue,
    figuresToday: false,
  });
  const chart = officerProgressChart([
    officer('a', 3, 1, 2),
    officer('b', 1, 2, 0),
    officer('c', 0, 0, 0),
  ]);
  assert.equal(chart.points.length, 2);
  assert.deepEqual(chart.points[0].values, [1, 2, 2]);
  assert.deepEqual(chart.points[1].values, [2, 0, 0]);
});
