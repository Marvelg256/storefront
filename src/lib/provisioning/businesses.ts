import 'server-only';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { CreateBusinessInput, CreateBusinessResult, InvitationStatus } from '@/types/provisioning';

const RESERVED_SLUGS = new Set([
  'platform', 'dashboard', 'admin', 'api', 'auth', 'settings',
  'login', 'signup', 'favicon', 'robots', 'sitemap',
]);

function normalizeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function validateInput(input: CreateBusinessInput) {
  const name = input.name.trim();
  const slug = normalizeSlug(input.slug || input.name);
  const industry = input.industry.trim();
  const adminEmail = input.adminEmail.trim().toLowerCase();
  const adminDisplayName = input.adminDisplayName.trim();

  if (name.length < 2 || name.length > 120) throw new Error('Business name must be between 2 and 120 characters.');
  if (!slug || slug.length > 63 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('Use a lowercase slug containing letters, numbers, and hyphens.');
  }
  if (RESERVED_SLUGS.has(slug)) throw new Error('That storefront slug is reserved.');
  if (!industry || industry.length > 80) throw new Error('Industry is required.');
  if (!input.manageSelf && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) throw new Error('Enter a valid admin email address.');
  if (adminDisplayName.length > 120) throw new Error('Admin display name is too long.');

  return { name, slug, industry, adminEmail, adminDisplayName, whatsappNumber: input.whatsappNumber?.trim() || null, manageSelf: Boolean(input.manageSelf) };
}

async function findAuthUserByEmail(email: string) {
  const admin = createAdminClient();
  const perPage = 1000;

  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw new Error(`Unable to look up the admin account: ${error.message}`);

    const user = data.users.find((candidate) => candidate.email?.toLowerCase() === email);
    if (user) return user;
    if (data.users.length < perPage) return null;
  }

  throw new Error('Unable to complete the admin account lookup.');
}

export async function provisionBusiness(input: CreateBusinessInput): Promise<CreateBusinessResult> {
  const validated = validateInput(input);
  const supabase = await createClient();
  if (validated.manageSelf) {
    const { data, error } = await supabase.rpc('provision_business', {
      p_slug: validated.slug,
      p_name: validated.name,
      p_industry: validated.industry,
      p_admin_user_id: null,
      p_admin_display_name: null,
      p_admin_email: null,
      p_whatsapp_number: validated.whatsappNumber,
      p_manage_self: true,
    });
    if (error || !data) throw new Error(error?.message || 'Unable to provision the business.');
    return { success: true, businessId: data.business_id, businessName: data.name, slug: data.slug, lifecycleStatus: 'setup', invitationStatus: 'self_managed' };
  }
  const admin = createAdminClient();
  const existingUser = await findAuthUserByEmail(validated.adminEmail);
  let adminUserId = existingUser?.id;
  let invitationStatus: InvitationStatus = existingUser ? 'existing_user' : 'sent';
  let authUserCreatedByRequest = false;

  if (!adminUserId) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const { data, error } = await admin.auth.admin.inviteUserByEmail(validated.adminEmail, {
      data: validated.adminDisplayName ? { display_name: validated.adminDisplayName } : undefined,
      redirectTo: `${siteUrl.replace(/\/$/, '')}/auth/confirm`,
    });

    if (error || !data.user) {
      throw new Error(error?.message || 'Unable to send the admin invitation.');
    }

    adminUserId = data.user.id;
    authUserCreatedByRequest = true;
  }

  try {
    const { data, error } = await supabase.rpc('provision_business', {
      p_slug: validated.slug,
      p_name: validated.name,
      p_industry: validated.industry,
      p_admin_user_id: adminUserId,
      p_admin_display_name: validated.adminDisplayName || null,
      p_admin_email: validated.adminEmail,
      p_whatsapp_number: validated.whatsappNumber,
      p_manage_self: false,
    });

    if (error || !data) {
      throw new Error(error?.message || 'Unable to provision the business.');
    }

    const membershipStatus = data.membership_status as string;
    if (membershipStatus === 'active' || membershipStatus === 'suspended') {
      invitationStatus = 'already_active';
    }

    return {
      success: true,
      businessId: data.business_id,
      businessName: data.name,
      slug: data.slug,
      lifecycleStatus: 'setup',
      invitationStatus,
    };
  } catch (error) {
    if (authUserCreatedByRequest && adminUserId) {
      await admin.auth.admin.deleteUser(adminUserId);
    }
    throw error;
  }
}
