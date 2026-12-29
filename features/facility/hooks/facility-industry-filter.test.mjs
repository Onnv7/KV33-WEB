import assert from 'node:assert/strict';
import { test } from 'node:test';
import { facilityIndustryFilter } from './facility-industry-filter.ts';

const options = [{ value: 'industry-1' }, { value: 'industry-2' }];

test('industry filtering works independently of a field selection', () => {
  assert.deepEqual(facilityIndustryFilter(options, [], ['industry-2']), {
    selected: ['industry-2'],
    ids: ['industry-2'],
  });
  assert.deepEqual(facilityIndustryFilter(options, [], []), {
    selected: [],
    ids: [],
  });
});

test('a field sends its available industries unless an industry filter narrows it', () => {
  assert.deepEqual(
    facilityIndustryFilter(options, ['field'], ['unavailable']),
    {
      selected: [],
      ids: ['industry-1', 'industry-2'],
    },
  );
  assert.deepEqual(
    facilityIndustryFilter(options, ['field'], ['industry-2', 'unavailable']),
    {
      selected: ['industry-2'],
      ids: ['industry-2'],
    },
  );
});
