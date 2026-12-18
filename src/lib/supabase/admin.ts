import 'server-only';

import { createClient } from '@supabase/supabase-js';

export function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SECRET_KEY is required for server-side invitations.');
  }

  const fetchWithServerKey: typeof fetch = async (input, init) => {
    const headers = new Headers(init?.headers);
    if (serviceRoleKey.startsWith('sb_secret_')) {
      const authorization = headers.get('authorization');
      if (authorization?.startsWith('Bearer sb_secret_')) headers.delete('authorization');
      headers.set('user-agent', 'storefront-server/1.0');
    }
    return fetch(input, { ...init, headers });
  };

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    {
      global: { fetch: fetchWithServerKey },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    },
  );
}
