export const MEDIA_BUCKET = 'storefront-assets';
export const BUSINESS_MEDIA_QUOTA_BYTES = 100 * 1024 * 1024;

export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type SupportedImageMimeType = (typeof IMAGE_MIME_TYPES)[number];

export const IMAGE_LIMITS = {
  product: { maxBytes: 2 * 1024 * 1024, maxDimension: 2400 },
  logo: { maxBytes: 1 * 1024 * 1024, maxDimension: 1600 },
  hero: { maxBytes: 3 * 1024 * 1024, maxDimension: 2400 },
} as const;

export type ImageUploadKind = keyof typeof IMAGE_LIMITS;
