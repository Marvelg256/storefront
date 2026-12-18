import type { User } from '@supabase/supabase-js';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { perfSpan } from '@/lib/perf/server';

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_path: string | null;
}

export interface BusinessMembership {
  business_id: string;
  user_id: string;
  role: 'admin';
  status: 'invited' | 'active' | 'suspended' | 'removed';
}

export interface AuthenticatedContext {
  user: User;
  profile: Profile;
}

const getAuthenticatedUser = cache(async () => {
  const { data, error } = await perfSpan('auth.getUser', async () => {
    const supabase = await createClient();
    return supabase.auth.getUser();
  });
  return error || !data.user ? null : data.user;
});

const getProfile = cache(async (userId: string) => {
  const { data, error } = await perfSpan('auth.profile', async () => {
    const supabase = await createClient();
    return supabase.from('profiles').select('id, display_name, avatar_path').eq('id', userId).maybeSingle();
  });

  if (error) throw new Error(`Unable to resolve the authenticated profile: ${error.message}`);
  return data as Profile | null;
});

const getPlatformMembership = cache(async (userId: string) => {
  const { data, error } = await perfSpan('auth.platform_membership', async () => {
    const supabase = await createClient();
    return supabase.from('platform_members').select('user_id, role, disabled_at').eq('user_id', userId).eq('role', 'owner').is('disabled_at', null).maybeSingle();
  });

  if (error) throw new Error(`Unable to resolve platform authorization: ${error.message}`);
  return data;
});

const getBusinessMembership = cache(async (businessId: string, userId: string) => {
  const { data, error } = await perfSpan('auth.business_membership', async () => {
    const supabase = await createClient();
    return supabase.from('business_members').select('business_id, user_id, role, status').eq('business_id', businessId).eq('user_id', userId).eq('status', 'active').maybeSingle();
  });

  if (error) throw new Error(`Unable to resolve business membership: ${error.message}`);
  return data as BusinessMembership | null;
});

function loginPath(nextPath: string) {
  return `/login?next=${encodeURIComponent(nextPath)}`;
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function requireUser(nextPath = '/dashboard'): Promise<AuthenticatedContext> {
  const user = await perfSpan('auth.requireUser', getAuthenticatedUser);
  if (!user) {
    redirect(loginPath(nextPath));
  }

  const profile = await getProfile(user.id);
  if (!profile) {
    redirect('/forbidden?reason=profile');
  }

  return { user, profile };
}

export async function requirePlatformOwner(nextPath = '/platform'): Promise<AuthenticatedContext> {
  const context = await perfSpan('auth.requirePlatformOwner', () => requireUser(nextPath));
  const membership = await getPlatformMembership(context.user.id);
  if (!membership) {
    redirect('/forbidden?reason=platform');
  }

  return context;
}

export const isCurrentUserPlatformOwner = cache(async () => {
  const context = await requireUser('/dashboard');
  return Boolean(await getPlatformMembership(context.user.id));
});

export async function requireBusinessMember(
  businessId: string,
  nextPath = `/dashboard/${businessId}`,
) {
  const context = await perfSpan('auth.requireBusinessMember', () => requireUser(nextPath));

  if (!isUuid(businessId)) {
    redirect('/forbidden?reason=business');
  }

  const membership = await getBusinessMembership(businessId, context.user.id);
  if (!membership) {
    redirect('/forbidden?reason=business');
  }

  return {
    ...context,
    membership,
  };
}

export async function requireBusinessAdmin(
  businessId: string,
  nextPath = `/dashboard/${businessId}`,
) {
  const context = await requireBusinessMember(businessId, nextPath);

  if (context.membership.role !== 'admin') {
    redirect('/forbidden?reason=business-admin');
  }

  return context;
}
