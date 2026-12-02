import assert from 'node:assert/strict';
import test from 'node:test';

import { AppError } from '../../lib/app-error';
import { createMockVisualizationAdapter } from './mock-adapter';

test('returns a demo preview for a room photo', async () => {
  const adapter = createMockVisualizationAdapter({ delayMs: 0, timeoutMs: 1000 });
  const result = await adapter.generateFloorPreview({
    roomImageUri: 'file://room.jpg',
    productId: 'demo-floor-001',
    productName: 'Lichte eiken planken',
    color: 'light',
  });
  assert.equal(result.isDemo, true);
  assert.equal(result.productId, 'demo-floor-001');
  assert.equal(result.roomImageUri, 'file://room.jpg');
  assert.ok(result.tint.startsWith('#'));
});

test('refuses a preview without a room photo', async () => {
  const adapter = createMockVisualizationAdapter({ delayMs: 0 });
  await assert.rejects(
    () =>
      adapter.generateFloorPreview({
        roomImageUri: '',
        productId: 'demo-floor-001',
        productName: 'Lichte eiken planken',
        color: 'light',
      }),
    (error: unknown) => error instanceof AppError && error.code === 'missing-image',
  );
});

test('stops when the preview takes too long', async () => {
  const adapter = createMockVisualizationAdapter({ delayMs: 50, timeoutMs: 10 });
  await assert.rejects(
    () =>
      adapter.generateFloorPreview({
        roomImageUri: 'file://room.jpg',
        productId: 'demo-floor-001',
        productName: 'Lichte eiken planken',
        color: 'light',
      }),
    (error: unknown) => error instanceof AppError && error.code === 'timeout',
  );
});
