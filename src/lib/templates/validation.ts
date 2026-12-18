import { TEMPLATE_REGISTRY } from '@/lib/templates/registry';
import type { StorefrontContentDocument } from '@/types/storefront-content';

const MAX = {
  tagline: 160,
  description: 4000,
  short: 240,
  long: 4000,
  benefitsItem: 240,
  id: 80,
};

const CONTENT_KEYS = new Set([
  'templateKey', 'templateVersion', 'tagline', 'description', 'heroHeadline',
  'heroSubheadline', 'campaignBadge', 'campaignTitle', 'campaignDescription',
  'campaignImagePath', 'aboutStory', 'benefits', 'ctaLabel',
  'whatsappMessageTemplate', 'featuredCategoryIds', 'featuredProductIds',
]);

function assertString(value: unknown, field: string, max: number) {
  if (value !== undefined && value !== null && (typeof value !== 'string' || value.length > max)) {
    throw new Error(`${field} must be a string of ${max} characters or fewer.`);
  }
}

function assertStringArray(value: unknown, field: string, maxItems: number, maxLength: number) {
  if (value === undefined || value === null) return;
  if (!Array.isArray(value) || value.length > maxItems || value.some((item) => typeof item !== 'string' || item.length > maxLength)) {
    throw new Error(`${field} contains invalid or excessive values.`);
  }
}

export function validateStorefrontContentDocument(input: StorefrontContentDocument): StorefrontContentDocument {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Storefront content must be an object.');
  }

  for (const key of Object.keys(input as object)) {
    if (!CONTENT_KEYS.has(key)) throw new Error(`Unsupported storefront content field: ${key}`);
  }

  const value = input as Record<string, unknown>;
  const templateKey = value.templateKey;
  const templateVersion = value.templateVersion;

  if (templateKey !== undefined && (typeof templateKey !== 'string' || !Object.prototype.hasOwnProperty.call(TEMPLATE_REGISTRY, templateKey))) {
    throw new Error('Unsupported storefront template.');
  }
  if (templateVersion !== undefined && (typeof templateVersion !== 'number' || !Number.isInteger(templateVersion) || templateVersion < 1)) {
    throw new Error('Storefront template version must be a positive integer.');
  }
  if (typeof templateKey === 'string' && templateVersion !== undefined && TEMPLATE_REGISTRY[templateKey as keyof typeof TEMPLATE_REGISTRY].version !== templateVersion) {
    throw new Error('Unsupported storefront template version.');
  }

  for (const field of ['tagline', 'heroHeadline', 'heroSubheadline', 'campaignBadge', 'campaignTitle', 'ctaLabel']) {
    assertString(value[field], field, MAX.short);
  }
  for (const field of ['description', 'campaignDescription', 'aboutStory', 'whatsappMessageTemplate']) {
    assertString(value[field], field, MAX.long);
  }
  assertString(value.campaignImagePath, 'campaignImagePath', MAX.id);
  assertStringArray(value.benefits, 'benefits', 8, MAX.benefitsItem);
  assertStringArray(value.featuredCategoryIds, 'featuredCategoryIds', 50, MAX.id);
  assertStringArray(value.featuredProductIds, 'featuredProductIds', 50, MAX.id);

  return input;
}
