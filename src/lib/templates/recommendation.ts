import type { TemplateKey } from '@/types/templates';
import type { StorefrontContentDocument, OnboardingAnswers } from '@/types/storefront-content';

export interface TemplateRecommendation {
  recommendedKey: TemplateKey;
  reason: string;
}

export function recommendTemplate(
  industry: string | null | undefined,
  answers?: OnboardingAnswers | null
): TemplateRecommendation {
  const ind = (industry || '').toLowerCase().trim();
  const bType = (answers?.businessType || '').toLowerCase().trim();
  const pType = (answers?.productType || '').toLowerCase().trim();

  // Fresh: Bakery, food, drink, perishable, florist
  if (
    ind.includes('food') ||
    ind.includes('bakery') ||
    ind.includes('drink') ||
    ind.includes('beverage') ||
    ind.includes('flor') ||
    bType.includes('food') ||
    bType.includes('bakery') ||
    bType.includes('restaurant') ||
    pType.includes('fresh') ||
    pType.includes('perishable')
  ) {
    return {
      recommendedKey: 'fresh',
      reason: 'Designed for bakeries, food, florists, and merchants where freshness and seasonal offerings take center stage.',
    };
  }

  // Service: Services, salon, beauty, repair, photography, tailoring, consulting
  if (
    ind.includes('service') ||
    ind.includes('salon') ||
    ind.includes('beauty') ||
    ind.includes('consult') ||
    ind.includes('photo') ||
    ind.includes('repair') ||
    bType.includes('service') ||
    pType.includes('service') ||
    pType.includes('appointment')
  ) {
    return {
      recommendedKey: 'service',
      reason: 'Structured for service providers, salons, and specialty studios offering consultations and bookings.',
    };
  }

  // Catalog: Wholesale, hardware, tools, electronics, high-SKU inventory
  if (
    ind.includes('hardware') ||
    ind.includes('tool') ||
    ind.includes('electronic') ||
    ind.includes('wholesale') ||
    ind.includes('industrial') ||
    bType.includes('hardware') ||
    bType.includes('wholesale') ||
    pType.includes('large catalog')
  ) {
    return {
      recommendedKey: 'catalog',
      reason: 'Optimized for high-inventory catalogs, rapid filtering, and product-dense merchandising.',
    };
  }

  // Editorial: Fashion, apparel, lifestyle, design, boutique, default
  return {
    recommendedKey: 'editorial',
    reason: 'Ideal for curated merchandise, boutique equipment, and editorial brand storytelling.',
  };
}

export function mapOnboardingToDraftContent(
  answers: OnboardingAnswers,
  existingBusiness: { name: string; tagline?: string; description?: string },
  existingDraft: Partial<StorefrontContentDocument> = {}
): StorefrontContentDocument {
  const businessName = existingBusiness.name || 'Our Store';

  // Hero Headline: prefer existing draft, fallback to business tagline or name
  const heroHeadline =
    existingDraft.heroHeadline?.trim() ||
    existingBusiness.tagline?.trim() ||
    businessName;

  // Hero Subheadline: prefer existing draft, fallback to description or audience-scoped note
  let heroSubheadline =
    existingDraft.heroSubheadline?.trim() ||
    existingBusiness.description?.trim();

  if (!heroSubheadline && answers.targetAudience?.trim()) {
    heroSubheadline = `Curated especially for ${answers.targetAudience.toLowerCase().trim()}.`;
  }

  // Benefits / Why Choose Us: use existing or onboarding highlights
  let benefits = existingDraft.benefits?.filter(Boolean) ?? [];
  if (benefits.length === 0 && answers.valueHighlights && answers.valueHighlights.length > 0) {
    benefits = answers.valueHighlights.filter(Boolean);
  }
  // Never present unverified marketing claims as facts. Empty benefits remain
  // empty until the merchant supplies or explicitly accepts wording.

  // CTA Label based on merchant's primary intended customer action
  let ctaLabel = existingDraft.ctaLabel?.trim();
  if (!ctaLabel) {
    switch (answers.primaryCustomerAction) {
      case 'order_whatsapp':
        ctaLabel = 'Order on WhatsApp';
        break;
      case 'browse_catalog':
        ctaLabel = 'Browse Catalog';
        break;
      case 'contact_us':
        ctaLabel = 'Contact Us';
        break;
      case 'visit_store':
        ctaLabel = 'Visit Store';
        break;
      default:
        ctaLabel = 'Order on WhatsApp';
        break;
    }
  }

  // Brand Campaign Philosophy
  const campaignTitle = existingDraft.campaignTitle?.trim() || existingBusiness.tagline?.trim();

  const campaignDescription =
    existingDraft.campaignDescription?.trim() ||
    existingBusiness.description?.trim();

  return {
    ...existingDraft,
    heroHeadline,
    heroSubheadline,
    benefits,
    ctaLabel,
    campaignTitle,
    campaignDescription,
    aboutStory:
      existingDraft.aboutStory?.trim() ||
      (existingBusiness.description?.trim()
        ? `${businessName} was founded with a simple commitment: ${existingBusiness.description.trim()}`
        : undefined),
  };
}
