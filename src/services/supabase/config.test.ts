import assert from 'node:assert/strict';
import test from 'node:test';

import { hasSupabaseConfig } from './config';

test('supabase stays off when the public values are missing', () => {
  assert.equal(hasSupabaseConfig(undefined, undefined), false);
  assert.equal(hasSupabaseConfig('  ', 'key'), false);
  assert.equal(hasSupabaseConfig('https://example.supabase.co', '  '), false);
});

test('supabase is on when both public values are filled in', () => {
  assert.equal(hasSupabaseConfig('https://example.supabase.co', 'anon-key'), true);
});
