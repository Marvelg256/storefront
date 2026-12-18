import { getBusinesses, getEvents, getPlatformShellData } from '@/lib/platform-data';
import { TopBar } from '@/components/platform-admin/top-bar';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { Store, Clock, PlayCircle, Ban, ArrowRight, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { perfSpan } from '@/lib/perf/server';

export default async function PlatformOverviewPage() {
  const [businesses, events, shell] = await perfSpan('platform.page.data', () => Promise.all([
    getBusinesses(),
    getEvents(),
    getPlatformShellData(),
  ]));
  const { pendingApprovals } = shell;

  const totalStores = businesses.length;
  const liveStores = businesses.filter((b) => b.status === 'approved');
  const pendingCount = pendingApprovals.length;
  const suspendedStores = businesses.filter((b) => b.status === 'suspended');
  const setupStores = businesses.filter((b) => b.status === 'setup');
  const draftStores = businesses.filter((b) => b.status === 'draft');

  return (
    <main className="flex-1 flex flex-col">
      <TopBar pageTitle="Platform Overview" />
      
      <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
        
        {/* Top Operational Status Banner if Approvals Pending */}
        {pendingCount > 0 && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-amber-200 bg-amber-50/80 text-amber-950">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg text-amber-800">
                <Clock className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {pendingCount} business{pendingCount === 1 ? '' : 'es'} awaiting platform approval
                </p>
                <p className="text-xs text-amber-800/90 mt-0.5">
                  Review submitted catalog details and authorize storefront publication.
                </p>
              </div>
            </div>
            <Link
              href="/platform/approvals"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-900 text-white rounded-lg text-xs font-semibold hover:bg-amber-950 transition-colors shrink-0"
            >
              Open Approval Queue <ArrowRight className="size-3.5" />
            </Link>
          </div>
        )}

        {/* Summary Metric Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-500 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider">Total Businesses</span>
              <Store className="size-4" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold text-gray-900">{totalStores}</span>
          </div>
          
          <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-500 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider">Live Stores</span>
              <PlayCircle className="size-4 text-emerald-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold text-gray-900">{liveStores.length}</span>
              <span className="text-[11px] text-emerald-600 font-medium">Public</span>
            </div>
          </div>

          <div className={clsx(
            'p-4 sm:p-5 rounded-xl border shadow-xs flex flex-col justify-between transition-colors',
            pendingCount > 0 ? 'bg-amber-50/50 border-amber-300' : 'bg-white border-gray-200'
          )}>
            <div className="flex items-center justify-between text-gray-500 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider">Pending Review</span>
              <Clock className={clsx('size-4', pendingCount > 0 ? 'text-amber-600' : 'text-gray-400')} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className={clsx('text-2xl sm:text-3xl font-bold', pendingCount > 0 ? 'text-amber-900' : 'text-gray-900')}>
                {pendingCount}
              </span>
              {pendingCount > 0 && <span className="text-[11px] text-amber-700 font-medium">Action Req</span>}
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-500 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider">In Setup</span>
              <Sparkles className="size-4 text-blue-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold text-gray-900">{setupStores.length + draftStores.length}</span>
              <span className="text-[11px] text-gray-500 font-medium">Configuring</span>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-gray-500 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider">Suspended</span>
              <Ban className={clsx('size-4', suspendedStores.length > 0 ? 'text-rose-600' : 'text-gray-400')} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className={clsx('text-2xl sm:text-3xl font-bold', suspendedStores.length > 0 ? 'text-rose-900' : 'text-gray-900')}>
                {suspendedStores.length}
              </span>
              {suspendedStores.length > 0 && <span className="text-[11px] text-rose-600 font-medium">Offline</span>}
            </div>
          </div>
        </section>

        {/* Business Lifecycle Clarity Guide */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="size-4 text-gray-700" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-700">
              Platform Business Lifecycle Architecture
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 text-xs">
            <div className="rounded-lg border border-gray-200 bg-gray-50/60 p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-gray-900">1. Draft</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-200 text-gray-700">Private</span>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Business record provisioned. Admin assignment or initial invitation pending.
                </p>
              </div>
              <p className="mt-3 text-[11px] text-gray-500 font-medium">Platform: Provisioning</p>
            </div>

            <div className="rounded-lg border border-blue-100 bg-blue-50/40 p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-blue-950">2. Setup</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-800">Private</span>
                </div>
                <p className="text-blue-900/80 leading-relaxed">
                  Admin invited/active. Merchant configuring products, categories, branding & WhatsApp.
                </p>
              </div>
              <p className="mt-3 text-[11px] text-blue-700 font-medium">Merchant: Configuring</p>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-amber-950">3. Pending Review</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800">Private</span>
                </div>
                <p className="text-amber-900/80 leading-relaxed">
                  Submitted by Business Admin. Platform Owner evaluates catalog quality and readiness.
                </p>
              </div>
              <p className="mt-3 text-[11px] text-amber-800 font-medium">Platform: Gatekeeper</p>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-emerald-950">4. Approved / Live</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800">Public</span>
                </div>
                <p className="text-emerald-900/80 leading-relaxed">
                  Storefront is published publicly. Customers can browse catalog and order via WhatsApp.
                </p>
              </div>
              <p className="mt-3 text-[11px] text-emerald-700 font-medium">Customer: Live Store</p>
            </div>

            <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-rose-950">5. Suspended</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-100 text-rose-800">Revoked</span>
                </div>
                <p className="text-rose-900/80 leading-relaxed">
                  Storefront immediately offline. Management access restricted until platform reactivation.
                </p>
              </div>
              <p className="mt-3 text-[11px] text-rose-700 font-medium">Platform: Intervention</p>
            </div>
          </div>
        </section>

        {/* Operational Queues Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Workflows: Pending Approvals & Live Stores */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Pending Approvals Queue */}
            <section className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">Pending Approvals Queue</h2>
                  <p className="text-xs text-gray-500">Businesses waiting for final authorization to go live.</p>
                </div>
                <Link href="/platform/approvals" className="text-xs font-semibold text-gray-900 hover:underline">
                  Full Queue ({pendingCount}) &rarr;
                </Link>
              </div>
              
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
                {pendingApprovals.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 text-xs">
                    No businesses currently awaiting approval. All submissions reviewed.
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {pendingApprovals.slice(0, 5).map((biz) => (
                      <li key={biz.id} className="p-4 sm:px-5 hover:bg-gray-50/80 transition-colors flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm text-gray-900 truncate">{biz.name}</p>
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 ring-1 ring-amber-600/20">
                              Review Needed
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5 truncate">
                            /{biz.slug} · Admin: {biz.ownerName} · {biz.industry}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Link 
                            href={`/platform/businesses/${biz.id}`}
                            className="px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                          >
                            Inspect
                          </Link>
                          <Link 
                            href="/platform/approvals"
                            className="px-3 py-1.5 bg-black hover:bg-gray-800 text-white text-xs font-semibold rounded-md transition-colors"
                          >
                            Review
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Live Stores Directory Snapshot */}
            <section className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">Live Published Stores</h2>
                  <p className="text-xs text-gray-500">Currently public and accessible to customers worldwide.</p>
                </div>
                <Link href="/platform/businesses?status=approved" className="text-xs font-semibold text-gray-900 hover:underline">
                  View All ({liveStores.length}) &rarr;
                </Link>
              </div>
              
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
                {liveStores.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 text-xs">
                    No stores are currently live. Review pending submissions to publish storefronts.
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {liveStores.slice(0, 5).map((biz) => (
                      <li key={biz.id} className="p-4 sm:px-5 hover:bg-gray-50/80 transition-colors flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm text-gray-900 truncate">{biz.name}</p>
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-600/20">
                              <span className="size-1.5 rounded-full bg-emerald-500"></span>
                              Live
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5 truncate">
                            /{biz.slug} · Admin: {biz.ownerName}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <a 
                            href={`/${biz.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors"
                          >
                            Visit Store <ExternalLink className="size-3" />
                          </a>
                          <Link 
                            href={`/platform/businesses/${biz.id}`}
                            className="px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                          >
                            Manage
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

          </div>

          {/* Right Column: In Setup + Audit Events */}
          <div className="space-y-8">
            
            {/* Businesses in Setup */}
            <section className="space-y-3.5">
              <h2 className="text-base font-semibold text-gray-900">In Configuration</h2>
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs">
                {setupStores.length === 0 && draftStores.length === 0 ? (
                  <p className="text-xs text-gray-500 py-2">No businesses currently in setup.</p>
                ) : (
                  <div className="space-y-3">
                    {[...setupStores, ...draftStores].slice(0, 4).map((biz) => (
                      <div key={biz.id} className="flex items-center justify-between pb-3 border-b border-gray-100 last:border-0 last:pb-0">
                        <div className="min-w-0 pr-2">
                          <p className="text-xs font-medium text-gray-900 truncate">{biz.name}</p>
                          <p className="text-[11px] text-gray-500 truncate">/{biz.slug} · {biz.industry}</p>
                        </div>
                        <Link
                          href={`/platform/businesses/${biz.id}`}
                          className="text-[11px] font-semibold text-gray-700 hover:underline shrink-0"
                        >
                          Inspect &rarr;
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Audit History Timeline */}
            <section className="space-y-3.5">
              <h2 className="text-base font-semibold text-gray-900">Platform Audit Events</h2>
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                {events.length === 0 ? (
                  <div className="text-center text-gray-500 text-xs py-4">No audit events recorded.</div>
                ) : (
                  <ul className="space-y-4">
                    {events.slice(0, 6).map((event) => (
                      <li key={event.id} className="relative flex gap-3 text-xs">
                        <div className="size-2 rounded-full bg-gray-400 mt-1.5 shrink-0"></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-gray-900 font-medium leading-snug break-words">{event.description}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">
                            {formatDistanceToNow(new Date(event.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

          </div>
        </div>

      </div>
    </main>
  );
}
