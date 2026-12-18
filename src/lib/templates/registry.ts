import type { TemplateKey, StorefrontTemplate } from '@/types/templates';

export const DEFAULT_TEMPLATE_KEY: TemplateKey = 'editorial';
export const DEFAULT_TEMPLATE_VERSION = 1;

export const TEMPLATE_REGISTRY: Record<TemplateKey, StorefrontTemplate> = {
  editorial: {
    key: 'editorial',
    version: 1,
    label: 'Editorial',
    description:
      'A curated, magazine-style layout emphasizing high-resolution visual storytelling, featured merchandise, and distinct collections.',
    recommendedFor: ['Apparel', 'Lifestyle', 'Boutique Equipment', 'Design Studios'],
    sections: [
      'hero',
      'featuredCategories',
      'featuredProducts',
      'campaign',
      'secondaryProducts',
      'contact',
    ],
  },
  catalog: {
    key: 'catalog',
    version: 1,
    label: 'Catalog',
    description:
      'A product-dense layout engineered for rapid inventory scanning, instant filtering, and large merchant catalogs.',
    recommendedFor: ['Wholesale', 'Hardware', 'High-SKU Merchants'],
    sections: [
      'hero',
      'featuredCategories',
      'featuredProducts',
      'secondaryProducts',
      'contact',
    ],
  },
  fresh: {
    key: 'fresh',
    version: 1,
    label: 'Fresh',
    description:
      'A vibrant, energetic layout tailored for perishable, seasonal, or daily updated merchandise.',
    recommendedFor: ['Bakeries', 'Florists', 'Grocers', 'Daily Drops'],
    sections: ['hero', 'featuredProducts', 'benefits', 'contact'],
  },
  service: {
    key: 'service',
    version: 1,
    label: 'Service',
    description:
      'A clean booking and consultation layout highlighting offerings and direct client inquiry channels.',
    recommendedFor: ['Salons', 'Consultants', 'Tailors', 'Specialty Workshops'],
    sections: ['hero', 'about', 'benefits', 'cta', 'contact'],
  },
};

export function getTemplateMetadata(
  templateKey?: string | null,
  version?: number | null
): StorefrontTemplate {
  if (templateKey && Object.prototype.hasOwnProperty.call(TEMPLATE_REGISTRY, templateKey)) {
    const template = TEMPLATE_REGISTRY[templateKey as TemplateKey];
    if (!version || template.version === version) {
      return template;
    }
  }

  if (process.env.NODE_ENV !== 'production' && templateKey && templateKey !== DEFAULT_TEMPLATE_KEY) {
    console.warn(
      `[STOREfront Template Registry] Unknown or unsupported template "${templateKey}" (version: ${version}). Falling back to "${DEFAULT_TEMPLATE_KEY}" v${DEFAULT_TEMPLATE_VERSION}.`
    );
  }

  return TEMPLATE_REGISTRY[DEFAULT_TEMPLATE_KEY];
}
