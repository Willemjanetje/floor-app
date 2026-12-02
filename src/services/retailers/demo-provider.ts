import { DEMO_FEED } from '@/constants/demo-feed';
import { AppError } from '@/lib/app-error';
import { normalizeDemoCatalog } from '@/lib/normalize-product';
import type { Product } from '@/types/product';

export interface RetailerProvider {
  id: string;
  name: string;
  isDemo: boolean;
  getProducts(): Promise<Product[]>;
}

const CACHE_MS = 5 * 60 * 1000;

let cache: { at: number; products: Product[] } | null = null;

export const demoRetailer: RetailerProvider = {
  id: 'demo-woonhuis',
  name: 'Demo Woonhuis',
  isDemo: true,
  async getProducts() {
    const now = Date.now();
    if (cache && now - cache.at < CACHE_MS) {
      return cache.products;
    }
    const products = normalizeDemoCatalog(DEMO_FEED);
    cache = { at: now, products };
    return products;
  },
};

export function clearDemoCatalogCache(): void {
  cache = null;
}

const retailers: RetailerProvider[] = [demoRetailer];

export async function loadCatalog(): Promise<Product[]> {
  try {
    const lists = await Promise.all(retailers.map((retailer) => retailer.getProducts()));
    return lists.flat();
  } catch {
    throw new AppError('catalog-failed');
  }
}

export function getProductById(products: Product[], id: string): Product | undefined {
  return products.find((product) => product.id === id);
}
