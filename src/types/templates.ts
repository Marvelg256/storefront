export type TemplateKey = 'editorial' | 'catalog' | 'fresh' | 'service';

export type SectionKey =
  | 'hero'
  | 'featuredCategories'
  | 'featuredProducts'
  | 'secondaryProducts'
  | 'campaign'
  | 'about'
  | 'benefits'
  | 'cta'
  | 'contact'
  | 'socialLinks';

export interface StorefrontTemplate {
  key: TemplateKey;
  version: number;
  label: string;
  description: string;
  recommendedFor: string[];
  sections: SectionKey[];
}
