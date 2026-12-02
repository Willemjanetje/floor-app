import type { SupabaseClient } from '@supabase/supabase-js';

import type { SavedRoom } from '@/types/room';

import {
  contentTypeForUri,
  extensionForContentType,
  reconcileLogin,
  roomRowsFromSaved,
  sharedPayloadToRoom,
  type CloudBundle,
  type LocalCloudSlice,
} from '@/services/cloud/sync-logic';

const BUCKET = 'room-photos';

type RoomRow = {
  id: string;
  name: string;
  image_path: string | null;
  share_token: string | null;
  created_at: string;
};

type VizRow = {
  id: string;
  room_id: string;
  product_id: string;
  tint: string;
  created_at: string;
};

async function signedImageUrl(client: SupabaseClient, path: string): Promise<string | null> {
  const { data, error } = await client.storage.from(BUCKET).createSignedUrl(path, 60 * 60);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

async function rowToRoom(client: SupabaseClient, row: RoomRow, visualizations: VizRow[]): Promise<SavedRoom> {
  const signed = row.image_path ? await signedImageUrl(client, row.image_path) : null;
  return {
    id: row.id,
    name: row.name,
    imageUri: signed ?? '',
    imagePath: row.image_path ?? undefined,
    shareToken: row.share_token ?? undefined,
    createdAt: row.created_at,
    visualizations: visualizations.map((item) => ({
      id: item.id,
      productId: item.product_id,
      tint: item.tint,
      createdAt: item.created_at,
    })),
  };
}

export async function pullCloud(client: SupabaseClient, userId: string): Promise<CloudBundle> {
  const [favorites, compare, rooms] = await Promise.all([
    client.from('favorites').select('product_id').eq('user_id', userId),
    client.from('compare_items').select('product_id, position').eq('user_id', userId).order('position'),
    client.from('rooms').select('id, name, image_path, share_token, created_at').eq('user_id', userId).order('created_at', { ascending: false }),
  ]);
  if (favorites.error || compare.error || rooms.error) {
    throw new Error('pull-failed');
  }

  const roomRows = (rooms.data ?? []) as RoomRow[];
  let vizRows: VizRow[] = [];
  if (roomRows.length > 0) {
    const viz = await client
      .from('room_visualizations')
      .select('id, room_id, product_id, tint, created_at')
      .in(
        'room_id',
        roomRows.map((row) => row.id),
      );
    if (viz.error) throw new Error('pull-failed');
    vizRows = (viz.data ?? []) as VizRow[];
  }

  const savedRooms = await Promise.all(
    roomRows.map((row) =>
      rowToRoom(
        client,
        row,
        vizRows.filter((item) => item.room_id === row.id),
      ),
    ),
  );

  return {
    favoriteIds: ((favorites.data ?? []) as { product_id: string }[]).map((row) => row.product_id),
    compareIds: ((compare.data ?? []) as { product_id: string }[]).map((row) => row.product_id).slice(0, 3),
    rooms: savedRooms,
  };
}

export async function uploadRoomPhoto(
  client: SupabaseClient,
  userId: string,
  roomId: string,
  uri: string,
): Promise<string> {
  const response = await fetch(uri);
  if (!response.ok) throw new Error('photo-read');
  const body = await response.arrayBuffer();
  const contentType = contentTypeForUri(uri);
  const path = `${userId}/${roomId}.${extensionForContentType(contentType)}`;
  const { error } = await client.storage.from(BUCKET).upload(path, body, {
    contentType,
    upsert: true,
  });
  if (error) throw new Error('photo-upload');
  return path;
}

async function replaceFavorites(client: SupabaseClient, userId: string, ids: string[]) {
  const deleted = await client.from('favorites').delete().eq('user_id', userId);
  if (deleted.error) throw new Error('push-failed');
  if (ids.length === 0) return;
  const inserted = await client.from('favorites').insert(ids.map((productId) => ({ user_id: userId, product_id: productId })));
  if (inserted.error) throw new Error('push-failed');
}

async function replaceCompare(client: SupabaseClient, userId: string, ids: string[]) {
  const deleted = await client.from('compare_items').delete().eq('user_id', userId);
  if (deleted.error) throw new Error('push-failed');
  if (ids.length === 0) return;
  const inserted = await client
    .from('compare_items')
    .insert(ids.slice(0, 3).map((productId, position) => ({ user_id: userId, product_id: productId, position })));
  if (inserted.error) throw new Error('push-failed');
}

export async function pushCloud(client: SupabaseClient, userId: string, bundle: CloudBundle): Promise<SavedRoom[]> {
  await replaceFavorites(client, userId, bundle.favoriteIds);
  await replaceCompare(client, userId, bundle.compareIds);

  const prepared: SavedRoom[] = [];
  for (const room of bundle.rooms) {
    const { room: next } = roomRowsFromSaved(room);
    let imagePath = next.imagePath;
    if (!imagePath && next.imageUri) {
      try {
        imagePath = await uploadRoomPhoto(client, userId, next.id, next.imageUri);
      } catch {
        imagePath = undefined;
      }
    }
    prepared.push({ ...next, imagePath });
  }

  if (prepared.length > 0) {
    const upserted = await client.from('rooms').upsert(
      prepared.map((room) => ({
        id: room.id,
        user_id: userId,
        name: room.name,
        image_path: room.imagePath ?? null,
        share_token: room.shareToken ?? null,
        created_at: room.createdAt,
      })),
    );
    if (upserted.error) throw new Error('push-failed');
  }

  const existing = await client.from('rooms').select('id').eq('user_id', userId);
  if (existing.error) throw new Error('push-failed');
  const keep = new Set(prepared.map((room) => room.id));
  const drop = ((existing.data ?? []) as { id: string }[]).map((row) => row.id).filter((id) => !keep.has(id));
  if (drop.length > 0) {
    const removed = await client.from('rooms').delete().in('id', drop);
    if (removed.error) throw new Error('push-failed');
  }

  const roomIds = prepared.map((room) => room.id);
  if (roomIds.length > 0) {
    const cleared = await client.from('room_visualizations').delete().in('room_id', roomIds);
    if (cleared.error) throw new Error('push-failed');
    const visualizations = prepared.flatMap((room) =>
      room.visualizations.map((item) => ({
        id: item.id,
        room_id: room.id,
        product_id: item.productId,
        tint: item.tint,
        created_at: item.createdAt,
      })),
    );
    if (visualizations.length > 0) {
      const inserted = await client.from('room_visualizations').insert(visualizations);
      if (inserted.error) throw new Error('push-failed');
    }
  }

  return Promise.all(
    prepared.map(async (room) => {
      if (!room.imagePath) return room;
      if (room.imageUri.startsWith('http')) return { ...room, imagePath: room.imagePath };
      const signed = await signedImageUrl(client, room.imagePath);
      return signed ? { ...room, imageUri: signed } : room;
    }),
  );
}

export async function reconcileWithCloud(
  client: SupabaseClient,
  userId: string,
  local: LocalCloudSlice,
): Promise<CloudBundle> {
  const cloud = await pullCloud(client, userId);
  const { next, shouldPush } = reconcileLogin(local, cloud, userId);
  if (!shouldPush) return next;
  const rooms = await pushCloud(client, userId, next);
  return { ...next, rooms };
}

export async function fetchSharedRoom(client: SupabaseClient, token: string): Promise<SavedRoom | null> {
  const { data, error } = await client.rpc('get_shared_room', { p_token: token });
  if (error || !data || typeof data !== 'object') return null;
  const payload = data as {
    id?: string;
    name?: string;
    image_path?: string | null;
    created_at?: string;
    visualizations?: { id?: string; productId?: string; tint?: string; createdAt?: string }[];
  };
  const imageUri = payload.image_path ? ((await signedImageUrl(client, payload.image_path)) ?? '') : '';
  return sharedPayloadToRoom(payload, imageUri);
}
