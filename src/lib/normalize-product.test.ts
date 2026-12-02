import assert from 'node:assert/strict';
import test from 'node:test';

import { DEMO_FEED } from '../constants/demo-feed';
import { AppError } from './app-error';
import { normalizeDemoCatalog, normalizeDemoProduct } from './normalize-product';

test('maps a demo feed item onto the shared product model', () => {
  const item = DEMO_FEED.find((entry) => entry.sku === 'demo-floor-001');
  if (!item) {
    throw new Error('Demo item missing');
  }
  const product = normalizeDemoProduct(item);
  assert.equal(product.id, 'demo-floor-001');
  assert.equal(product.retailer, 'Demo Woonhuis');
  assert.equal(product.price, 29.95);
  assert.equal(product.currency, 'EUR');
  assert.equal(product.isDemo, true);
  assert.equal(product.availability, 'demo');
  assert.equal(product.productUrl, null);
  assert.equal(product.category, 'floor');
  assert.equal(product.updatedAt, '2026-09-01T00:00:00.000Z');
});

test('drops invalid demo items instead of showing them', () => {
  const products = normalizeDemoCatalog(DEMO_FEED);
  assert.equal(
    products.some((product) => product.id === 'demo-broken'),
    false,
  );
  assert.ok(products.length >= 16);
});

test('rejects a product without a name', () => {
  const item = DEMO_FEED[0];
  assert.ok(item);
  assert.throws(() => normalizeDemoProduct({ ...item, title: '', shop: '' }), AppError);
});
