import assert from 'node:assert/strict';
import test from 'node:test';

import { addToCompare, isFavorite, removeFromCompare, toggleFavorite } from './favorites';

test('adds and removes a favorite', () => {
  const added = toggleFavorite([], 'demo-floor-001');
  assert.deepEqual(added, ['demo-floor-001']);
  assert.equal(isFavorite(added, 'demo-floor-001'), true);
  assert.deepEqual(toggleFavorite(added, 'demo-floor-001'), []);
});

test('does not duplicate a favorite', () => {
  const once = toggleFavorite([], 'demo-floor-001');
  assert.equal(once.filter((id) => id === 'demo-floor-001').length, 1);
});

test('keeps at most three compared products', () => {
  const ids = addToCompare(addToCompare(addToCompare([], 'a'), 'b'), 'c');
  assert.deepEqual(addToCompare(ids, 'd'), ['b', 'c', 'd']);
  assert.deepEqual(addToCompare(ids, 'b'), ids);
  assert.deepEqual(removeFromCompare(ids, 'b'), ['a', 'c']);
});
