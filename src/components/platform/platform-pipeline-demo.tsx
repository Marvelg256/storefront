'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Sliders, Eye, MessageCircle, ArrowRight, Check, Sparkles, RefreshCw } from 'lucide-react';
import { useInView } from '@/lib/use-in-view';

export function PlatformPipelineDemo() {
  const [price, setPrice] = useState(280);
  const [stockStatus, setStockStatus] = useState<'in_stock' | 'low_stock' | 'made_to_order'>('in_stock');
  const [selectedVariant, setSelectedVariant] = useState('Matte Graphite');
  const [orderSent, setOrderSent] = useState(false);
  const [sectionRef, inView] = useInView({ threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  const handleSimulateOrder = () => {
    setOrderSent(true);
    setTimeout(() => setOrderSent(false), 5000);
  };

  const resetSimulation = () => {
    setPrice(280);
    setStockStatus('in_stock');
    setSelectedVariant('Matte Graphite');
    setOrderSent(false);
  };

  return (
    <section
      id="pipeline-demo"
      ref={sectionRef}
      className="relative py-24 sm:py-32 lg:py-40 bg-[#F7F6F2] dark:bg-neutral-900/60 border-b border-neutral-200/70 dark:border-neutral-800 overflow-hidden shadow-[0_12px_24px_-8px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_24px_-8px_rgba(0,0,0,0.3)] z-0"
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
        {/* Section Header (Supporting copy clarifies slightly after visual layer) */}
        <div
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-6 transition-opacity duration-700 ease-out delay-100 motion-reduce:opacity-100 ${
            inView ? 'opacity-100' : 'opacity-70'
          }`}
        >
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">
              Real-Time Platform Pipeline
            </span>
            <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white uppercase">
              Admin to Storefront to Order
            </h2>
            <p className="mt-4 text-base text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
              Test how quick product administration transforms your public storefront in real time. Tweak the merchant controls on the left and see the customer view adapt instantly on the right.
            </p>
          </div>

          <button
            type="button"
            onClick={resetSimulation}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
          >
            <RefreshCw className="size-3.5" />
            <span>Reset Interactive Controls</span>
          </button>
        </div>

        {/* The Interactive Dual-Pane Demo (Visual layer clarifies immediately) */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Pane: The Merchant Admin Inspector (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-neutral-100 pb-4 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <Sliders className="size-4 text-neutral-800 dark:text-neutral-200" />
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                    Merchant Quick Editor
                  </span>
                </div>
                <span className="rounded bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
                  /dashboard
                </span>
              </div>

              <div className="mt-6 flex flex-col gap-6">
                {/* Product Meta */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                    Merchandise Target
                  </label>
                  <p className="text-sm font-bold text-neutral-900 dark:text-white">
                    Studio ANC Headphones
                  </p>
                  <p className="text-xs text-neutral-500 font-light mt-0.5">
                    Meridian Supply Store Catalog
                  </p>
                </div>

                {/* Price Slider */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-baseline">
                    <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                      Catalog Retail Price
                    </label>
                    <span className="text-base font-bold text-neutral-900 dark:text-white font-mono">
                      ${price} USD
                    </span>
                  </div>
                  <input
                    type="range"
                    min="190"
                    max="350"
                    step="10"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full accent-neutral-900 cursor-pointer dark:accent-white"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                    <span>$190</span>
                    <span>$270</span>
                    <span>$350</span>
                  </div>
                </div>

                {/* Stock Status Selector */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    Merchandise Stock Status
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setStockStatus('in_stock')}
                      className={`py-2 px-2.5 rounded-lg text-xs font-medium transition-all ${
                        stockStatus === 'in_stock'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300'
                      }`}
                    >
                      In Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => setStockStatus('low_stock')}
                      className={`py-2 px-2.5 rounded-lg text-xs font-medium transition-all ${
                        stockStatus === 'low_stock'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300'
                      }`}
                    >
                      Low Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => setStockStatus('made_to_order')}
                      className={`py-2 px-2.5 rounded-lg text-xs font-medium transition-all ${
                        stockStatus === 'made_to_order'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300'
                      }`}
                    >
                      Made to Order
                    </button>
                  </div>
                </div>

                {/* Variant Pre-Selection */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    Default Colorway Variant
                  </label>
                  <div className="flex gap-2">
                    {['Matte Graphite', 'Soft Sand', 'Lunar Silver'].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`flex-1 py-1.5 text-xs rounded-md border text-center transition-all ${
                          selectedVariant === v
                            ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900'
                            : 'border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-neutral-100 dark:border-neutral-800 text-[11px] text-neutral-500 flex items-center justify-between">
              <span>Syncing with store CDN...</span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <Check className="size-3" />
                Live Sync Active
              </span>
            </div>
          </div>

          {/* Right Pane: The Customer Storefront Experience (7 cols) */}
          <div className="lg:col-span-7 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-950 shadow-xl flex flex-col justify-between">
            <div>
              {/* Customer View Top Bar */}
              <div className="flex items-center justify-between border-b border-neutral-200/80 pb-4 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <Eye className="size-4 text-emerald-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                    Live Customer Storefront
                  </span>
                </div>
                <span className="text-xs font-mono text-neutral-400">
                  storefront.com/meridian-supply
                </span>
              </div>

              {/* Product Merchandising View */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                <div className="sm:col-span-5 relative aspect-[4/5] rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800 shadow-sm">
                  <Image
                    src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop"
                    alt="Studio ANC Headphones"
                    fill
                    sizes="300px"
                    className="object-cover object-center"
                  />
                  <div className="absolute top-3 left-3">
                    {stockStatus === 'in_stock' && (
                      <span className="rounded bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        In Stock
                      </span>
                    )}
                    {stockStatus === 'low_stock' && (
                      <span className="rounded bg-amber-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                        Low Stock
                      </span>
                    )}
                    {stockStatus === 'made_to_order' && (
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                        Made to Order
                      </span>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-7 flex flex-col justify-between h-full">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                      Meridian Supply / Audio & Tech
                    </span>
                    <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white mt-1">
                      Studio ANC Headphones
                    </h3>
                    <p className="text-xs text-neutral-500 font-light mt-1">
                      Selected finish: <span className="font-medium text-neutral-800 dark:text-neutral-200">{selectedVariant}</span>
                    </p>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-neutral-900 dark:text-white">
                        ${price}
                      </span>
                      <span className="text-xs text-neutral-400">USD</span>
                    </div>

                    <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400 font-light leading-relaxed line-clamp-3">
                      Custom 40mm biocellulose drivers deliver natural balanced frequency response. Tactile aluminum dials and memory-foam ear cushions.
                    </p>
                  </div>

                  {/* WhatsApp Direct Action Button */}
                  <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                    <button
                      type="button"
                      onClick={handleSimulateOrder}
                      className="w-full flex items-center justify-between rounded-md bg-neutral-900 text-white p-3.5 text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 transition-all shadow-md active:scale-[0.99] cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <MessageCircle className="size-4 text-emerald-500 fill-emerald-500" />
                        <span>Order on WhatsApp — ${price}</span>
                      </div>
                      <ArrowRight className="size-3.5" />
                    </button>
                    <p className="text-[10px] text-neutral-400 text-center mt-2 font-light">
                      Simulates customer click on buyer device
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Live Toast when customer clicks */}
            {orderSent && (
              <div className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-200 shadow-md animate-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider">
                  <Sparkles className="size-3.5 text-emerald-600" />
                  <span>WhatsApp Message Composed & Sent</span>
                </div>
                <p className="mt-2 text-xs font-mono bg-white/90 dark:bg-neutral-900/90 p-2.5 rounded border border-emerald-200 dark:border-emerald-800">
                  &quot;Hello Meridian Supply! I would like to order: Studio ANC Headphones ({selectedVariant}) - ${price} USD. Could you confirm delivery?&quot;
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
