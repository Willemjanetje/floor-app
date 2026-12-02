export function isFavorite(ids: string[], productId: string): boolean {
  return ids.includes(productId);
}

export function toggleFavorite(ids: string[], productId: string): string[] {
  if (ids.includes(productId)) {
    return ids.filter((id) => id !== productId);
  }
  return [...ids, productId];
}

export function addToCompare(ids: string[], productId: string, limit = 3): string[] {
  if (ids.includes(productId)) {
    return ids;
  }
  if (ids.length >= limit) {
    return [...ids.slice(1), productId];
  }
  return [...ids, productId];
}

export function removeFromCompare(ids: string[], productId: string): string[] {
  return ids.filter((id) => id !== productId);
}
