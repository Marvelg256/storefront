'use server';

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

export interface LoginState { error?: string }

function safeInternalPath(value: FormDataEntryValue | null) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return undefined;
  return value;
}

export async function login(_previousState: LoginState, formData: FormData): Promise<LoginState> {
  const startedAt = Date.now();
  const email = formData.get('email');
  const password = formData.get('password');
  const requestedPath = safeInternalPath(formData.get('nextPath'));
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return { error: 'Enter your email and password to continue.' };
  }

  const supabase = await createClient();
  const authStartedAt = Date.now();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  const authMs = Date.now() - authStartedAt;
  if (signInError) return { error: 'The email or password is incorrect. Please try again.' };

  const sessionStartedAt = Date.now();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const sessionMs = Date.now() - sessionStartedAt;
  if (userError || !userData.user) return { error: 'Your session could not be established. Please try again.' };

  const roleStartedAt = Date.now();
  const { data: platformMembership, error: platformError } = await supabase
    .from('platform_members').select('user_id').eq('user_id', userData.user.id).eq('role', 'owner').is('disabled_at', null).maybeSingle();
  if (platformError) return { error: 'Unable to resolve your account access. Please try again.' };
  if (platformMembership) {
    await writeLoginTimingCookie({ auth: authMs, session: sessionMs, role: Date.now() - roleStartedAt, total: Date.now() - startedAt });
    redirect('/platform');
  }

  const { data: businessMemberships, error: businessError } = await supabase
    .from('business_members').select('business_id').eq('user_id', userData.user.id).eq('role', 'admin').eq('status', 'active');
  if (businessError) return { error: 'Unable to resolve your account access. Please try again.' };
  if (businessMemberships && businessMemberships.length > 0) {
    await writeLoginTimingCookie({ auth: authMs, session: sessionMs, role: Date.now() - roleStartedAt, total: Date.now() - startedAt });
    redirect(requestedPath?.startsWith('/dashboard') ? requestedPath : '/dashboard');
  }
  redirect('/forbidden?reason=access');
}

async function writeLoginTimingCookie(timing: { auth: number; session: number; role: number; total: number }) {
  if (process.env.NODE_ENV !== 'development') return;
  const cookieStore = await cookies();
  cookieStore.set('sf_perf_login', encodeURIComponent(JSON.stringify(timing)), {
    httpOnly: true,
    maxAge: 60,
    path: '/',
    sameSite: 'lax',
    secure: false,
  });
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
