import assert from 'node:assert/strict';
import test from 'node:test';

import { applyFilters } from './filters';
import { EMPTY_FILTERS } from './filter-state';
import { normalizeDemoCatalog } from './normalize-product';
import { DEMO_FEED } from '../constants/demo-feed';
import type { Product } from '../types/product.ts';

const products = normalizeDemoCatalog(DEMO_FEED);

function sample(overrides: Partial<Product> = {}): Product {
  const base = products[0];
  assert.ok(base);
  return { ...base, ...overrides };
}

test('combines color, style and price filters', () => {
  const result = applyFilters(products, {
    ...EMPTY_FILTERS,
    colors: ['light'],
    styles: ['modern'],
    maxPrice: 20,
  });
  assert.deepEqual(
    result.map((product) => product.id),
    ['demo-floor-013'],
  );
});

test('keeps a product when no filters are active', () => {
  assert.equal(applyFilters([sample()], EMPTY_FILTERS).length, 1);
});

test('filters by kind', () => {
  const rugs = applyFilters(products, { ...EMPTY_FILTERS, kind: 'rug' });
  assert.ok(rugs.length > 0);
  assert.ok(rugs.every((product) => product.category === 'rug'));
});
