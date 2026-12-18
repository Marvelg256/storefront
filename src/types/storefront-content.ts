import type { TemplateKey } from '@/types/templates';

/** Persisted merchant-authored content. It is intentionally not a page-builder schema. */
export interface StorefrontContentDocument {
  templateKey?: TemplateKey;
  templateVersion?: number;
  tagline?: string;
  description?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  campaignBadge?: string;
  campaignTitle?: string;
  campaignDescription?: string;
  campaignImagePath?: string;
  aboutStory?: string;
  benefits?: string[];
  ctaLabel?: string;
  whatsappMessageTemplate?: string;
  featuredCategoryIds?: string[];
  featuredProductIds?: string[];
}

export interface StorefrontThemeDocument {
  accentColor?: string;
  accentForeground?: string;
  secondaryColor?: string;
  logoPath?: string;
  heroImagePath?: string;
}

export interface StorefrontRevisionRecord {
  id: string;
  business_id: string;
  content_version: number;
  template_key: TemplateKey;
  template_version: number;
  content_document: StorefrontContentDocument;
  theme_document: StorefrontThemeDocument;
  created_by: string;
  created_at: string;
}

export interface OnboardingAnswers {
  businessType?: string;
  productType?: string;
  targetAudience?: string;
  valueHighlights?: string[];
  primaryCustomerAction?: string;
  completedAt?: string;
}
