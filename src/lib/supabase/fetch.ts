export function supabaseFetch(input: RequestInfo | URL, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  const authorization = headers.get('authorization');
  if (authorization?.startsWith('Bearer sb_publishable_') || authorization?.startsWith('Bearer sb_secret_')) {
    headers.delete('authorization');
  }

  const startedAt = Date.now();
  const request = fetch(input, { ...init, headers });
  if (process.env.NODE_ENV !== 'development') return request;

  return request.then((response) => {
    if (process.env.STOREFRONT_PERF === '1') {
      const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      let endpoint = rawUrl;
      try { endpoint = new URL(rawUrl).pathname; } catch { /* non-URL RequestInfo */ }
      console.info(`[storefront-perf] Supabase ${init?.method ?? 'GET'} ${endpoint} ${response.status} ${Date.now() - startedAt}ms`);
    }
    return response;
  });
}
