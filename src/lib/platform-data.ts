import { requirePlatformOwner } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';
import type { PlatformBusiness, PlatformEvent, PlatformNotification as PlatformNotificationRecord } from '@/types/platform';
import { cache } from 'react';
import { perfSpan } from '@/lib/perf/server';

interface BusinessRow {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  lifecycle_status: PlatformBusiness['status'];
  created_at: string;
  updated_at: string;
  suspended_at: string | null;
  storefronts: { publication_status: 'unpublished' | 'live'; template_key: string } | { publication_status: 'unpublished' | 'live'; template_key: string }[] | null;
  business_settings: { phone: string | null; whatsapp_number: string | null } | { phone: string | null; whatsapp_number: string | null }[] | null;
  business_members: Array<{
    status: string;
    profiles: { display_name: string | null } | { display_name: string | null }[] | null;
  }>;
}

function first<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] || null : value;
}

function toPlatformBusiness(row: BusinessRow): PlatformBusiness {
  const admin = row.business_members.find((member) => member.status === 'active' || member.status === 'invited');
  const profile = admin ? first(admin.profiles) : null;
  const storefront = first(row.storefronts);
  const settings = first(row.business_settings);

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    ownerName: profile?.display_name || 'Unassigned admin',
    ownerEmail: '',
    contact: {
      phone: settings?.phone || undefined,
      whatsappNumber: settings?.whatsapp_number || undefined,
    },
    industry: row.industry || 'Other',
    status: row.lifecycle_status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    storefrontAvailability: row.lifecycle_status === 'approved' && !row.suspended_at && storefront?.publication_status === 'live',
  };
}

const getBusinessRows = cache(async () => {
  return perfSpan('platform.business_directory', async () => {
    await requirePlatformOwner('/platform/businesses');
    const supabase = await createClient();
    const { data, error } = await supabase
    .from('businesses')
    .select(`
      id,
      name,
      slug,
      industry,
      lifecycle_status,
      created_at,
      updated_at,
      suspended_at,
      storefronts (publication_status, template_key),
      business_settings (phone, whatsapp_number),
      business_members (status, profiles!business_members_user_id_fkey (display_name))
    `)
    .order('created_at', { ascending: false });

    if (error) throw new Error(`Unable to load platform businesses: ${error.message}`);
    return (data || []) as unknown as BusinessRow[];
  });
});

export const getBusinesses = cache(async () => {
  return (await getBusinessRows()).map(toPlatformBusiness);
});

export async function getBusiness(id: string) {
  await requirePlatformOwner(`/platform/businesses/${id}`);
  const { data, error } = await (await createClient())
    .from('businesses')
    .select(`
      id,
      name,
      slug,
      industry,
      lifecycle_status,
      created_at,
      updated_at,
      suspended_at,
      storefronts (publication_status, template_key),
      business_settings (phone, whatsapp_number),
      business_members (status, profiles!business_members_user_id_fkey (display_name))
    `)
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(`Unable to load platform business: ${error.message}`);
  return data ? toPlatformBusiness(data as unknown as BusinessRow) : null;
}

export async function getBusinessInspection(id: string) {
  await requirePlatformOwner(`/platform/businesses/${id}`);
  const { data, error } = await (await createClient())
    .from('businesses')
    .select(`
      id,
      name,
      slug,
      industry,
      lifecycle_status,
      content_version,
      business_settings(description, logo_path, hero_image_path, whatsapp_number, phone, public_email),
      categories(id, name, is_visible),
      products(id, name, is_visible, deleted_at),
      approval_submissions(id, status, content_version, submitted_at, change_request, review_notes)
    `)
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`Unable to load business inspection: ${error.message}`);
  return data;
}

export async function canManageBusinessFromDashboard(id: string) {
  const { user } = await requirePlatformOwner(`/platform/businesses/${id}`);
  const { data, error } = await (await createClient())
    .from('business_members')
    .select('business_id')
    .eq('business_id', id)
    .eq('user_id', user.id)
    .eq('role', 'admin')
    .eq('status', 'active')
    .maybeSingle();
  if (error) throw new Error(`Unable to resolve business management access: ${error.message}`);
  return Boolean(data);
}

export async function canAssignSelfAsBusinessAdmin(id: string) {
  const { user } = await requirePlatformOwner(`/platform/businesses/${id}`);
  const supabase = await createClient();
  const [{ data: business, error: businessError }, { data: membership, error: membershipError }] = await Promise.all([
    supabase.from('businesses').select('created_by, lifecycle_status').eq('id', id).maybeSingle(),
    supabase.from('business_members').select('status, role').eq('business_id', id).eq('user_id', user.id).maybeSingle(),
  ]);

  if (businessError) throw new Error(`Unable to resolve self-management eligibility: ${businessError.message}`);
  if (membershipError) throw new Error(`Unable to resolve self-management membership: ${membershipError.message}`);

  return Boolean(
    business &&
    business.created_by === user.id &&
    (business.lifecycle_status === 'draft' || business.lifecycle_status === 'setup') &&
    (!membership || (membership.role === 'admin' && membership.status === 'invited')),
  );
}

export interface DetailedPendingApproval {
  id: string;
  businessId: string;
  businessName: string;
  businessSlug: string;
  industry: string;
  adminName: string;
  submittedAt: string;
  submissionVersion: number;
  currentContentVersion: number;
  isVersionCurrent: boolean;
  status: string;
  lifecycleStatus: string;
  categoryCount: number;
  visibleCategoryCount: number;
  productCount: number;
  visibleProductCount: number;
  imageCount: number;
  whatsappNumber: string | null;
  hasLogo: boolean;
  hasHero: boolean;
  isSetupComplete: boolean;
}

export async function getDetailedPendingApprovals(): Promise<DetailedPendingApproval[]> {
  await requirePlatformOwner('/platform/approvals');
  const supabase = await createClient();

  const { data: submissions, error } = await supabase
    .from('approval_submissions')
    .select(`
      id,
      business_id,
      content_version,
      submitted_at,
      status,
      businesses (
        id,
        name,
        slug,
        industry,
        lifecycle_status,
        content_version,
        business_settings (logo_path, hero_image_path, whatsapp_number, phone),
        categories (id, is_visible),
      products (id, is_visible, deleted_at),
        storefronts (template_key),
        product_images (id),
        business_members (status, profiles!business_members_user_id_fkey (display_name))
      )
    `)
    .eq('status', 'pending')
    .order('submitted_at', { ascending: false });

  if (error) throw new Error(`Unable to load pending approvals: ${error.message}`);

  type SubRow = {
    id: string;
    business_id: string;
    content_version: number;
    submitted_at: string;
    status: string;
    businesses: {
      id: string;
      name: string;
      slug: string;
      industry: string | null;
      lifecycle_status: string;
      content_version: number;
      business_settings: { logo_path: string | null; hero_image_path: string | null; whatsapp_number: string | null; phone: string | null } | { logo_path: string | null; hero_image_path: string | null; whatsapp_number: string | null; phone: string | null }[] | null;
      categories: { id: string; is_visible: boolean }[] | null;
      products: { id: string; is_visible: boolean; deleted_at: string | null }[] | null;
      storefronts: { template_key: string } | { template_key: string }[] | null;
      product_images: { id: string }[] | null;
      business_members: { status: string; profiles: { display_name: string | null } | { display_name: string | null }[] | null }[] | null;
    } | null;
  };

  return ((submissions as unknown as SubRow[]) || []).map((sub) => {
    const biz = sub.businesses;
    const settings = first(biz?.business_settings ?? null);
    const activeAdmin = biz?.business_members?.find((m) => m.status === 'active' || m.status === 'invited');
    const profile = first(activeAdmin?.profiles ?? null);

    const categories = biz?.categories || [];
    const products = (biz?.products || []).filter((p) => !p.deleted_at);
    const visibleProducts = products.filter((p) => p.is_visible);
    const images = biz?.product_images || [];

    const hasWhatsApp = Boolean(settings?.whatsapp_number?.trim());
    const hasCategory = categories.some((category) => category.is_visible);
    const hasProduct = products.length > 0;
    const hasVisibleProduct = visibleProducts.length > 0;
    const storefront = first(biz?.storefronts ?? null);
    const hasLogo = Boolean(settings?.logo_path);
    const hasHero = Boolean(settings?.hero_image_path);

    const submissionVersion = sub.content_version;
    const currentVersion = biz?.content_version ?? submissionVersion;
    const isVersionCurrent = submissionVersion === currentVersion;

    const requiresCatalog = storefront?.template_key !== 'service';
    const isSetupComplete = hasWhatsApp && (!requiresCatalog || (hasCategory && hasProduct && hasVisibleProduct));

    return {
      id: sub.id,
      businessId: biz?.id || sub.business_id,
      businessName: biz?.name || 'Unnamed Store',
      businessSlug: biz?.slug || '',
      industry: biz?.industry || 'Other',
      adminName: profile?.display_name || 'Store Admin',
      submittedAt: sub.submitted_at,
      submissionVersion,
      currentContentVersion: currentVersion,
      isVersionCurrent,
      status: sub.status,
      lifecycleStatus: biz?.lifecycle_status || 'pending_approval',
      categoryCount: categories.length,
      visibleCategoryCount: categories.filter((c) => c.is_visible).length,
      productCount: products.length,
      visibleProductCount: visibleProducts.length,
      imageCount: images.length,
      whatsappNumber: settings?.whatsapp_number || null,
      hasLogo,
      hasHero,
      isSetupComplete,
    };
  });
}

type PlatformNotification = PlatformNotificationRecord;

async function loadPendingApprovals() {
  return perfSpan('platform.pending_approvals', async () => {
  const { data, error } = await (await createClient())
    .from('businesses')
    .select(`
      id,
      name,
      slug,
      industry,
      lifecycle_status,
      created_at,
      updated_at,
      suspended_at,
      storefronts (publication_status, template_key),
      business_settings (phone, whatsapp_number),
      business_members (status, profiles!business_members_user_id_fkey (display_name)),
      approval_submissions!inner (status)
    `)
    .eq('approval_submissions.status', 'pending')
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Unable to load pending approvals: ${error.message}`);
  return ((data || []) as unknown as BusinessRow[]).map(toPlatformBusiness);
  });
}

async function loadPlatformNotifications(userId: string): Promise<PlatformNotification[]> {
  return perfSpan('platform.notifications', async () => {
  const { data, error } = await (await createClient())
    .from('notifications')
    .select('id, type, message, read_at, created_at, business_id')
    .eq('recipient_user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(`Unable to load notifications: ${error.message}`);
  return (data ?? []).map((notification) => ({ id: notification.id, type: notification.type, message: notification.message, read: Boolean(notification.read_at), createdAt: notification.created_at, relatedBusinessId: notification.business_id ?? undefined }));
  });
}

export const getPendingApprovals = cache(async () => {
  await requirePlatformOwner('/platform/approvals');
  return loadPendingApprovals();
});

export const getPlatformNotifications = cache(async () => {
  const { user } = await requirePlatformOwner('/platform/notifications');
  return loadPlatformNotifications(user.id);
});

export interface PlatformShellData {
  pendingApprovals: PlatformBusiness[];
  notifications: PlatformNotification[];
}

export const getPlatformShellData = cache(async (): Promise<PlatformShellData> => {
  return perfSpan('platform.shell', async () => {
    const { user } = await requirePlatformOwner('/platform');
    const [pendingApprovals, notifications] = await Promise.all([
      loadPendingApprovals(),
      loadPlatformNotifications(user.id),
    ]);
    return { pendingApprovals, notifications };
  });
});

async function mapEvents(data: Array<{ id: string; business_id: string | null; action: string; metadata: Record<string, unknown> | null; created_at: string }>) {
  const knownTypes = new Set<PlatformEvent['type']>([
    'business_created', 'status_changed', 'approval_requested', 'approved', 'changes_requested', 'suspended',
  ]);

  return data.map((event) => ({
    id: event.id,
    businessId: event.business_id || '',
    type: knownTypes.has(event.action as PlatformEvent['type']) ? event.action as PlatformEvent['type'] : 'status_changed',
    description: event.action,
    createdAt: event.created_at,
  }));
}

export async function getEvents(): Promise<PlatformEvent[]> {
  return perfSpan('platform.events', async () => {
    await requirePlatformOwner('/platform');
    const supabase = await createClient();
    const { data, error } = await supabase
    .from('platform_events')
    .select('id, business_id, action, metadata, created_at')
    .order('created_at', { ascending: false })
    .limit(100);

    if (error) throw new Error(`Unable to load platform events: ${error.message}`);
    return mapEvents(data || []);
  });
}

export async function getBusinessEvents(id: string): Promise<PlatformEvent[]> {
  await requirePlatformOwner(`/platform/businesses/${id}`);
  const { data, error } = await (await createClient())
    .from('platform_events')
    .select('id, business_id, action, metadata, created_at')
    .eq('business_id', id)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw new Error(`Unable to load business events: ${error.message}`);
  return mapEvents(data || []);
}
