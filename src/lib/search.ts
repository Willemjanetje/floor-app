import { COLOR_LABELS, PATTERN_LABELS, STYLE_LABELS, SURFACE_LABELS } from '@/lib/labels';
import type { Product, ProductColor, ProductStyle } from '@/types/product';

const CHEAP_MAX_PRICE = 35;

const STYLE_WORDS: Record<string, ProductStyle> = {
  modern: 'modern',
  moderne: 'modern',
  scandinavisch: 'scandinavian',
  scandinavische: 'scandinavian',
  industrieel: 'industrial',
  industriele: 'industrial',
  landelijk: 'country',
  landelijke: 'country',
  luxe: 'luxury',
  minimalistisch: 'minimal',
  minimalistische: 'minimal',
};

const COLOR_WORDS: Record<string, ProductColor> = {
  licht: 'light',
  lichte: 'light',
  naturel: 'natural',
  naturele: 'natural',
  beige: 'beige',
  bruin: 'brown',
  bruine: 'brown',
  grijs: 'grey',
  grijze: 'grey',
  donker: 'dark',
  donkere: 'dark',
  zwart: 'black',
  zwarte: 'black',
};

function searchableText(product: Product): string {
  return [
    product.name,
    product.description,
    product.material,
    product.retailer,
    SURFACE_LABELS[product.surface],
    COLOR_LABELS[product.color],
    STYLE_LABELS[product.style],
    PATTERN_LABELS[product.pattern],
    product.category === 'floor' ? 'vloer' : 'vloerkleed',
  ]
    .join(' ')
    .toLocaleLowerCase('nl-NL');
}

export function searchProducts(products: Product[], query: string): Product[] {
  const tokens = query
    .toLocaleLowerCase('nl-NL')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    return products;
  }

  const requiredColors = new Set<ProductColor>();
  const requiredStyles = new Set<ProductStyle>();
  let maxPrice: number | null = null;
  let requireFloor = false;
  let requireRug = false;
  const textTokens: string[] = [];

  for (const token of tokens) {
    if (token === 'goedkoop' || token === 'goedkope') {
      maxPrice = CHEAP_MAX_PRICE;
      continue;
    }
    if (token === 'vloerkleed' || token === 'kleed') {
      requireRug = true;
      continue;
    }
    if (token === 'vloer' || token === 'vloeren') {
      requireFloor = true;
      continue;
    }
    const color = COLOR_WORDS[token];
    if (color) {
      requiredColors.add(color);
      continue;
    }
    const style = STYLE_WORDS[token];
    if (style) {
      requiredStyles.add(style);
      continue;
    }
    if (token === 'eiken' || token === 'eik') {
      textTokens.push('eik');
      continue;
    }
    textTokens.push(token);
  }

  return products.filter((product) => {
    if (maxPrice != null && product.price > maxPrice) {
      return false;
    }
    if (requireFloor && product.category !== 'floor') {
      return false;
    }
    if (requireRug && product.category !== 'rug') {
      return false;
    }
    if (requiredColors.size > 0 && !requiredColors.has(product.color)) {
      return false;
    }
    if (requiredStyles.size > 0 && !requiredStyles.has(product.style)) {
      return false;
    }
    const haystack = searchableText(product);
    return textTokens.every((token) => haystack.includes(token));
  });
}
