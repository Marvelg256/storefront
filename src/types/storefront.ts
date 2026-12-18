export type StockStatus = 'in_stock' | 'low_stock' | 'made_to_order' | 'sold_out';

export interface ProductVariant {
  id: string;
  name: string;
  options: string[];
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductImage {
  url: string;
  alt: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline?: string;
  description: string;
  price: number | null; // null represents "Price on Request"
  compareAtPrice: number | null;
  stockStatus: StockStatus;
  categoryId: string;
  categorySlug?: string;
  categoryName: string;
  images: ProductImage[];
  variants?: ProductVariant[];
  specs?: ProductSpec[];
  featured?: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl?: string;
  productCount?: number;
  colorTint?: string; // Color background tint for visual merchandising
}

export interface BusinessContact {
  phone: string;
  whatsappNumber: string;
  email?: string;
  address?: string;
  hours?: string;
}

export interface BusinessSocials {
  instagram?: string;
  x?: string;
  facebook?: string;
  website?: string;
}

export interface StorefrontSettings {
  showPrices: boolean;
  showStockStatus: boolean;
  whatsappMessageTemplate?: string;
}

export interface Tenant {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  logoText?: string;
  accentColor: string; // Dynamic primary brand color (e.g. Terracotta or Cobalt)
  accentForeground: string;
  secondaryColor?: string; // Supporting color tone (e.g. warm ochre or ice slate)
  heroHeadline?: string;
  heroSubheadline?: string;
  heroImage?: string;
  campaignBadge?: string;
  campaignTitle?: string;
  campaignDescription?: string;
  campaignImage?: string;
  currency: {
    symbol: string;
    code: string;
  };
  contact: BusinessContact;
  socials: BusinessSocials;
  settings: StorefrontSettings;
}
