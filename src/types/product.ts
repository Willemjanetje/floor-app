export const INTERIOR_CATEGORIES = [
  'floor',
  'rug',
  'wall',
  'sofa',
  'furniture',
  'curtain',
  'lighting',
  'decoration',
] as const;

export type InteriorCategory = (typeof INTERIOR_CATEGORIES)[number];

export const PRODUCT_SURFACES = [
  'laminate',
  'pvc',
  'wood',
  'parquet',
  'tile',
  'vinyl',
  'carpet',
  'rug',
] as const;

export type ProductSurface = (typeof PRODUCT_SURFACES)[number];

export const PRODUCT_COLORS = [
  'light',
  'natural',
  'beige',
  'brown',
  'grey',
  'dark',
  'black',
] as const;

export type ProductColor = (typeof PRODUCT_COLORS)[number];

export const PRODUCT_STYLES = [
  'modern',
  'scandinavian',
  'industrial',
  'country',
  'luxury',
  'minimal',
] as const;

export type ProductStyle = (typeof PRODUCT_STYLES)[number];

export const PRODUCT_PATTERNS = [
  'straight',
  'herringbone',
  'chevron',
  'tile',
  'concrete',
] as const;

export type ProductPattern = (typeof PRODUCT_PATTERNS)[number];

export type Product = {
  id: string;
  retailer: string;
  retailerId: string;
  name: string;
  description: string;
  price: number;
  currency: 'EUR';
  imageUrl: string;
  productUrl: string | null;
  category: InteriorCategory;
  surface: ProductSurface;
  material: string;
  color: ProductColor;
  style: ProductStyle;
  pattern: ProductPattern;
  dimensions?: string;
  availability: 'demo';
  updatedAt: string;
  isDemo: true;
};

export type DemoFeedItem = {
  sku: string;
  shop: string;
  title: string;
  blurb: string;
  cents: number;
  tone: ProductColor;
  look: ProductStyle;
  layout: ProductPattern;
  surface: ProductSurface;
  material: string;
  size?: string;
  refreshed: string;
};
