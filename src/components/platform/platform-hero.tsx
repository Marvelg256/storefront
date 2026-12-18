'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles, MessageCircle, Check, ArrowUpRight } from 'lucide-react';

interface PlatformHeroProps {
  onCreateClick: () => void;
}

const demoTenantsPreview = [
  {
    id: 'meridian',
    slug: 'meridian-supply',
    name: 'Meridian Supply',
    category: 'Everyday Equipment & Bags',
    accentColor: '#A84323',
    accentLight: '#FBECE7',
    tagline: 'Equipment for life in motion',
    headline: 'ENGINEERED ESSENTIALS.',
    productName: 'Studio ANC Headphones',
    productPrice: '$280',
    productImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
    whatsappMessage: 'Hi Meridian Supply, I would like to order the Studio ANC Headphones in Matte Graphite ($280). Can you confirm shipping to Stockholm?',
  },
  {
    id: 'pulse',
    slug: 'pulse-gear',
    name: 'Pulse Gear',
    category: 'Acoustics & Power Silicon',
    accentColor: '#1D4ED8',
    accentLight: '#EFF6FF',
    tagline: 'Next-gen personal acoustics',
    headline: 'HIGH-OUTPUT HARDWARE.',
    productName: 'Pulse 65W GaN Travel Adapter',
    productPrice: '€49',
    productImage: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?q=80&w=800&auto=format&fit=crop',
    whatsappMessage: 'Hello Pulse Gear! I am interested in purchasing the 65W GaN Charger (EU plug). Is pickup in Berlin available?',
  },
  {
    id: 'komorebi',
    slug: 'komorebi-objects',
    name: 'Komorebi Studio',
    category: 'Handcrafted Ceramics & Living',
    accentColor: '#3F4E3E',
    accentLight: '#F0F4F0',
    tagline: 'Tactile daily tableware & vessels',
    headline: 'MINDFUL LIVING OBJECTS.',
    productName: 'Raw Stoneware Pour-Over Set',
    productPrice: '$78',
    productImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop',
    whatsappMessage: 'Good day Komorebi! Could I order the Raw Stoneware Pour-Over set? Would love to know the current glaze batch availability.',
  },
];

const HEADLINE_LINE1 = 'Bring your business online.';
const HEADLINE_LINE2 = 'Without the noise.';

export function PlatformHero({ onCreateClick }: PlatformHeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Progressive reveal looping motion state for hero headline
  const [line1Count, setLine1Count] = useState(0);
  const [line2Count, setLine2Count] = useState(0);
  const [caretPhase, setCaretPhase] = useState<'line1' | 'line2' | 'hidden'>('line1');

  // Hero section converging entrance motion
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHasEntered(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const clearTimers = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      timeoutId = setTimeout(() => {
        if (!isMounted) return;
        setLine1Count(HEADLINE_LINE1.length);
        setLine2Count(HEADLINE_LINE2.length);
        setCaretPhase('hidden');
      }, 0);
      return () => {
        isMounted = false;
        clearTimers();
      };
    }

    const startCycle = () => {
      if (!isMounted) return;

      let l1 = 0;
      let l2 = 0;
      setLine1Count(0);
      setLine2Count(0);
      setCaretPhase('line1');

      // 1. Reveal Line 1 progressively
      intervalId = setInterval(() => {
        if (!isMounted) return;
        l1 += 1;
        setLine1Count(l1);

        if (l1 >= HEADLINE_LINE1.length) {
          if (intervalId) clearInterval(intervalId);
          intervalId = null;

          // 2. Pause between lines, move caret to Line 2
          setCaretPhase('line2');

          timeoutId = setTimeout(() => {
            if (!isMounted) return;

            // 3. Reveal Line 2 progressively
            intervalId = setInterval(() => {
              if (!isMounted) return;
              l2 += 1;
              setLine2Count(l2);

              if (l2 >= HEADLINE_LINE2.length) {
                if (intervalId) clearInterval(intervalId);
                intervalId = null;

                // 4. Hold complete headline with blinking cursor for ~4.2s
                timeoutId = setTimeout(() => {
                  if (!isMounted) return;

                  // 5. Erase Line 2 smoothly
                  intervalId = setInterval(() => {
                    if (!isMounted) return;
                    l2 -= 1;
                    setLine2Count(l2);

                    if (l2 <= 0) {
                      if (intervalId) clearInterval(intervalId);
                      intervalId = null;

                      // Move caret to Line 1
                      setCaretPhase('line1');

                      // Brief pause between erasing Line 2 and Line 1
                      timeoutId = setTimeout(() => {
                        if (!isMounted) return;

                        // 6. Erase Line 1 smoothly
                        intervalId = setInterval(() => {
                          if (!isMounted) return;
                          l1 -= 1;
                          setLine1Count(l1);

                          if (l1 <= 0) {
                            if (intervalId) clearInterval(intervalId);
                            intervalId = null;

                            // 7. Pause briefly at empty state before repeating
                            timeoutId = setTimeout(() => {
                              if (!isMounted) return;
                              // 8. Loop cycle indefinitely
                              startCycle();
                            }, 1200);
                          }
                        }, 20); // Line 1 erase: ~20ms/char
                      }, 240); // Pause between lines during erase
                    }
                  }, 26); // Line 2 erase: ~26ms/char
                }, 4200); // Hold time for reading complete headline
              }
            }, 44); // Line 2 typing: ~44ms/char
          }, 360); // Pause between Line 1 and Line 2
        }
      }, 38); // Line 1 typing: ~38ms/char
    };

    // Initial delay before starting the first reveal
    timeoutId = setTimeout(() => {
      startCycle();
    }, 400);

    return () => {
      isMounted = false;
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % demoTenantsPreview.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const current = demoTenantsPreview[activeIdx];

  return (
    <section className="relative z-10 pt-32 pb-20 sm:pt-40 sm:pb-28 lg:pt-44 lg:pb-36 overflow-hidden border-b border-neutral-200/70 dark:border-neutral-800 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_24px_-8px_rgba(0,0,0,0.3)]">
      {/* Subtle Ambient Radial Glows */}
      <div
        className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none transition-colors duration-1000"
        style={{ backgroundColor: current.accentColor }}
      />
      <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-amber-200/20 dark:bg-amber-900/10 blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Mission, Headlines & CTAs */}
          <div
            className={`lg:col-span-7 flex flex-col items-start transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transform-none motion-reduce:opacity-100 ${
              hasEntered
                ? 'opacity-100 translate-x-0 translate-y-0'
                : 'opacity-0 -translate-y-2 md:translate-y-0 md:-translate-x-10'
            }`}
          >
            {/* Platform Innovation Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-neutral-800 shadow-2xs backdrop-blur-md dark:border-neutral-700 dark:bg-neutral-800/90 dark:text-neutral-200">
              <Sparkles className="size-3.5 text-amber-500" />
              <span>Quiet Commerce for Independent Businesses</span>
            </div>

            {/* Main Punchy Statement with Progressive Reveal */}
            <h1
              aria-label={`${HEADLINE_LINE1} ${HEADLINE_LINE2}`}
              className="mt-6 text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-[0.98] uppercase"
            >
              <span className="sr-only">{HEADLINE_LINE1} {HEADLINE_LINE2}</span>

              {/* Line 1 */}
              <span aria-hidden="true" className="block relative">
                <span className="motion-reduce:hidden">{HEADLINE_LINE1.slice(0, line1Count)}</span>
                <span className="hidden motion-reduce:inline">{HEADLINE_LINE1}</span>
                {caretPhase === 'line1' && (
                  <span
                    className={`inline-block w-[3px] sm:w-[4px] lg:w-[5px] h-[0.82em] align-baseline ${
                      line1Count > 0 ? 'ml-1 sm:ml-1.5' : 'ml-0'
                    } bg-neutral-900 dark:bg-white rounded-[1px] animate-pulse motion-reduce:hidden`}
                    style={{ animationDuration: '800ms' }}
                  />
                )}
                <span className="opacity-0 pointer-events-none select-none motion-reduce:hidden">
                  {HEADLINE_LINE1.slice(line1Count)}
                </span>
              </span>

              {/* Line 2 */}
              <span
                aria-hidden="true"
                className="block text-neutral-600 dark:text-neutral-300 font-light mt-1 sm:mt-1.5 relative"
              >
                <span className="motion-reduce:hidden">{HEADLINE_LINE2.slice(0, line2Count)}</span>
                <span className="hidden motion-reduce:inline">{HEADLINE_LINE2}</span>
                {caretPhase === 'line2' && (
                  <span
                    className={`inline-block w-[3px] sm:w-[4px] lg:w-[5px] h-[0.82em] align-baseline ${
                      line2Count > 0 ? 'ml-1 sm:ml-1.5' : 'ml-0'
                    } bg-neutral-600 dark:bg-neutral-300 rounded-[1px] animate-pulse motion-reduce:hidden`}
                    style={{ animationDuration: '800ms' }}
                  />
                )}
                <span className="opacity-0 pointer-events-none select-none motion-reduce:hidden">
                  {HEADLINE_LINE2.slice(line2Count)}
                </span>
              </span>
            </h1>

            {/* Editorial Subheadline */}
            <p className="mt-6 text-base sm:text-lg text-neutral-600 dark:text-neutral-300 font-light leading-relaxed max-w-xl">
              STOREfront gives independent retailers an exquisite mobile-first product catalog with direct WhatsApp customer ordering. Zero complicated checkouts. Zero customer accounts. Just your merchandise, presented with dignity.
            </p>

            {/* Action Buttons */}
            <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onCreateClick}
                className="group inline-flex items-center gap-2.5 rounded-md bg-neutral-900 px-7 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 transition-all active:scale-[0.99] cursor-pointer"
              >
                <span>Create Your Storefront</span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href="#live-demo"
                className="inline-flex items-center gap-2 rounded-md border border-neutral-300 bg-white/90 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700 transition-colors shadow-2xs"
              >
                <span>Explore Live Simulator</span>
                <ArrowUpRight className="size-3.5 text-neutral-500" />
              </a>
            </div>

            {/* Assurance Bullet Points */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-500 w-full">
              <div className="flex items-center gap-2">
                <div className="size-5 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0">
                  <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="font-medium text-neutral-700 dark:text-neutral-300">WhatsApp 1-Click Orders</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-5 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0">
                  <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="font-medium text-neutral-700 dark:text-neutral-300">Custom Brand Identity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-5 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0">
                  <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="font-medium text-neutral-700 dark:text-neutral-300">No Complex Setup</span>
              </div>
            </div>
          </div>

          {/* Right Column: The "One Platform, Endless Identities" Interactive Device Simulator */}
          <div
            id="live-demo"
            className={`lg:col-span-5 relative w-full flex flex-col items-center transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] delay-75 motion-reduce:transform-none motion-reduce:opacity-100 ${
              hasEntered
                ? 'opacity-100 translate-x-0 translate-y-0'
                : 'opacity-0 translate-y-4 md:translate-y-0 md:translate-x-10'
            }`}
            onMouseEnter={() => setIsAutoPlaying(false)}
            onMouseLeave={() => setIsAutoPlaying(true)}
          >
            {/* Top Switcher: Select Sample Businesses */}
            <div className="w-full mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                Interactive Multi-Tenant Preview
              </span>
              <span className="text-[10px] text-neutral-400 font-mono">
                {isAutoPlaying ? 'Auto-cycling' : 'Manual mode'}
              </span>
            </div>

            {/* Tenant Selector Tabs */}
            <div className="w-full flex rounded-lg border border-neutral-200 bg-white/80 p-1 mb-4 shadow-2xs backdrop-blur-xs dark:border-neutral-800 dark:bg-neutral-900">
              {demoTenantsPreview.map((t, idx) => {
                const active = activeIdx === idx;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      setIsAutoPlaying(false);
                    }}
                    className={`flex-1 py-1.5 px-2 rounded-md text-[11px] font-semibold transition-all cursor-pointer truncate ${
                      active
                        ? 'bg-neutral-900 text-white shadow-xs dark:bg-white dark:text-neutral-900'
                        : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>

            {/* Simulated Smartphone Device Container */}
            <div className="relative w-full max-w-sm rounded-[32px] border-[6px] border-neutral-900 bg-neutral-900 p-2 shadow-2xl dark:border-neutral-800 dark:bg-neutral-950">
              {/* Speaker notch */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-4 bg-neutral-900 rounded-full z-30 flex items-center justify-center">
                <div className="size-2 rounded-full bg-neutral-800" />
              </div>

              {/* Phone Screen Glass */}
              <div className="relative rounded-[24px] overflow-hidden bg-[#FAFAF8] text-neutral-900 flex flex-col aspect-[9/18] transition-colors duration-500 dark:bg-neutral-900 dark:text-neutral-100">
                {/* Simulated Storefront Browser Bar */}
                <div className="bg-white/90 backdrop-blur-xs border-b border-neutral-200/80 px-4 pt-7 pb-2.5 flex items-center justify-between dark:bg-neutral-950/80 dark:border-neutral-800">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="size-2 rounded-full transition-colors duration-500"
                      style={{ backgroundColor: current.accentColor }}
                    />
                    <span className="font-bold text-xs tracking-wider uppercase">
                      {current.name}
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded">
                    /{current.slug}
                  </span>
                </div>

                {/* Simulated Store Hero */}
                <div
                  className="p-4 transition-colors duration-700 flex flex-col gap-1 border-b border-neutral-200/60 dark:border-neutral-800"
                  style={{ backgroundColor: current.accentLight }}
                >
                  <span className="text-[9px] font-bold uppercase tracking-widest text-neutral-500">
                    {current.category}
                  </span>
                  <h2 className="text-base font-extrabold uppercase tracking-tight text-neutral-900 leading-tight">
                    {current.headline}
                  </h2>
                  <p className="text-[10px] text-neutral-600 line-clamp-1 font-light">
                    {current.tagline}
                  </p>
                </div>

                {/* Simulated Merchandise Card */}
                <div className="p-3.5 flex-1 flex flex-col justify-between bg-white dark:bg-neutral-900">
                  <div className="flex flex-col">
                    <div className="relative aspect-square w-full overflow-hidden rounded-md bg-neutral-100 shadow-2xs dark:bg-neutral-800">
                      <Image
                        src={current.productImage}
                        alt={current.productName}
                        fill
                        sizes="320px"
                        className="object-cover object-center transition-all duration-700"
                      />
                      <div className="absolute top-2 left-2">
                        <span
                          className="text-[8px] font-bold uppercase tracking-widest text-white px-2 py-0.5 rounded shadow-xs"
                          style={{ backgroundColor: current.accentColor }}
                        >
                          Featured
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between">
                      <h3 className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                        {current.productName}
                      </h3>
                      <span className="text-xs font-bold text-neutral-900 dark:text-white ml-2">
                        {current.productPrice}
                      </span>
                    </div>
                  </div>

                  {/* Simulated Incoming WhatsApp Order Notification */}
                  <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/90 p-2.5 dark:border-emerald-800/80 dark:bg-emerald-950/60 shadow-xs animate-in fade-in-50 duration-500">
                    <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 font-semibold text-[10px]">
                      <MessageCircle className="size-3 text-emerald-600 fill-emerald-600" />
                      <span>WhatsApp Order Prompt</span>
                    </div>
                    <p className="mt-1 text-[9px] text-neutral-600 dark:text-neutral-300 font-light italic line-clamp-2">
                      &quot;{current.whatsappMessage}&quot;
                    </p>
                  </div>
                </div>

                {/* Simulated Bottom Navigation */}
                <div className="bg-[#F8F7F4] dark:bg-neutral-950 p-2.5 border-t border-neutral-200/60 dark:border-neutral-800 flex items-center justify-between text-[10px]">
                  <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                    Direct Concierge Ordering
                  </span>
                  {current.slug !== 'komorebi-objects' ? (
                    <Link
                      href={`/${current.slug}`}
                      target="_blank"
                      className="font-bold text-neutral-900 dark:text-white underline hover:opacity-80 flex items-center gap-1"
                    >
                      <span>Open Store</span>
                      <ArrowRight className="size-2.5" />
                    </Link>
                  ) : (
                    <span className="text-neutral-400 font-mono">Concept Store</span>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Caption */}
            <div className="mt-4 text-center">
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                One unified platform engine.
              </p>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Each merchant claims their brand colors, typography tone, catalog, and WhatsApp channel.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
