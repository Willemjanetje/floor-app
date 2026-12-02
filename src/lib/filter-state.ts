import type { InteriorCategory, ProductColor, ProductPattern, ProductStyle, ProductSurface } from '@/types/product';

export type CatalogFilters = {
  kind: Extract<InteriorCategory, 'floor' | 'rug'> | null;
  surfaces: ProductSurface[];
  colors: ProductColor[];
  styles: ProductStyle[];
  patterns: ProductPattern[];
  minPrice: number | null;
  maxPrice: number | null;
};

export const EMPTY_FILTERS: CatalogFilters = {
  kind: null,
  surfaces: [],
  colors: [],
  styles: [],
  patterns: [],
  minPrice: null,
  maxPrice: null,
};

export function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function parsePriceInput(value: string): number | null {
  const trimmed = value.trim().replace(',', '.');
  if (!trimmed) {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}
