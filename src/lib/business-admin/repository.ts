import 'server-only';

import { cache } from 'react';
import { requireBusinessAdmin, requireUser } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';
import { perfSpan } from '@/lib/perf/server';

export type BusinessSummary = {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  lifecycle_status: string;
  content_version: number;
};

export type BusinessSettings = {
  business_id: string;
  tagline: string | null;
  description: string | null;
  logo_path: string | null;
  hero_image_path: string | null;
  accent_color: string | null;
  accent_foreground: string | null;
  secondary_color: string | null;
  currency_code: string;
  phone: string | null;
  whatsapp_number: string | null;
  public_email: string | null;
  address: string | null;
  opening_hours: string | null;
  whatsapp_message_template: string | null;
  instagram_url: string | null;
  x_url: string | null;
  facebook_url: string | null;
  website_url: string | null;
  show_prices: boolean;
  show_stock_status: boolean;
};

export type CategoryRecord = {
  id: string;
  business_id: string;
  slug: string;
  name: string;
  description: string | null;
  image_path: string | null;
  sort_order: number;
  is_visible: boolean;
};

export type ProductRecord = {
  id: string;
  business_id: string;
  category_id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  price: number | null;
  compare_at_price: number | null;
  currency_code: string;
  stock_status: string;
  is_visible: boolean;
  is_featured: boolean;
  sort_order: number;
  deleted_at: string | null;
};

export type ProductImageRecord = {
  id: string;
  business_id: string;
  product_id: string;
  storage_path: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
  byte_size?: number | null;
  mime_type?: string | null;
  width?: number | null;
  height?: number | null;
};

export type ApprovalRecord = {
  id: string;
  status: string;
  content_version: number;
  submitted_at: string;
  review_notes: string | null;
  change_request: string | null;
};

export function normalizeSlug(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function first<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

export async function listAuthorizedBusinesses() {
  return perfSpan('dashboard.authorized_businesses', async () => {
    const { user } = await requireUser('/dashboard');
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('business_members')
      .select('business_id, businesses(id, name, slug, industry, lifecycle_status, content_version)')
      .eq('user_id', user.id)
      .eq('status', 'active');
    if (error) throw new Error(`Unable to load businesses: ${error.message}`);
    return (data ?? []).map((row) => first(row.businesses)).filter(Boolean) as BusinessSummary[];
  });
}

export const getBusinessWorkspace = cache(async function getBusinessWorkspace(businessId: string) {
  return perfSpan('dashboard.workspace', async () => {
    await requireBusinessAdmin(businessId);
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('get_business_workspace', { p_business_id: businessId });
    if (error) throw new Error(`Unable to load business workspace: ${error.message}`);
    const workspace = data as {
      business: BusinessSummary;
      settings: BusinessSettings;
      storefront: { publication_status: string; published_content_version: number | null; published_at: string | null } | null;
      categories: CategoryRecord[];
      products: ProductRecord[];
      images: ProductImageRecord[];
      approvals: ApprovalRecord[];
    };
    return {
      business: workspace.business,
      settings: workspace.settings,
      storefront: workspace.storefront,
      categories: workspace.categories,
      products: workspace.products,
      images: workspace.images,
      approvals: workspace.approvals,
    };
  });
});

export async function getBusinessSettings(businessId: string) {
  await requireBusinessAdmin(businessId);
  const { data, error } = await (await createClient()).from('business_settings').select('*').eq('business_id', businessId).single();
  if (error) throw new Error(error.message);
  return data as BusinessSettings;
}

export async function listCategories(businessId: string) {
  await requireBusinessAdmin(businessId);
  const { data, error } = await (await createClient()).from('categories').select('*').eq('business_id', businessId).order('sort_order');
  if (error) throw new Error(error.message);
  return (data ?? []) as CategoryRecord[];
}

export async function listProducts(businessId: string, includeDeleted = false) {
  await requireBusinessAdmin(businessId);
  let query = (await createClient()).from('products').select('*').eq('business_id', businessId).order('sort_order');
  if (!includeDeleted) {
    query = query.is('deleted_at', null);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as ProductRecord[];
}

export async function listProductImages(businessId: string) {
  await requireBusinessAdmin(businessId);
  const { data, error } = await (await createClient())
    .from('product_images')
    .select('id, business_id, product_id, storage_path, alt_text, sort_order, is_primary, byte_size, mime_type, width, height')
    .eq('business_id', businessId)
    .order('sort_order');
  if (error) throw new Error(error.message);
  return (data ?? []) as ProductImageRecord[];
}

export type AdminNotificationRecord = {
  id: string;
  type: string;
  message: string;
  read_at: string | null;
  created_at: string;
  business_id: string | null;
};

export async function getBusinessAdminNotifications(businessId: string): Promise<AdminNotificationRecord[]> {
  return perfSpan('dashboard.notifications', async () => {
    const { user } = await requireBusinessAdmin(businessId);
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('notifications')
      .select('id, type, message, read_at, created_at, business_id')
      .eq('recipient_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20);
    if (error) return [];
    return (data ?? []) as AdminNotificationRecord[];
  });
}

export async function getSignedAssetUrl(path: string) {
  const businessId = path.match(/^businesses\/([0-9a-f-]{36})\//i)?.[1];
  if (!businessId) return null;
  await requireBusinessAdmin(businessId);
  const { data, error } = await (await createClient()).storage.from('storefront-assets').createSignedUrl(path, 3600);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

export async function getSignedAssetUrls(businessId: string, paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  await requireBusinessAdmin(businessId);
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from('storefront-assets').createSignedUrls(paths, 3600);
  if (error || !data) return {};
  const map: Record<string, string> = {};
  for (const item of data) {
    if (item.path && item.signedUrl) {
      map[item.path] = item.signedUrl;
    }
  }
  return map;
}
