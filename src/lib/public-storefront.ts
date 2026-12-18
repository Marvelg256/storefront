import 'server-only';

import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { Category, Product, Tenant } from '@/types/storefront';
import type { PublicStorefrontView } from '@/types/storefront-view';
import type { StorefrontContentDocument, StorefrontThemeDocument } from '@/types/storefront-content';

type BusinessRow = { id: string; slug: string; name: string; industry: string | null; lifecycle_status: string; suspended_at: string | null; content_version: number; storefronts: { publication_status: string } | { publication_status: string }[] | null; business_settings: Record<string, unknown> | Record<string, unknown>[] | null; published_revision: { template_key: string; template_version: number; content_version: number; content_document: StorefrontContentDocument; theme_document: StorefrontThemeDocument } | null };
type ImageRow = { id: string; product_id: string; storage_path: string; alt_text: string; sort_order: number; is_primary: boolean };

function first<T>(value: T | T[] | null): T | null { return Array.isArray(value) ? value[0] ?? null : value; }
function currencySymbol(code: string) { return ({ USD: '$', EUR: '€', GBP: '£', NGN: '₦', CAD: 'CA$', AUD: 'A$' } as Record<string, string>)[code] ?? code; }
const signedUrl = cache(async (path: string | null | undefined) => {
  if (!path) return '';
  const { data } = await (await createClient()).storage.from('storefront-assets').createSignedUrl(path, 3600);
  return data?.signedUrl ?? '';
});

const getLiveBusiness = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data: businessData, error } = await supabase.rpc('get_public_storefront_business', { p_slug: slug });
  if (error) { const cause = error.cause as { message?: string } | undefined; throw new Error(`Unable to load storefront: ${error.message}${cause?.message ? ` (${cause.message})` : ''}`); }
  const business = first(businessData as BusinessRow[] | null);
  if (!business) return null;
  const { data: settingsData, error: settingsError } = await supabase.rpc('get_public_storefront_settings', { p_business_id: business.id });
  if (settingsError) throw new Error(`Unable to load storefront settings: ${settingsError.message}`);
  const { data: revisionData, error: revisionError } = await supabase.rpc('get_public_storefront_revision', { p_slug: slug });
  if (revisionError) throw new Error(`Unable to load published storefront revision: ${revisionError.message}`);
  const revision = first(revisionData as BusinessRow['published_revision'][] | null);
  return { ...business, suspended_at: null, storefronts: { publication_status: 'live' }, business_settings: first(settingsData as Record<string, unknown>[] | null), published_revision: revision };
});

async function toTenant(row: BusinessRow): Promise<Tenant> {
  const settings = first(row.business_settings) ?? {};
  const get = (key: string) => settings[key] as string | null | undefined;
  return { slug: row.slug, name: row.name, tagline: get('tagline') ?? '', description: get('description') ?? '', accentColor: get('accent_color') ?? '#111111', accentForeground: get('accent_foreground') ?? '#ffffff', secondaryColor: get('secondary_color') ?? undefined, heroImage: await signedUrl(get('hero_image_path')), currency: { code: get('currency_code') ?? 'USD', symbol: currencySymbol(get('currency_code') ?? 'USD') }, contact: { phone: get('phone') ?? '', whatsappNumber: get('whatsapp_number') ?? '', email: get('public_email') ?? undefined, address: get('address') ?? undefined, hours: get('opening_hours') ?? undefined }, socials: { instagram: get('instagram_url') ?? undefined, x: get('x_url') ?? undefined, facebook: get('facebook_url') ?? undefined, website: get('website_url') ?? undefined }, settings: { showPrices: settings.show_prices !== false, showStockStatus: settings.show_stock_status !== false, whatsappMessageTemplate: get('whatsapp_message_template') ?? undefined } };
}

const getRows = cache(async (slug: string) => {
  const business = await getLiveBusiness(slug);
  if (!business) return null;
  const supabase = await createClient();
  const [categories, products] = await Promise.all([
    supabase.from('categories').select('id, slug, name, description, image_path, sort_order, is_visible').eq('business_id', business.id).eq('is_visible', true).order('sort_order'),
    supabase.from('products').select('id, slug, name, tagline, description, price, compare_at_price, currency_code, stock_status, is_visible, is_featured, category_id, categories!inner(name, slug)').eq('business_id', business.id).eq('is_visible', true).is('deleted_at', null).order('sort_order'),
  ]);
  if (categories.error || products.error) throw new Error(categories.error?.message ?? products.error?.message ?? 'Unable to load storefront catalog.');
  const productIds = (products.data ?? []).map((product) => product.id);
  const { data: images, error: imagesError } = productIds.length ? await supabase.from('product_images').select('id, product_id, storage_path, alt_text, sort_order, is_primary').in('product_id', productIds).order('sort_order') : { data: [], error: null };
  if (imagesError) throw new Error(imagesError.message);
  const imageRows = (images ?? []) as ImageRow[];
  const imageUrls = await Promise.all(imageRows.map(async (image) => [image.id, await signedUrl(image.storage_path)] as const));
  const urls = new Map(imageUrls);
  return { business, categories: categories.data ?? [], products: products.data ?? [], images: imageRows, urls };
});

export function publicViewToTenant(view: PublicStorefrontView): Tenant {
  return {
    slug: view.business.slug,
    name: view.business.name,
    tagline: view.business.tagline,
    description: view.business.description,
    logoText: view.theme.logoText,
    accentColor: view.theme.accentColor,
    accentForeground: view.theme.accentForeground,
    secondaryColor: view.theme.secondaryColor,
    heroHeadline: view.content.heroHeadline,
    heroSubheadline: view.content.heroSubheadline,
    heroImage: view.theme.heroImage,
    campaignBadge: view.content.campaignBadge,
    campaignTitle: view.content.campaignTitle,
    campaignDescription: view.content.campaignDescription,
    campaignImage: view.content.campaignImage,
    currency: view.settings.currency,
    contact: {
      phone: view.contact.phone ?? '',
      whatsappNumber: view.contact.whatsappNumber ?? '',
      email: view.contact.email,
      address: view.contact.address,
      hours: view.contact.hours,
    },
    socials: view.contact.socials,
    settings: {
      showPrices: view.settings.showPrices,
      showStockStatus: view.settings.showStockStatus,
      whatsappMessageTemplate: view.content.whatsappMessageTemplate,
    },
  };
}

async function toPublicStorefrontView(rows: NonNullable<Awaited<ReturnType<typeof getRows>>>): Promise<PublicStorefrontView> {
  const settings = (first(rows.business.business_settings) ?? {}) as Record<string, unknown>;
  const revisionContent = rows.business.published_revision?.content_document ?? {};
  const revisionTheme = rows.business.published_revision?.theme_document ?? {};
  const get = (key: string) => settings[key] as string | null | undefined;

  const categories: Category[] = await Promise.all(
    rows.categories.map(async (category) => ({
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description ?? '',
      imageUrl: await signedUrl(category.image_path),
      productCount: rows.products.filter((product) => product.category_id === category.id).length,
    }))
  );

  const products: Product[] = await Promise.all(
    rows.products.map(async (product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      tagline: product.tagline ?? undefined,
      description: product.description ?? '',
      price: product.price === null ? null : Number(product.price),
      compareAtPrice: product.compare_at_price === null ? null : Number(product.compare_at_price),
      stockStatus: product.stock_status as Product['stockStatus'],
      categoryId: product.category_id,
      categorySlug: first(product.categories)?.slug ?? undefined,
      categoryName: first(product.categories)?.name ?? '',
      images: await Promise.all(
        rows.images
          .filter((image) => image.product_id === product.id)
          .map(async (image) => ({ url: rows.urls.get(image.id) ?? '', alt: image.alt_text }))
      ),
      featured: product.is_featured,
    }))
  );

  const currencyCode = get('currency_code') ?? 'USD';

  return {
    business: {
      id: rows.business.id,
      name: rows.business.name,
      slug: rows.business.slug,
      industry: rows.business.industry,
      description: revisionContent.description ?? get('description') ?? '',
      tagline: revisionContent.tagline ?? get('tagline') ?? '',
    },
    template: (rows.business.published_revision?.template_key ?? 'editorial') as PublicStorefrontView['template'],
    templateVersion: rows.business.published_revision?.template_version ?? 1,
    content: {
      heroHeadline: revisionContent.heroHeadline,
      heroSubheadline: revisionContent.heroSubheadline,
      campaignBadge: revisionContent.campaignBadge,
      campaignTitle: revisionContent.campaignTitle,
      campaignDescription: revisionContent.campaignDescription,
      campaignImage: await signedUrl(revisionContent.campaignImagePath),
      aboutStory: revisionContent.aboutStory,
      benefits: revisionContent.benefits,
      ctaLabel: revisionContent.ctaLabel,
      whatsappMessageTemplate: revisionContent.whatsappMessageTemplate ?? get('whatsapp_message_template') ?? undefined,
    },
    theme: {
      accentColor: revisionTheme.accentColor ?? get('accent_color') ?? '#111111',
      accentForeground: revisionTheme.accentForeground ?? get('accent_foreground') ?? '#ffffff',
      secondaryColor: revisionTheme.secondaryColor ?? get('secondary_color') ?? undefined,
      heroImage: await signedUrl(revisionTheme.heroImagePath ?? get('hero_image_path')),
      logoUrl: await signedUrl(revisionTheme.logoPath ?? get('logo_path')),
    },
    categories,
    products,
    contact: {
      phone: get('phone') ?? undefined,
      whatsappNumber: get('whatsapp_number') ?? undefined,
      email: get('public_email') ?? undefined,
      address: get('address') ?? undefined,
      hours: get('opening_hours') ?? undefined,
      socials: {
        instagram: get('instagram_url') ?? undefined,
        x: get('x_url') ?? undefined,
        facebook: get('facebook_url') ?? undefined,
        website: get('website_url') ?? undefined,
      },
    },
    settings: {
      showPrices: settings.show_prices !== false,
      showStockStatus: settings.show_stock_status !== false,
      currency: {
        code: currencyCode,
        symbol: currencySymbol(currencyCode),
      },
    },
  };
}

export const getPublicStorefrontView = cache(async (slug: string): Promise<PublicStorefrontView | null> => {
  const rows = await getRows(slug);
  if (!rows) return null;
  return toPublicStorefrontView(rows);
});

export const getPublicTenant = cache(async (slug: string) => { const business = await getLiveBusiness(slug); return business ? toTenant(business) : null; });

export const getPublicCategories = cache(async (slug: string): Promise<Category[]> => { const rows = await getRows(slug); if (!rows) return []; return Promise.all(rows.categories.map(async (category) => ({ id: category.id, slug: category.slug, name: category.name, description: category.description ?? '', imageUrl: await signedUrl(category.image_path), productCount: rows.products.filter((product) => product.category_id === category.id).length })));
});

export const getPublicProducts = cache(async (slug: string): Promise<Product[]> => { const rows = await getRows(slug); if (!rows) return []; return Promise.all(rows.products.map(async (product) => ({ id: product.id, slug: product.slug, name: product.name, tagline: product.tagline ?? undefined, description: product.description ?? '', price: product.price === null ? null : Number(product.price), compareAtPrice: product.compare_at_price === null ? null : Number(product.compare_at_price), stockStatus: product.stock_status as Product['stockStatus'], categoryId: product.category_id, categorySlug: (first(product.categories)?.slug ?? undefined), categoryName: (first(product.categories)?.name ?? ''), images: await Promise.all(rows.images.filter((image) => image.product_id === product.id).map(async (image) => ({ url: rows.urls.get(image.id) ?? '', alt: image.alt_text }))), featured: product.is_featured })));
});

export const getPublicCategory = cache(async (slug: string, categorySlug: string) => { const categories = await getPublicCategories(slug); return categories.find((category) => category.slug === categorySlug || category.id === categorySlug) ?? null; });
export const getPublicProduct = cache(async (slug: string, productSlug: string) => { const products = await getPublicProducts(slug); return products.find((product) => product.slug === productSlug || product.id === productSlug) ?? null; });
