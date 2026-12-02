import assert from 'node:assert/strict';
import test from 'node:test';

import { resolvePreviewApiUrl } from './preview-api-url';

test('the browser uses the same address as the open page', () => {
  assert.equal(
    resolvePreviewApiUrl({
      webOrigin: 'http://localhost:8082',
      hostUri: '192.168.178.91:8082',
      configuredUrl: 'http://127.0.0.1:8787',
    }),
    'http://localhost:8082',
  );
});

test('a phone on the remote connection does not use the computer loopback address', () => {
  assert.equal(
    resolvePreviewApiUrl({
      hostUri: 'zjg3ere-willem-jan90-8082.exp.direct',
      configuredUrl: 'http://127.0.0.1:8787',
    }),
    'https://zjg3ere-willem-jan90-8082.exp.direct',
  );
});

test('without a server address the demo preview stays', () => {
  assert.equal(resolvePreviewApiUrl({}), undefined);
});
