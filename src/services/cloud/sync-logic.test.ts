import assert from 'node:assert/strict';
import test from 'node:test';

import type { SavedRoom } from '@/types/room';

import {
  cloudIsEmpty,
  createShareToken,
  isUuid,
  reconcileLogin,
  roomRowsFromSaved,
  roomsMatch,
  sharedPayloadToRoom,
  unionIds,
} from './sync-logic';

const userId = '11111111-1111-4111-8111-111111111111';

function room(id: string, name = 'Kamer'): SavedRoom {
  return {
    id,
    name,
    imageUri: 'file:///room.jpg',
    createdAt: '2026-01-01T00:00:00.000Z',
    visualizations: [],
  };
}

test('unions favorite ids without duplicates', () => {
  assert.deepEqual(unionIds(['a', 'b'], ['b', 'c']), ['a', 'b', 'c']);
});

test('uploads local data only when this device has no account yet and the cloud is empty', () => {
  const localRoom = room('room-local', 'Woonkamer');
  const result = reconcileLogin(
    {
      favoriteIds: ['floor-1'],
      compareIds: ['floor-1', 'floor-2', 'floor-3', 'floor-4'],
      rooms: [localRoom],
      cachedUserId: null,
    },
    { favoriteIds: [], compareIds: [], rooms: [] },
    userId,
  );
  assert.equal(result.shouldPush, true);
  assert.deepEqual(result.next.favoriteIds, ['floor-1']);
  assert.deepEqual(result.next.compareIds, ['floor-1', 'floor-2', 'floor-3']);
  assert.equal(result.next.rooms[0]?.name, 'Woonkamer');
});

test('keeps cloud rooms and adds local favorites when the account already has data', () => {
  const cloudRoom = room('22222222-2222-4222-8222-222222222222', 'Cloud');
  const result = reconcileLogin(
    {
      favoriteIds: ['local-floor'],
      compareIds: ['local-floor'],
      rooms: [room('room-local')],
      cachedUserId: userId,
    },
    { favoriteIds: ['cloud-floor'], compareIds: ['cloud-floor'], rooms: [cloudRoom] },
    userId,
  );
  assert.equal(result.shouldPush, true);
  assert.deepEqual(result.next.favoriteIds, ['cloud-floor', 'local-floor']);
  assert.deepEqual(result.next.compareIds, ['cloud-floor']);
  assert.equal(result.next.rooms[0]?.name, 'Cloud');
});

test('does not copy another account on this device into the new login', () => {
  const result = reconcileLogin(
    {
      favoriteIds: ['secret'],
      compareIds: [],
      rooms: [room('room-local')],
      cachedUserId: '33333333-3333-4333-8333-333333333333',
    },
    { favoriteIds: ['mine'], compareIds: [], rooms: [] },
    userId,
  );
  assert.equal(result.shouldPush, false);
  assert.deepEqual(result.next.favoriteIds, ['mine']);
  assert.equal(result.next.rooms.length, 0);
});

test('does not push when there is nothing to store', () => {
  const result = reconcileLogin(
    { favoriteIds: [], compareIds: [], rooms: [], cachedUserId: null },
    { favoriteIds: [], compareIds: [], rooms: [] },
    userId,
  );
  assert.equal(cloudIsEmpty(result.next), true);
  assert.equal(result.shouldPush, false);
});

test('gives a room a real id before it is stored', () => {
  const mapped = roomRowsFromSaved(room('room-local'));
  assert.equal(isUuid(mapped.room.id), true);
  const again = roomRowsFromSaved(mapped.room);
  assert.equal(again.room.id, mapped.room.id);
});

test('reads a shared room and ignores a broken payload', () => {
  const shared = sharedPayloadToRoom(
    {
      id: userId,
      name: 'Gedeeld',
      image_path: 'user/room.jpg',
      created_at: '2026-01-02T00:00:00.000Z',
      visualizations: [{ id: userId, productId: 'floor-1', tint: '#fff', createdAt: '2026-01-02T00:00:00.000Z' }],
    },
    'https://example.test/photo.jpg',
  );
  assert.equal(shared?.name, 'Gedeeld');
  assert.equal(shared?.imagePath, 'user/room.jpg');
  assert.equal(shared?.visualizations.length, 1);
  assert.equal(sharedPayloadToRoom(null, ''), null);
});

test('share tokens are long enough for the database check', () => {
  const token = createShareToken();
  assert.equal(token.length >= 16, true);
  assert.equal(roomsMatch([room(userId)], [room(userId)]), true);
});
