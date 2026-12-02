import { AppError } from '@/lib/app-error';
import type { DemoFeedItem, InteriorCategory, Product } from '@/types/product';

const DEMO_RETAILER_ID = 'demo-woonhuis';

function categoryForSurface(surface: DemoFeedItem['surface']): InteriorCategory {
  return surface === 'rug' ? 'rug' : 'floor';
}

export function normalizeDemoProduct(item: DemoFeedItem): Product {
  if (!item.sku || !item.title || !item.shop) {
    throw new AppError('invalid-product');
  }
  if (!Number.isFinite(item.cents) || item.cents < 0) {
    throw new AppError('invalid-product');
  }

  return {
    id: item.sku,
    retailer: item.shop,
    retailerId: DEMO_RETAILER_ID,
    name: item.title,
    description: item.blurb,
    price: Math.round(item.cents) / 100,
    currency: 'EUR',
    imageUrl: `swatch://${item.sku}`,
    productUrl: null,
    category: categoryForSurface(item.surface),
    surface: item.surface,
    material: item.material,
    color: item.tone,
    style: item.look,
    pattern: item.layout,
    dimensions: item.size,
    availability: 'demo',
    updatedAt: item.refreshed,
    isDemo: true,
  };
}

export function normalizeDemoCatalog(items: DemoFeedItem[]): Product[] {
  const products: Product[] = [];
  for (const item of items) {
    try {
      products.push(normalizeDemoProduct(item));
    } catch (error) {
      if (!(error instanceof AppError)) {
        throw error;
      }
    }
  }
  return products;
}
