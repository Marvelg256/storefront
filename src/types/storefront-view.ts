import type { Category, Product, BusinessSocials } from '@/types/storefront';
import type { TemplateKey } from '@/types/templates';

export interface PublicBusiness {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  description: string;
  tagline: string;
}

export interface PublicTheme {
  accentColor: string;
  accentForeground: string;
  secondaryColor?: string;
  heroImage?: string;
  logoUrl?: string;
  logoText?: string;
}

export interface StorefrontContent {
  heroHeadline?: string;
  heroSubheadline?: string;
  campaignBadge?: string;
  campaignTitle?: string;
  campaignDescription?: string;
  campaignImage?: string;
  aboutStory?: string;
  benefits?: string[];
  ctaLabel?: string;
  whatsappMessageTemplate?: string;
}

export interface PublicContact {
  phone?: string;
  whatsappNumber?: string;
  email?: string;
  address?: string;
  hours?: string;
  socials: BusinessSocials;
}

export interface PublicSettings {
  showPrices: boolean;
  showStockStatus: boolean;
  currency: {
    code: string;
    symbol: string;
  };
}

export interface PublicStorefrontView {
  business: PublicBusiness;
  template: TemplateKey;
  templateVersion: number;
  content: StorefrontContent;
  theme: PublicTheme;
  categories: Category[];
  products: Product[];
  contact: PublicContact;
  settings: PublicSettings;
}
