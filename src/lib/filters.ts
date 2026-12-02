import type { CatalogFilters } from '@/lib/filter-state';
import type { Product } from '@/types/product';

export function applyFilters(products: Product[], filters: CatalogFilters): Product[] {
  return products.filter((product) => {
    if (filters.kind && product.category !== filters.kind) {
      return false;
    }
    if (filters.surfaces.length > 0 && !filters.surfaces.includes(product.surface)) {
      return false;
    }
    if (filters.colors.length > 0 && !filters.colors.includes(product.color)) {
      return false;
    }
    if (filters.styles.length > 0 && !filters.styles.includes(product.style)) {
      return false;
    }
    if (filters.patterns.length > 0 && !filters.patterns.includes(product.pattern)) {
      return false;
    }
    if (filters.minPrice != null && product.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice != null && product.price > filters.maxPrice) {
      return false;
    }
    return true;
  });
}

export function countActiveFilters(filters: CatalogFilters): number {
  let count = 0;
  if (filters.kind) count += 1;
  count += filters.surfaces.length;
  count += filters.colors.length;
  count += filters.styles.length;
  count += filters.patterns.length;
  if (filters.minPrice != null) count += 1;
  if (filters.maxPrice != null) count += 1;
  return count;
}
