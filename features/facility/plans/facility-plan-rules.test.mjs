import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  canManageFacilityPlans,
  getPlanImageDimensions,
  validatePlanCaption,
  validatePlanFiles,
  validatePlanImageSizes,
} from './facility-plan-rules.ts';

test('plan mutations require the facility update permission and editor mode', () => {
  assert.equal(canManageFacilityPlans('view', true), false);
  assert.equal(canManageFacilityPlans('view', false), false);
  assert.equal(canManageFacilityPlans('update', false), false);
  assert.equal(canManageFacilityPlans('update', true), true);
});

test('upload selection respects the ten-image limit and rejects known non-images', () => {
  const image = { type: 'image/png' };
  assert.equal(validatePlanFiles([image, image], 8), null);
  assert.ok(validatePlanFiles([image, image], 9));
  assert.ok(validatePlanFiles([image], 10));
  assert.ok(validatePlanFiles([{ type: 'application/pdf' }], 0));
  assert.equal(validatePlanFiles([{ type: '' }], 0), null);
});

test('captions are optional and limited to one hundred characters', () => {
  assert.equal(validatePlanCaption(''), null);
  assert.equal(validatePlanCaption('🧯'.repeat(100)), null);
  assert.ok(validatePlanCaption('ả'.repeat(101)));
});

test('compression sizes the longest side and never upscales', () => {
  assert.deepEqual(getPlanImageDimensions(4000, 2000, 1600), [1600, 800]);
  assert.deepEqual(getPlanImageDimensions(2000, 4000, 320), [160, 320]);
  assert.deepEqual(getPlanImageDimensions(200, 100, 320), [200, 100]);
  assert.deepEqual(getPlanImageDimensions(10000, 1, 320), [320, 1]);
});

test('compressed images must meet both upload byte limits', () => {
  assert.equal(validatePlanImageSizes(2 * 1024 * 1024, 300 * 1024), null);
  assert.ok(validatePlanImageSizes(2 * 1024 * 1024 + 1, 300 * 1024));
  assert.ok(validatePlanImageSizes(2 * 1024 * 1024, 300 * 1024 + 1));
});
