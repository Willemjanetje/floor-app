import assert from 'node:assert/strict';
import test from 'node:test';

import { DEMO_FEED } from '../constants/demo-feed';
import { normalizeDemoCatalog } from './normalize-product';
import { searchProducts } from './search';

const products = normalizeDemoCatalog(DEMO_FEED);

test('finds a light oak floor', () => {
  const result = searchProducts(products, 'lichte eiken vloer');
  assert.ok(result.some((product) => product.id === 'demo-floor-001'));
  assert.ok(result.every((product) => product.color === 'light'));
});

test('finds a dark floor', () => {
  const result = searchProducts(products, 'donkere vloer');
  assert.ok(result.some((product) => product.id === 'demo-floor-006'));
  assert.ok(result.every((product) => product.color === 'dark' && product.category === 'floor'));
});

test('finds herringbone', () => {
  const result = searchProducts(products, 'visgraat');
  assert.ok(result.length > 0);
  assert.ok(result.every((product) => product.pattern === 'herringbone'));
});

test('finds a cheap floor', () => {
  const result = searchProducts(products, 'goedkope vloer');
  assert.ok(result.length > 0);
  assert.ok(result.every((product) => product.price <= 35 && product.category === 'floor'));
});

test('finds a modern floor', () => {
  const result = searchProducts(products, 'moderne vloer');
  assert.ok(result.length > 0);
  assert.ok(result.every((product) => product.style === 'modern' && product.category === 'floor'));
});
