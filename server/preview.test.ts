import assert from 'node:assert/strict';
import test from 'node:test';

import { createFloorPreview, decodedByteLength, floorEditPrompt, outputSizeForImage, PreviewFailure } from './preview';

const secret = 'sk-test-secret-value';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

test('asks OpenAI to edit only the floor and hides the key from the result', async () => {
  let authorization = '';
  let prompt = '';
  const result = await createFloorPreview(
    {
      roomImageBase64: 'aGVsbG8=',
      mimeType: 'image/jpeg',
      productId: 'demo-floor-001',
      productName: 'Lichte eiken planken',
      color: 'grey',
    },
    {
      apiKey: secret,
      createId: () => 'preview-1',
      fetchImpl: async (_url, init) => {
        authorization = new Headers(init?.headers).get('authorization') ?? '';
        const form = init?.body as FormData;
        prompt = String(form.get('prompt'));
        assert.equal(form.get('model'), 'gpt-image-1');
        assert.equal(form.get('input_fidelity'), 'high');
        assert.equal(prompt.includes(secret), false);
        return jsonResponse({ data: [{ b64_json: 'aaaa' }] });
      },
    },
  );
  assert.equal(authorization, `Bearer ${secret}`);
  assert.equal(prompt, floorEditPrompt('Lichte eiken planken', 'grey'));
  assert.match(prompt, /Verzin geen productnaam, prijs of winkel/);
  assert.equal(result.id, 'preview-1');
  assert.equal(result.previewImageUri, 'data:image/png;base64,aaaa');
  assert.equal(JSON.stringify(result).includes(secret), false);
});

test('keeps a portrait photo portrait so the room does not shift', () => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  );
  assert.equal(outputSizeForImage(png), '1024x1024');
  const wide = new Uint8Array(24);
  wide.set([0x89, 0x50, 0x4e, 0x47], 0);
  wide[16] = 0;
  wide[17] = 0;
  wide[18] = 0x06;
  wide[19] = 0x00;
  wide[20] = 0;
  wide[21] = 0;
  wide[22] = 0x04;
  wide[23] = 0x00;
  assert.equal(outputSizeForImage(wide), '1536x1024');
});

test('rejects a preview without a photo', async () => {
  await assert.rejects(
    () => createFloorPreview({ roomImageBase64: '   ', productId: 'a', productName: 'b', color: 'grey' }, { apiKey: secret }),
    (error: unknown) => error instanceof PreviewFailure && error.code === 'missing-image',
  );
});

test('rejects a photo that is too large', async () => {
  await assert.rejects(
    () =>
      createFloorPreview(
        { roomImageBase64: 'aGVsbG8=', productId: 'a', productName: 'b', color: 'grey' },
        { apiKey: secret, maxBytes: 2 },
      ),
    (error: unknown) => error instanceof PreviewFailure && error.code === 'image-too-large',
  );
  assert.equal(decodedByteLength('aGVsbG8='), 5);
});

test('turns an OpenAI refusal into a safe error without the key', async () => {
  await assert.rejects(
    () =>
      createFloorPreview(
        { roomImageBase64: 'aGVsbG8=', productId: 'a', productName: 'b', color: 'grey' },
        {
          apiKey: secret,
          fetchImpl: async () => jsonResponse({ error: { message: secret } }, 400),
        },
      ),
    (error: unknown) =>
      error instanceof PreviewFailure && error.code === 'preview-failed' && !error.message.includes(secret),
  );
});

test('stops when OpenAI takes too long', async () => {
  await assert.rejects(
    () =>
      createFloorPreview(
        { roomImageBase64: 'aGVsbG8=', productId: 'a', productName: 'b', color: 'grey' },
        {
          apiKey: secret,
          timeoutMs: 10,
          fetchImpl: (_url, init) =>
            new Promise((_resolve, reject) => {
              init?.signal?.addEventListener('abort', () => {
                reject(new DOMException('The operation was aborted', 'AbortError'));
              });
            }),
        },
      ),
    (error: unknown) => error instanceof PreviewFailure && error.code === 'timeout',
  );
});
