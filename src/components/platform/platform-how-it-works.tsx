'use client';

import { useState } from 'react';
import { Store, PackagePlus, Share2, MessageCircle, ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { useInView } from '@/lib/use-in-view';

const steps = [
  {
    number: '01',
    title: 'Create Your Storefront',
    headline: 'Claim your handle and brand palette in 60 seconds.',
    description:
      'Choose your business name, custom URL slug, and brand accent colors. No coding, no template installations, and no complicated domain configurations required.',
    icon: Store,
    previewBadge: 'Store Setup',
    previewContent: {
      type: 'setup',
      storeName: 'Meridian Supply',
      slug: 'storefront.com/meridian-supply',
      color: '#A84323',
    },
  },
  {
    number: '02',
    title: 'Curate Your Catalog',
    headline: 'Upload high-resolution photography, variants & prices.',
    description:
      'Add products with custom size and finish options. Set numerical prices or mark bespoke items as "Price on Request". Control live stock status with one tap.',
    icon: PackagePlus,
    previewBadge: 'Merchandise Entry',
    previewContent: {
      type: 'product',
      title: 'Field Commuter Backpack 22L',
      price: '$145',
      variants: 'Obsidian Black, Washed Olive',
      status: 'In Stock',
    },
  },
  {
    number: '03',
    title: 'Publish & Share Anywhere',
    headline: 'Your link works everywhere your customers are.',
    description:
      'Place your storefront link in your Instagram bio, TikTok profile, WhatsApp business status, or business cards. Ultra-fast mobile loading ensures zero drop-off.',
    icon: Share2,
    previewBadge: 'Omnichannel Distribution',
    previewContent: {
      type: 'share',
      channels: ['Instagram Bio', 'WhatsApp Status', 'TikTok Profile', 'QR Code Stickers'],
    },
  },
  {
    number: '04',
    title: 'Connect & Close on WhatsApp',
    headline: 'Customers inquire and order with pre-filled item details.',
    description:
      'When a customer finds an item they desire, they tap "Order on WhatsApp". Your business receives a verified, pre-formatted order inquiry with variant and price.',
    icon: MessageCircle,
    previewBadge: 'High-Conversion Checkout',
    previewContent: {
      type: 'whatsapp',
      buyer: '+46 70 123 4567',
      text: 'Hi Meridian! I would like to purchase the Field Commuter Backpack 22L in Obsidian Black ($145).',
    },
  },
];

export function PlatformHowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const [sectionRef, inView] = useInView({ threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  const currentStep = steps[activeStep];

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative py-24 sm:py-32 lg:py-40 bg-white dark:bg-neutral-950 border-b border-neutral-200/70 dark:border-neutral-800 overflow-hidden shadow-[0_12px_24px_-8px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_24px_-8px_rgba(0,0,0,0.3)] z-0"
    >
      {/* Subtle Top Shadow Boundary Veil (Active while emerging from behind hero, dissolves once settled) */}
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
            Frictionless Retail Architecture
          </span>
          <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white uppercase">
            How Storefront Works
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
            From setup to first order in four intentional, effortless steps. We stripped away the administrative overhead of legacy ecommerce.
          </p>
        </div>

        {/* Interactive Step Navigator + Dynamic Visualizer */}
        <div className="mt-14 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: The 4 Step Track */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            {steps.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={step.number}
                  onClick={() => setActiveStep(idx)}
                  className={`group relative rounded-xl p-5 sm:p-6 transition-all duration-300 cursor-pointer border ${
                    isActive
                      ? 'border-neutral-900 bg-neutral-50 dark:border-white dark:bg-neutral-900 shadow-sm'
                      : 'border-transparent hover:border-neutral-200 hover:bg-neutral-50/60 dark:hover:border-neutral-800 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <div className="flex items-start gap-4 sm:gap-5">
                    {/* Step Number with Active Indicator */}
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg font-bold text-xs transition-colors ${
                        isActive
                          ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                          : 'bg-neutral-100 text-neutral-500 group-hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400'
                      }`}
                    >
                      {step.number}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                          {step.title}
                        </h3>
                        {isActive && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                            <span>Active Step</span>
                            <ChevronRight className="size-3.5" />
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300">
                        {step.headline}
                      </p>

                      {isActive && (
                        <p className="mt-2.5 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-light animate-in fade-in-50 duration-300">
                          {step.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Dynamic Step Visualizer */}
          <div className="lg:col-span-6 lg:sticky lg:top-32">
            <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-[#FAF9F5] p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/80 shadow-lg">
              {/* Top Meta Bar */}
              <div className="flex items-center justify-between border-b border-neutral-200/80 pb-4 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <div className="size-2.5 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-mono text-neutral-500">
                    PHASE {currentStep.number} PREVIEW
                  </span>
                </div>
                <span className="rounded-full bg-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 shadow-2xs">
                  {currentStep.previewBadge}
                </span>
              </div>

              {/* Dynamic Body Content according to step type */}
              <div className="py-8">
                {currentStep.previewContent.type === 'setup' && (
                  <div className="flex flex-col gap-4 animate-in fade-in-50 duration-300">
                    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-950">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                        Brand Configuration
                      </span>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <p className="text-base font-bold text-neutral-900 dark:text-white">
                            {currentStep.previewContent.storeName}
                          </p>
                          <p className="font-mono text-xs text-neutral-500 mt-0.5">
                            {currentStep.previewContent.slug}
                          </p>
                        </div>
                        <div
                          className="size-8 rounded-full border-2 border-white shadow-xs dark:border-neutral-800"
                          style={{ backgroundColor: currentStep.previewContent.color }}
                        />
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs flex items-center gap-2 font-medium">
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                      <span>URL claimed instantly. SSL and global CDN provisioned.</span>
                    </div>
                  </div>
                )}

                {currentStep.previewContent.type === 'product' && (
                  <div className="flex flex-col gap-4 animate-in fade-in-50 duration-300">
                    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-950">
                      <div className="flex items-center justify-between">
                        <span className="rounded bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider dark:bg-emerald-950/50 dark:text-emerald-300">
                          {currentStep.previewContent.status}
                        </span>
                        <span className="text-sm font-bold text-neutral-900 dark:text-white">
                          {currentStep.previewContent.price}
                        </span>
                      </div>
                      <h4 className="mt-3 text-sm font-bold text-neutral-900 dark:text-white">
                        {currentStep.previewContent.title}
                      </h4>
                      <div className="mt-2 text-xs text-neutral-500">
                        <span className="font-medium">Active Colorways: </span>
                        {currentStep.previewContent.variants}
                      </div>
                    </div>
                    <p className="text-[11px] text-neutral-500 text-center font-light">
                      Supports high-resolution galleries, markdown descriptions, and custom specs.
                    </p>
                  </div>
                )}

                {currentStep.previewContent.type === 'share' && (
                  <div className="flex flex-col gap-3 animate-in fade-in-50 duration-300">
                    {currentStep.previewContent.channels?.map((ch, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-3.5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-950"
                      >
                        <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                          {ch}
                        </span>
                        <span className="text-[11px] font-mono text-neutral-400">
                          Ready to Paste
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {currentStep.previewContent.type === 'whatsapp' && (
                  <div className="flex flex-col gap-4 animate-in fade-in-50 duration-300">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-5 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/40">
                      <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                        <MessageCircle className="size-4 text-emerald-600 fill-emerald-600" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Incoming Customer Order
                        </span>
                      </div>
                      <p className="mt-3 text-xs text-neutral-800 dark:text-neutral-200 leading-relaxed font-mono bg-white/80 dark:bg-neutral-900/80 p-3 rounded-md border border-emerald-200/60 dark:border-emerald-900/60">
                        &quot;{currentStep.previewContent.text}&quot;
                      </p>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-emerald-700 dark:text-emerald-400">
                        <span>Customer WhatsApp: {currentStep.previewContent.buyer}</span>
                        <span className="font-semibold">Ready to Confirm</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Nav Hint */}
              <div className="pt-4 border-t border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500">
                <span>Step {activeStep + 1} of {steps.length}</span>
                <button
                  type="button"
                  onClick={() => setActiveStep((prev) => (prev + 1) % steps.length)}
                  className="font-semibold text-neutral-900 dark:text-white hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Next Step</span>
                  <ArrowRight className="size-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
