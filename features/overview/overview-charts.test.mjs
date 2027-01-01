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

const { progressChart, trendChart } = await import('./overview-charts.ts');

test('trendChart has 30 points', () => {
  const chart = trendChart(
    [
      { day: '2027-01-01', reported: 4, penalties: 1 },
      { day: '2026-12-03', reported: 2, penalties: 0 },
      { day: '2026-12-02', reported: 9, penalties: 3 },
    ],
    '2027-01-01',
  );
  assert.equal(chart.points.length, 30);
  assert.equal(chart.points[0].id, '2026-12-03');
  assert.equal(chart.points[0].label, '03/12');
  assert.deepEqual(chart.points[0].values, [2, 0]);
  assert.deepEqual(chart.points.at(-1).values, [4, 1]);
  assert.equal(
    chart.points.reduce((sum, point) => sum + point.values[0], 0),
    6,
  );
  assert.equal(chart.grouped, true);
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
