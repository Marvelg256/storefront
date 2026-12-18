'use client';

import { MessageCircle, Zap, Palette, Eye } from 'lucide-react';
import { useInView } from '@/lib/use-in-view';

const pillars = [
  {
    icon: Eye,
    title: 'Quiet Product Merchandising',
    subtitle: 'Zero popups. Zero banners. Zero visual noise.',
    description:
      'Legacy ecommerce templates bombard shoppers with email capture modals, spin-to-win wheels, and urgency countdowns. Storefront removes distractions so your merchandise remains the sole hero.',
  },
  {
    icon: MessageCircle,
    title: 'Direct WhatsApp Concierge Checkout',
    subtitle: 'Close orders where customers already communicate.',
    description:
      'Avoid cart abandonment caused by forgotten passwords and complex checkout screens. Customers click once to send a pre-formatted order inquiry straight to your business WhatsApp number.',
  },
  {
    icon: Palette,
    title: 'Independent Brand Identity',
    subtitle: 'Your typography, colors, and curated aesthetic.',
    description:
      'Storefront is not a crowded third-party marketplace. You receive your own dedicated digital flagship with custom brand colors, photography hero blocks, and direct links.',
  },
  {
    icon: Zap,
    title: 'Sub-Second Mobile Performance',
    subtitle: 'Engineered for high-velocity browsing on phones.',
    description:
      'More than 85% of social traffic browses from mobile devices. Storefront uses modern server-rendered Next.js architecture to ensure pages snap open instantly on any cellular connection.',
  },
];

export function PlatformValuePillars() {
  const [sectionRef, inView] = useInView({ threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  return (
    <section
      id="features"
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

      {/* Unified Emerging Layer Surface */}
      <div
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:brightness-100 ${
          inView
            ? 'opacity-100 translate-y-0 scale-100 brightness-100'
            : 'opacity-70 translate-y-12 sm:translate-y-16 scale-[0.985] brightness-[0.93] dark:brightness-[0.80]'
        }`}
      >
        {/* Section Header */}
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">
            Core Philosophy
          </span>
          <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white uppercase">
            Why Quiet Commerce Converts
          </h2>
          <p className="mt-4 text-base text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
            Independent retail thrives on trust and personal connection. We designed Storefront to preserve the craft of retail in a modern digital form.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-neutral-200 bg-[#FAF9F5] p-8 dark:border-neutral-800 dark:bg-neutral-900/60 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex size-12 items-center justify-center rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-6 text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    {p.subtitle}
                  </p>
                  <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
                    {p.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-neutral-200/60 dark:border-neutral-800 text-[11px] font-mono text-neutral-400">
                  PILLAR 0{idx + 1}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
