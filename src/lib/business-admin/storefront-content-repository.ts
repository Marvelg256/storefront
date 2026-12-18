import 'server-only';

import { requireBusinessAdmin } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';
import { getSignedAssetUrls } from '@/lib/business-admin/repository';
import type { StorefrontContentDocument, StorefrontRevisionRecord, OnboardingAnswers } from '@/types/storefront-content';
import type { PublicStorefrontView } from '@/types/storefront-view';
import type { Category, Product } from '@/types/storefront';
import type { BusinessSummary, BusinessSettings } from '@/lib/business-admin/repository';
import { validateStorefrontContentDocument } from '@/lib/templates/validation';

function currencySymbol(code: string) {
  return ({ USD: '$', EUR: '€', GBP: '£', NGN: '₦', CAD: 'CA$', AUD: 'A$' } as Record<string, string>)[code] ?? code;
}

export async function getStorefrontContent(businessId: string) {
  await requireBusinessAdmin(businessId);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('storefront_content')
    .select('business_id, draft_content, onboarding_answers, schema_version, created_at, updated_at')
    .eq('business_id', businessId)
    .maybeSingle();

  if (error) throw new Error(`Unable to load storefront content: ${error.message}`);

  if (!data) {
    // Row might not exist yet if business was provisioned before migration or content row wasn't initialized.
    const { data: newRow, error: insertError } = await supabase
      .from('storefront_content')
      .insert({
        business_id: businessId,
        draft_content: {},
        onboarding_answers: {},
      })
      .select('business_id, draft_content, onboarding_answers, schema_version, created_at, updated_at')
      .single();

    if (insertError) throw new Error(`Unable to initialize storefront content: ${insertError.message}`);
    return newRow;
  }

  return data;
}

export async function saveStorefrontDraftContent(
  businessId: string,
  draftContent: StorefrontContentDocument,
  onboardingAnswers?: Record<string, unknown>,
) {
  await requireBusinessAdmin(businessId);
  const supabase = await createClient();
  validateStorefrontContentDocument(draftContent);
  if (onboardingAnswers !== undefined && (typeof onboardingAnswers !== 'object' || onboardingAnswers === null || Array.isArray(onboardingAnswers))) {
    throw new Error('Onboarding answers must be an object.');
  }

  const { data, error } = await supabase.rpc('save_storefront_draft', {
    p_business_id: businessId,
    p_draft_content: draftContent,
    p_onboarding_answers: onboardingAnswers ?? null,
  });

  if (error) throw new Error(`Unable to save storefront content: ${error.message}`);
  return data;
}

export async function getStorefrontRevisions(businessId: string): Promise<StorefrontRevisionRecord[]> {
  await requireBusinessAdmin(businessId);
  const { data, error } = await (await createClient())
    .from('storefront_revisions')
    .select('id, business_id, content_version, template_key, template_version, content_document, theme_document, created_by, created_at')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Unable to load storefront revisions: ${error.message}`);
  return (data ?? []) as StorefrontRevisionRecord[];
}

export async function getPublishedStorefrontRevision(businessId: string): Promise<StorefrontRevisionRecord | null> {
  await requireBusinessAdmin(businessId);
  const { data, error } = await (await createClient())
    .from('storefronts')
    .select('published_revision_id')
    .eq('business_id', businessId)
    .single();
  if (error) throw new Error(`Unable to load storefront publication: ${error.message}`);
  if (!data.published_revision_id) return null;
  const { data: revision, error: revisionError } = await (await createClient())
    .from('storefront_revisions')
    .select('id, business_id, content_version, template_key, template_version, content_document, theme_document, created_by, created_at')
    .eq('id', data.published_revision_id)
    .single();
  if (revisionError) throw new Error(`Unable to load published storefront revision: ${revisionError.message}`);
  return revision as StorefrontRevisionRecord;
}

export interface StorefrontPreviewData {
  view: PublicStorefrontView;
  business: BusinessSummary;
  settings: BusinessSettings;
  draftContent: StorefrontContentDocument;
  onboardingAnswers: OnboardingAnswers;
  lifecycleStatus: string;
  changeRequest?: string;
  templateKey: string;
  templateVersion: number;
}

export async function getStorefrontPreviewView(businessId: string): Promise<StorefrontPreviewData> {
  await requireBusinessAdmin(businessId);
  const supabase = await createClient();

  const [businessRes, settingsRes, contentRes, categoriesRes, productsRes, approvalsRes] = await Promise.all([
    supabase.from('businesses').select('id, name, slug, industry, lifecycle_status, content_version').eq('id', businessId).single(),
    supabase.from('business_settings').select('*').eq('business_id', businessId).single(),
    getStorefrontContent(businessId),
    supabase.from('categories').select('id, business_id, slug, name, description, image_path, sort_order, is_visible').eq('business_id', businessId).order('sort_order'),
    supabase.from('products').select('id, business_id, category_id, slug, name, tagline, description, price, compare_at_price, currency_code, stock_status, is_visible, is_featured, sort_order, deleted_at, categories(name, slug)').eq('business_id', businessId).is('deleted_at', null).order('sort_order'),
    supabase.from('approval_submissions').select('id, status, change_request').eq('business_id', businessId).order('submitted_at', { ascending: false }).limit(1),
  ]);

  if (businessRes.error) throw new Error(businessRes.error.message);
  if (settingsRes.error) throw new Error(settingsRes.error.message);
  if (categoriesRes.error) throw new Error(categoriesRes.error.message);
  if (productsRes.error) throw new Error(productsRes.error.message);

  const business = businessRes.data as BusinessSummary;
  const settings = settingsRes.data as BusinessSettings;
  const draftContent = (contentRes.draft_content ?? {}) as StorefrontContentDocument;
  const onboardingAnswers = (contentRes.onboarding_answers ?? {}) as OnboardingAnswers;
  const changeRequest = approvalsRes.data?.[0]?.change_request ?? undefined;

  const rawProducts = productsRes.data ?? [];
  const rawCategories = categoriesRes.data ?? [];

  const productIds = rawProducts.map((p) => p.id);
  const { data: images } = productIds.length
    ? await supabase.from('product_images').select('id, product_id, storage_path, alt_text, sort_order, is_primary').in('product_id', productIds).order('sort_order')
    : { data: [] };

  const imageRows = images ?? [];
  const assetPaths = [...new Set([
    ...imageRows.map((img) => img.storage_path),
    ...rawCategories.map((category) => category.image_path),
    draftContent.campaignImagePath,
    settings.hero_image_path,
    settings.logo_path,
  ].filter((path): path is string => Boolean(path)))];
  const assetUrls = await getSignedAssetUrls(businessId, assetPaths);
  const imageMap = new Map(imageRows.map((img) => [img.id, assetUrls[img.storage_path] ?? '']));

  const categories: Category[] = await Promise.all(
    rawCategories.map(async (c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description ?? '',
       imageUrl: c.image_path ? assetUrls[c.image_path] ?? '' : '',
      productCount: rawProducts.filter((p) => p.category_id === c.id).length,
    }))
  );

  const products: Product[] = await Promise.all(
    rawProducts.map(async (p) => {
      const cat = Array.isArray(p.categories) ? p.categories[0] : p.categories;
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        tagline: p.tagline ?? undefined,
        description: p.description ?? '',
        price: p.price === null ? null : Number(p.price),
        compareAtPrice: p.compare_at_price === null ? null : Number(p.compare_at_price),
        stockStatus: p.stock_status as Product['stockStatus'],
        categoryId: p.category_id,
        categorySlug: cat?.slug,
        categoryName: cat?.name ?? '',
        images: await Promise.all(
          imageRows
            .filter((img) => img.product_id === p.id)
            .map(async (img) => ({ url: imageMap.get(img.id) ?? '', alt: img.alt_text }))
        ),
        featured: p.is_featured,
      };
    })
  );

  const templateKey = draftContent.templateKey || 'editorial';
  const templateVersion = draftContent.templateVersion || 1;
  const currencyCode = settings.currency_code || 'USD';

  const view: PublicStorefrontView = {
    business: {
      id: business.id,
      name: business.name,
      slug: business.slug,
      industry: business.industry,
      description: draftContent.description ?? settings.description ?? '',
      tagline: draftContent.tagline ?? settings.tagline ?? '',
    },
    template: templateKey as PublicStorefrontView['template'],
    templateVersion,
    content: {
      heroHeadline: draftContent.heroHeadline,
      heroSubheadline: draftContent.heroSubheadline,
      campaignBadge: draftContent.campaignBadge,
      campaignTitle: draftContent.campaignTitle,
      campaignDescription: draftContent.campaignDescription,
       campaignImage: draftContent.campaignImagePath ? assetUrls[draftContent.campaignImagePath] ?? '' : '',
      aboutStory: draftContent.aboutStory,
      benefits: draftContent.benefits,
      ctaLabel: draftContent.ctaLabel,
      whatsappMessageTemplate: draftContent.whatsappMessageTemplate ?? settings.whatsapp_message_template ?? undefined,
    },
    theme: {
      accentColor: settings.accent_color ?? '#111111',
      accentForeground: settings.accent_foreground ?? '#ffffff',
      secondaryColor: settings.secondary_color ?? undefined,
      heroImage: settings.hero_image_path ? assetUrls[settings.hero_image_path] ?? '' : '',
      logoUrl: settings.logo_path ? assetUrls[settings.logo_path] ?? '' : '',
    },
    categories,
    products,
    contact: {
      phone: settings.phone ?? undefined,
      whatsappNumber: settings.whatsapp_number ?? undefined,
      email: settings.public_email ?? undefined,
      address: settings.address ?? undefined,
      hours: settings.opening_hours ?? undefined,
      socials: {
        instagram: settings.instagram_url ?? undefined,
        x: settings.x_url ?? undefined,
        facebook: settings.facebook_url ?? undefined,
        website: settings.website_url ?? undefined,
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

  return {
    view,
    business,
    settings,
    draftContent,
    onboardingAnswers,
    lifecycleStatus: business.lifecycle_status,
    changeRequest,
    templateKey,
    templateVersion,
  };
}
