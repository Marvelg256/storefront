import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { supabaseFetch } from '@/lib/supabase/fetch';

function perfRoute(pathname: string) {
  if (pathname === '/platform' || pathname.startsWith('/platform/')) return pathname === '/platform' ? '/platform' : pathname.startsWith('/platform/notifications') ? '/platform/notifications' : pathname.startsWith('/platform/approvals') ? '/platform/approvals' : '/platform/*';
  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) return pathname.includes('/products') ? '/dashboard/[businessId]/products' : pathname === '/dashboard' ? '/dashboard' : '/dashboard/[businessId]';
  return pathname;
}

function isProtectedPath(pathname: string) {
  return pathname === '/platform' || pathname.startsWith('/platform/') ||
    pathname === '/dashboard' || pathname.startsWith('/dashboard/');
}

export async function updateSession(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Keep anonymous prototype/public routes usable until local Supabase
  // configuration is supplied. Protected server layouts still fail closed.
  if (!supabaseUrl || !publishableKey) {
    return NextResponse.next({ request });
  }

  const perfEnabled = process.env.NODE_ENV === 'development' && process.env.STOREFRONT_PERF === '1';
  const perfId = perfEnabled ? crypto.randomUUID().slice(0, 8) : null;
  const requestHeaders = new Headers(request.headers);
  if (perfId) {
    requestHeaders.set('x-storefront-perf-id', perfId);
    requestHeaders.set('x-storefront-perf-route', perfRoute(request.nextUrl.pathname));
    console.info(`[STOREfront PERF SERVER] request=${perfId} route=${perfRoute(request.nextUrl.pathname)} span=proxy.start`);
  }

  let response = NextResponse.next({ request: { headers: requestHeaders } });

  const supabase = createServerClient(
    supabaseUrl,
    publishableKey,
    {
      global: { fetch: supabaseFetch },
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const claimsStartedAt = Date.now();
  const { data } = await supabase.auth.getClaims();
  if (perfId) console.info(`[STOREfront PERF SERVER] request=${perfId} route=${perfRoute(request.nextUrl.pathname)} span=proxy.getClaims duration=${((Date.now() - claimsStartedAt) / 1000).toFixed(3)}s`);

  if (!data?.claims && isProtectedPath(request.nextUrl.pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.search = '';
    loginUrl.searchParams.set(
      'next',
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );
    return NextResponse.redirect(loginUrl);
  }

  if (perfId) console.info(`[STOREfront PERF SERVER] request=${perfId} route=${perfRoute(request.nextUrl.pathname)} span=proxy.total duration=${((Date.now() - claimsStartedAt) / 1000).toFixed(3)}s`);

  return response;
}
