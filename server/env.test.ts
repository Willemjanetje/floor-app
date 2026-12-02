import assert from 'node:assert/strict';
import test from 'node:test';

import { MISSING_KEY_MESSAGE, mergeOpenAiKey, parseEnvFile, requireOpenAiKey } from './env';

test('reads a key from an env file without keeping comments', () => {
  const env = parseEnvFile('# comment\nOPENAI_API_KEY="sk-local"\nOTHER=1\n');
  assert.equal(env.OPENAI_API_KEY, 'sk-local');
  assert.equal(env.OTHER, '1');
});

test('refuses to start without a key and does not repeat other secrets', () => {
  const env = parseEnvFile('OTHER_SECRET=SUPER-SECRET\nOPENAI_API_KEY=\n');
  assert.throws(
    () => requireOpenAiKey(env),
    (error: unknown) => error instanceof Error && error.message === MISSING_KEY_MESSAGE,
  );
  assert.equal(MISSING_KEY_MESSAGE.includes('SUPER-SECRET'), false);
  assert.equal(MISSING_KEY_MESSAGE.includes('OPENAI'), true);
});

test('a process key can fill in when the file has none', () => {
  const merged = mergeOpenAiKey({ OTHER: '1' }, 'sk-from-process');
  assert.equal(requireOpenAiKey(merged), 'sk-from-process');
});
