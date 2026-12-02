import assert from 'node:assert/strict';
import test from 'node:test';

import { AppError } from '../../lib/app-error';
import { bytesToBase64 } from '../../lib/bytes';
import { previewMode } from '../../lib/preview-mode';
import { chooseVisualizationAdapter } from './choose-adapter';
import { mapPreviewResponse } from './map-preview-response';
import { createRemoteVisualizationAdapter } from './remote-adapter';

const request = {
  roomImageUri: 'file://room.jpg',
  productId: 'demo-floor-001',
  productName: 'Lichte eiken planken',
  color: 'light',
};

test('turns photo bytes into text the computer program can read', () => {
  assert.equal(bytesToBase64(new Uint8Array([104, 101, 108, 108, 111])), 'aGVsbG8=');
});

test('uses the demo preview when no computer address is set', () => {
  assert.equal(chooseVisualizationAdapter(undefined), 'mock');
  assert.equal(chooseVisualizationAdapter('   '), 'mock');
  assert.equal(chooseVisualizationAdapter('http://127.0.0.1:8787'), 'remote');
});

test('keeps the photo on the device until the person agrees', () => {
  assert.equal(previewMode(false, 'unset'), 'demo');
  assert.equal(previewMode(true, 'unset'), 'ask');
  assert.equal(previewMode(true, 'demo'), 'demo');
  assert.equal(previewMode(true, 'allow'), 'real');
});

test('turns a server answer into a real preview', () => {
  const result = mapPreviewResponse(
    { id: 'preview-1', previewImageUri: 'data:image/png;base64,aaaa' },
    request,
  );
  assert.equal(result.isDemo, false);
  assert.equal(result.previewImageUri, 'data:image/png;base64,aaaa');
  assert.equal(result.productId, 'demo-floor-001');
  assert.ok(result.tint.startsWith('#'));
});

test('the phone adapter does not send a secret key', async () => {
  let sent = '';
  const adapter = createRemoteVisualizationAdapter({
    apiUrl: 'http://127.0.0.1:8787',
    readImage: async () => ({ base64: 'aaaa', mimeType: 'image/jpeg' }),
    fetchImpl: async (url, init) => {
      sent = `${url} ${String(init?.body)}`;
      return new Response(
        JSON.stringify({ id: 'preview-9', previewImageUri: 'data:image/png;base64,bbbb' }),
        { status: 200 },
      );
    },
  });
  const result = await adapter.generateFloorPreview(request);
  assert.equal(result.isDemo, false);
  assert.equal(sent.includes('OPENAI'), false);
  assert.equal(sent.includes('sk-'), false);
  assert.match(sent, /http:\/\/127\.0\.0\.1:8787\/api\/preview/);
});

test('maps a server failure to a Dutch app error', async () => {
  const adapter = createRemoteVisualizationAdapter({
    apiUrl: 'http://127.0.0.1:8787',
    readImage: async () => ({ base64: 'aaaa', mimeType: 'image/jpeg' }),
    fetchImpl: async () => new Response(JSON.stringify({ code: 'timeout' }), { status: 504 }),
  });
  await assert.rejects(
    () => adapter.generateFloorPreview(request),
    (error: unknown) => error instanceof AppError && error.code === 'timeout',
  );
});
