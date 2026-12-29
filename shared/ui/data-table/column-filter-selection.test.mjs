import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  appliedFilterValues,
  initialFilterValues,
  updateFilterValues,
} from './column-filter-selection.ts';

const options = ['a', 'b', 'c'];

test('an unfiltered column starts with all values checked', () => {
  assert.deepEqual(initialFilterValues(options, []), options);
  assert.deepEqual(initialFilterValues(options, ['c', 'old']), ['c']);
});

test('selecting or deselecting search results preserves other values', () => {
  assert.deepEqual(
    new Set(updateFilterValues(['a', 'c'], ['a', 'b'], true)),
    new Set(options),
  );
  assert.deepEqual(updateFilterValues(options, ['a', 'b'], false), ['c']);
});

test('applying all values clears the filter and partial values keep option order', () => {
  assert.deepEqual(appliedFilterValues(options, ['c', 'a', 'b']), []);
  assert.deepEqual(appliedFilterValues(options, ['c', 'a']), ['a', 'c']);
});
