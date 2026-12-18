import { headers } from 'next/headers';

type PerfTrace = { requestId: string; route: string };

function enabled() {
  return process.env.NODE_ENV === 'development' && process.env.STOREFRONT_PERF === '1';
}

function elapsed(startedAt: number) {
  return `${((Date.now() - startedAt) / 1000).toFixed(3)}s`;
}

export async function getPerfTrace(): Promise<PerfTrace | null> {
  if (!enabled()) return null;
  const requestHeaders = await headers();
  const requestId = requestHeaders.get('x-storefront-perf-id');
  const route = requestHeaders.get('x-storefront-perf-route');
  return requestId && route ? { requestId, route } : null;
}

export async function perfSpan<T>(name: string, operation: () => Promise<T>): Promise<T> {
  const trace = await getPerfTrace();
  if (!trace) return operation();
  const startedAt = Date.now();
  try {
    const result = await operation();
    console.info(`[STOREfront PERF SERVER] request=${trace.requestId} route=${trace.route} span=${name} duration=${elapsed(startedAt)} status=ok`);
    return result;
  } catch (error) {
    console.info(`[STOREfront PERF SERVER] request=${trace.requestId} route=${trace.route} span=${name} duration=${elapsed(startedAt)} status=error`);
    throw error;
  }
}

export async function perfTrace(message: string) {
  const trace = await getPerfTrace();
  if (trace) console.info(`[STOREfront PERF SERVER] request=${trace.requestId} route=${trace.route} ${message}`);
}

