import type {
  InteriorCategory,
  ProductColor,
  ProductPattern,
  ProductStyle,
  ProductSurface,
} from '@/types/product';

export const SURFACE_LABELS: Record<ProductSurface, string> = {
  laminate: 'Laminaat',
  pvc: 'PVC',
  wood: 'Hout',
  parquet: 'Parket',
  tile: 'Tegel',
  vinyl: 'Vinyl',
  carpet: 'Tapijt',
  rug: 'Vloerkleed',
};

export const COLOR_LABELS: Record<ProductColor, string> = {
  light: 'Licht',
  natural: 'Naturel',
  beige: 'Beige',
  brown: 'Bruin',
  grey: 'Grijs',
  dark: 'Donker',
  black: 'Zwart',
};

export const STYLE_LABELS: Record<ProductStyle, string> = {
  modern: 'Modern',
  scandinavian: 'Scandinavisch',
  industrial: 'Industrieel',
  country: 'Landelijk',
  luxury: 'Luxe',
  minimal: 'Minimalistisch',
};

export const PATTERN_LABELS: Record<ProductPattern, string> = {
  straight: 'Rechte planken',
  herringbone: 'Visgraat',
  chevron: 'Hongaarse punt',
  tile: 'Tegel',
  concrete: 'Betonlook',
};

export const CATEGORY_LABELS: Record<InteriorCategory, string> = {
  floor: 'Vloer',
  rug: 'Vloerkleed',
  wall: 'Muur',
  sofa: 'Bank',
  furniture: 'Meubels',
  curtain: 'Gordijnen',
  lighting: 'Verlichting',
  decoration: 'Decoratie',
};

export const SWATCH_COLORS: Record<ProductColor, string> = {
  light: '#E7D3B1',
  natural: '#C6A56A',
  beige: '#D8C4A4',
  brown: '#8D5E3C',
  grey: '#B7B2AA',
  dark: '#5A4536',
  black: '#2C2A28',
};

export function tintForColor(color: string): string {
  if (color in SWATCH_COLORS) {
    return SWATCH_COLORS[color as ProductColor];
  }
  return SWATCH_COLORS.natural;
}

export function formatPrice(price: number, currency: 'EUR' = 'EUR'): string {
  return new Intl.NumberFormat('nl-NL', { style: 'currency', currency }).format(price);
}

export function formatUpdatedAt(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'onbekende datum';
  }
  return new Intl.DateTimeFormat('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
