'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles, ExternalLink } from 'lucide-react';
import { useInView } from '@/lib/use-in-view';

interface PlatformFinalCtaProps {
  onCreateClick: () => void;
}

export function PlatformFinalCta({ onCreateClick }: PlatformFinalCtaProps) {
  const [sectionRef, inView] = useInView({ threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-24 sm:py-32 lg:py-40 bg-neutral-900 text-white dark:bg-black z-0"
    >
      {/* Subtle Top Shadow Boundary Veil (Active while emerging from behind previous section) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-32 sm:h-44 bg-gradient-to-b from-black/80 via-black/30 to-transparent z-10 transition-opacity duration-1000 ease-out motion-reduce:hidden ${
          inView ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Background Decorative Gradient Orbs */}
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-neutral-800 opacity-40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-neutral-800 opacity-40 blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <div
          className={`mx-auto max-w-3xl flex flex-col items-center transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:brightness-100 ${
            inView
              ? 'opacity-100 translate-y-0 scale-100 brightness-100'
              : 'opacity-80 translate-y-8 sm:translate-y-10 scale-[0.99] brightness-95'
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md">
            <Sparkles className="size-3.5 text-amber-400" />
            <span>Phase 1 Pilot Invitations Open</span>
          </div>

          <h2 className="mt-6 text-4xl sm:text-6xl font-extrabold tracking-tight uppercase leading-[1.02] text-white">
            Your business deserves a storefront.
          </h2>

          <p className="mt-6 text-base sm:text-lg text-neutral-300 font-light leading-relaxed max-w-xl">
            Bring your products online with calm editorial dignity. Give your customers an unforgettable mobile catalog and start receiving direct orders on WhatsApp today.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onCreateClick}
              className="group inline-flex items-center gap-2.5 rounded-md bg-white px-8 py-4 text-xs font-bold uppercase tracking-wider text-neutral-900 shadow-xl hover:bg-neutral-100 transition-all active:scale-[0.99] cursor-pointer"
            >
              <span>Create Your Storefront</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </button>

            <Link
              href="/meridian-supply"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/5 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10 transition-colors backdrop-blur-xs"
            >
              <span>Explore Live Meridian Demo</span>
              <ExternalLink className="size-3.5 text-neutral-400" />
            </Link>
          </div>

          <p className="mt-8 text-xs text-neutral-400 font-light">
            No credit card required. Free during developer preview.
          </p>
        </div>
      </div>
    </section>
  );
}
