import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shareDurationMinutes, sharePath } from './share-rules.ts';

test('duration presets and custom expiry respect API limits', () => {
  assert.equal(
    shareDurationMinutes({ preset: 'hour', amount: '1', unit: 'hour' }),
    60,
  );
  assert.equal(
    shareDurationMinutes({ preset: 'forever', amount: '1', unit: 'hour' }),
    null,
  );
  assert.equal(
    shareDurationMinutes({ preset: 'custom', amount: '365', unit: 'day' }),
    525600,
  );
  for (const amount of ['', '0', '-1', '1.5', '366']) {
    assert.equal(
      shareDurationMinutes({ preset: 'custom', amount, unit: 'day' }),
      undefined,
    );
  }
});

test('public token is encoded as one path segment', () => {
  assert.equal(sharePath('a/b?c'), '/public/facility-share/a%2Fb%3Fc');
});
