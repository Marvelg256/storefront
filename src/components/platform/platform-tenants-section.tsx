'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ExternalLink, Sparkles } from 'lucide-react';
import { mockTenants, mockProducts } from '@/lib/mock-data';
import { useInView } from '@/lib/use-in-view';

export function PlatformTenantsSection() {
  const meridian = mockTenants['meridian-supply'];
  const pulse = mockTenants['pulse-gear'];

  const meridianProducts = mockProducts['meridian-supply'] || [];
  const pulseProducts = mockProducts['pulse-gear'] || [];
  const [sectionRef, inView] = useInView({ threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative py-24 sm:py-32 lg:py-40 bg-white dark:bg-neutral-950 border-b border-neutral-200/70 dark:border-neutral-800 overflow-hidden shadow-[0_12px_24px_-8px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_24px_-8px_rgba(0,0,0,0.3)] z-0"
    >
      {/* Subtle Top Shadow Boundary Veil (Active while emerging from behind previous section) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-32 sm:h-44 bg-gradient-to-b from-neutral-900/10 via-neutral-900/3 to-transparent dark:from-black/60 dark:via-black/20 dark:to-transparent z-10 transition-opacity duration-1000 ease-out motion-reduce:hidden ${
          inView ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Unified Showcase Surface Layer */}
      <div
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:brightness-100 ${
          inView
            ? 'opacity-100 translate-y-0 scale-100 brightness-100'
            : 'opacity-70 translate-y-12 sm:translate-y-16 scale-[0.985] brightness-[0.93] dark:brightness-[0.80]'
        }`}
      >
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">
              Proof of Architecture
            </span>
            <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white uppercase">
              Different Businesses.
              <span className="block text-neutral-600 dark:text-neutral-300 font-light mt-1">
                Same Storefront Platform.
              </span>
            </h2>
            <p className="mt-4 text-base text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
              Storefront does not force a generic template on your brand. Explore how two distinct retail merchants leverage the identical underlying code and database structure with completely different identities.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2 text-xs font-semibold text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 shadow-2xs">
            <Sparkles className="size-3.5 text-amber-500" />
            <span>Interactive Live Demos</span>
          </div>
        </div>

        {/* Dual Showcase Cards */}
        <div className="mt-14 sm:mt-20 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
          {/* Tenant 1: Meridian Supply */}
          <div className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-[#FAF9F6] p-8 dark:border-neutral-800 dark:bg-neutral-900/60 shadow-lg flex flex-col justify-between transition-all duration-300 hover:border-neutral-400 dark:hover:border-neutral-700">
            <div>
              {/* Tenant Top Bar */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="size-3 rounded-full"
                    style={{ backgroundColor: meridian.accentColor }}
                  />
                  <span className="text-sm font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                    {meridian.name}
                  </span>
                </div>
                <span className="text-xs font-mono text-neutral-500 bg-white dark:bg-neutral-800 px-2.5 py-1 rounded-md border border-neutral-200/80 dark:border-neutral-700">
                  /{meridian.slug}
                </span>
              </div>

              {/* Tagline & Industry */}
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Category: Everyday Equipment, Audio & Technical Bags
              </p>
              <h3 className="mt-1 text-2xl font-bold text-neutral-900 dark:text-white">
                Warm Terracotta & Ballistic Nylon Utility
              </h3>
              <p className="mt-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
                {meridian.description}
              </p>

              {/* Product Visual Strip */}
              <div className="mt-8 grid grid-cols-3 gap-3">
                {meridianProducts.slice(0, 3).map((prod) => (
                  <div
                    key={prod.id}
                    className="group/item relative aspect-[4/5] rounded-lg overflow-hidden bg-neutral-200 dark:bg-neutral-800 shadow-2xs"
                  >
                    <Image
                      src={prod.images[0]?.url || ''}
                      alt={prod.name}
                      fill
                      sizes="200px"
                      className="object-cover object-center transition-transform duration-500 group-hover/item:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-2 text-white">
                      <p className="text-[10px] font-semibold truncate leading-tight">
                        {prod.name}
                      </p>
                      <p className="text-[10px] font-bold opacity-90">
                        {meridian.currency.symbol}{prod.price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Architecture Features */}
              <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                <span className="bg-white dark:bg-neutral-800 px-2.5 py-1 rounded border border-neutral-200/60 dark:border-neutral-700">
                  Terracotta Palette ({meridian.accentColor})
                </span>
                <span className="bg-white dark:bg-neutral-800 px-2.5 py-1 rounded border border-neutral-200/60 dark:border-neutral-700">
                  8 Products Listed
                </span>
                <span className="bg-white dark:bg-neutral-800 px-2.5 py-1 rounded border border-neutral-200/60 dark:border-neutral-700">
                  Direct WhatsApp Checkout
                </span>
              </div>
            </div>

            {/* Bottom Action */}
            <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <span className="text-xs text-neutral-500">
                Status: Verified Active Tenant
              </span>
              <Link
                href="/meridian-supply"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 transition-all"
              >
                <span>Enter Meridian Storefront</span>
                <ExternalLink className="size-3.5" />
              </Link>
            </div>
          </div>

          {/* Tenant 2: Pulse Gear */}
          <div className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-[#FAF9F6] p-8 dark:border-neutral-800 dark:bg-neutral-900/60 shadow-lg flex flex-col justify-between transition-all duration-300 hover:border-neutral-400 dark:hover:border-neutral-700">
            <div>
              {/* Tenant Top Bar */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="size-3 rounded-full"
                    style={{ backgroundColor: pulse.accentColor }}
                  />
                  <span className="text-sm font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                    {pulse.name}
                  </span>
                </div>
                <span className="text-xs font-mono text-neutral-500 bg-white dark:bg-neutral-800 px-2.5 py-1 rounded-md border border-neutral-200/80 dark:border-neutral-700">
                  /{pulse.slug}
                </span>
              </div>

              {/* Tagline & Industry */}
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Category: Studio Electronics, GaN Chargers & Audio Gear
              </p>
              <h3 className="mt-1 text-2xl font-bold text-neutral-900 dark:text-white">
                Electric Cobalt & Studio Hardware Focus
              </h3>
              <p className="mt-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
                {pulse.description}
              </p>

              {/* Product Visual Strip */}
              <div className="mt-8 grid grid-cols-2 gap-4">
                {pulseProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="group/item relative aspect-[4/5] rounded-lg overflow-hidden bg-neutral-200 dark:bg-neutral-800 shadow-2xs"
                  >
                    <Image
                      src={prod.images[0]?.url || ''}
                      alt={prod.name}
                      fill
                      sizes="250px"
                      className="object-cover object-center transition-transform duration-500 group-hover/item:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-3 text-white">
                      <p className="text-xs font-semibold truncate leading-tight">
                        {prod.name}
                      </p>
                      <p className="text-xs font-bold opacity-90 mt-0.5">
                        {pulse.currency.symbol}{prod.price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Architecture Features */}
              <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                <span className="bg-white dark:bg-neutral-800 px-2.5 py-1 rounded border border-neutral-200/60 dark:border-neutral-700">
                  Electric Cobalt Palette ({pulse.accentColor})
                </span>
                <span className="bg-white dark:bg-neutral-800 px-2.5 py-1 rounded border border-neutral-200/60 dark:border-neutral-700">
                  High-Output GaN Tech
                </span>
                <span className="bg-white dark:bg-neutral-800 px-2.5 py-1 rounded border border-neutral-200/60 dark:border-neutral-700">
                  Direct WhatsApp Checkout
                </span>
              </div>
            </div>

            {/* Bottom Action */}
            <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <span className="text-xs text-neutral-500">
                Status: Verified Active Tenant
              </span>
              <Link
                href="/pulse-gear"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 transition-all"
              >
                <span>Enter Pulse Storefront</span>
                <ExternalLink className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
