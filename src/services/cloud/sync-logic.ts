import type { SavedRoom, SavedVisualization } from '@/types/room';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type CloudBundle = {
  favoriteIds: string[];
  compareIds: string[];
  rooms: SavedRoom[];
};

export type LocalCloudSlice = CloudBundle & {
  cachedUserId: string | null;
};

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function unionIds(primary: string[], extra: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of [...primary, ...extra]) {
    if (seen.has(id)) continue;
    seen.add(id);
    result.push(id);
  }
  return result;
}

export function cloudIsEmpty(cloud: CloudBundle): boolean {
  return cloud.favoriteIds.length === 0 && cloud.compareIds.length === 0 && cloud.rooms.length === 0;
}

export function localHasCloudData(local: CloudBundle): boolean {
  return local.favoriteIds.length > 0 || local.compareIds.length > 0 || local.rooms.length > 0;
}

/**
 * After login, cloud wins when it already has data.
 * Guest data on this device (no previous account) is uploaded only when the cloud account is empty.
 * Favorites from this device are added to the account list. Rooms already in the cloud stay as they are.
 */
export function reconcileLogin(
  local: LocalCloudSlice,
  cloud: CloudBundle,
  userId: string,
): { next: CloudBundle; shouldPush: boolean } {
  const sameAccount = local.cachedUserId === null || local.cachedUserId === userId;
  if (!sameAccount) {
    return { next: cloud, shouldPush: false };
  }
  if (cloudIsEmpty(cloud) && localHasCloudData(local)) {
    return {
      next: {
        favoriteIds: local.favoriteIds,
        compareIds: local.compareIds.slice(0, 3),
        rooms: local.rooms,
      },
      shouldPush: true,
    };
  }
  if (cloudIsEmpty(cloud)) {
    return { next: cloud, shouldPush: false };
  }
  const favoriteIds = unionIds(cloud.favoriteIds, local.favoriteIds);
  const favoritesChanged = favoriteIds.length !== cloud.favoriteIds.length;
  return {
    next: {
      favoriteIds,
      compareIds: cloud.compareIds.slice(0, 3),
      rooms: cloud.rooms,
    },
    shouldPush: favoritesChanged,
  };
}

export function createShareToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function assignUuid(id: string): string {
  return isUuid(id) ? id : crypto.randomUUID();
}

export function roomRowsFromSaved(room: SavedRoom): {
  room: SavedRoom;
  visualizations: SavedVisualization[];
} {
  const id = assignUuid(room.id);
  const visualizations = room.visualizations.map((item) => ({
    ...item,
    id: assignUuid(item.id),
  }));
  return { room: { ...room, id, visualizations }, visualizations };
}

export function contentTypeForUri(uri: string): string {
  const path = uri.split('?')[0]?.toLowerCase() ?? '';
  if (path.endsWith('.png')) return 'image/png';
  if (path.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

export function extensionForContentType(contentType: string): string {
  if (contentType === 'image/png') return 'png';
  if (contentType === 'image/webp') return 'webp';
  return 'jpg';
}

type SharedViz = { id?: string; productId?: string; tint?: string; createdAt?: string };

export function sharedPayloadToRoom(
  payload: {
    id?: string;
    name?: string;
    image_path?: string | null;
    created_at?: string;
    visualizations?: SharedViz[];
  } | null,
  imageUri: string,
): SavedRoom | null {
  if (!payload?.id || !payload.name) return null;
  const visualizations: SavedVisualization[] = (payload.visualizations ?? []).flatMap((item) => {
    if (!item.id || !item.productId || !item.tint || !item.createdAt) return [];
    return [{ id: item.id, productId: item.productId, tint: item.tint, createdAt: item.createdAt }];
  });
  return {
    id: payload.id,
    name: payload.name,
    imageUri,
    imagePath: payload.image_path ?? undefined,
    createdAt: payload.created_at ?? new Date().toISOString(),
    visualizations,
  };
}

export function roomsMatch(left: SavedRoom[], right: SavedRoom[]): boolean {
  return JSON.stringify(left.map(roomSignature)) === JSON.stringify(right.map(roomSignature));
}

function roomSignature(room: SavedRoom) {
  return {
    id: room.id,
    name: room.name,
    imageUri: room.imageUri,
    imagePath: room.imagePath ?? null,
    shareToken: room.shareToken ?? null,
    createdAt: room.createdAt,
    visualizations: room.visualizations,
  };
}
