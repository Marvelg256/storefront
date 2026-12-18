'use client';

import Image from 'next/image';
import { useInView } from '@/lib/use-in-view';

const industries = [
  {
    title: 'Fashion & Apparel',
    subtitle: 'Streetwear, tailoring, footwear & seasonal drops',
    aspect: 'tall', // 2-row span on desktop
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1000&auto=format&fit=crop',
    tag: 'Lookbook & Fit',
    description: 'High-res lookbook presentation with size and fabric variant selectors. Zero cluttered sidebars.',
  },
  {
    title: 'Electronics & Audio',
    subtitle: 'Personal audio, desktop gear & peripherals',
    aspect: 'wide',
    imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=1000&auto=format&fit=crop',
    tag: 'Tech Specs',
    description: 'Receding technical specifications table paired with tactile macro photography.',
  },
  {
    title: 'Home & Crafted Objects',
    subtitle: 'Ceramics, lighting, glassware & bespoke furniture',
    aspect: 'square',
    imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?q=80&w=800&auto=format&fit=crop',
    tag: 'Made to Order',
    description: 'Bespoke item support with custom dimensions and direct WhatsApp commission inquiries.',
  },
  {
    title: 'Beauty & Apothecary',
    subtitle: 'Organic skincare, fragrances & botanical wellness',
    aspect: 'square',
    imageUrl: 'https://images.unsplash.com/photo-1608248597359-0524419985a1?q=80&w=800&auto=format&fit=crop',
    tag: 'Botanical Goods',
    description: 'Clean ingredient disclosures and curated collection spotlights for sensory products.',
  },
  {
    title: 'Campus & Everyday Retail',
    subtitle: 'Stationery, bags, daily carry & student essentials',
    aspect: 'wide',
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=1000&auto=format&fit=crop',
    tag: 'Everyday Essentials',
    description: 'High-velocity inventory management for independent local vendors and student entrepreneurs.',
  },
];

export function PlatformIndustries() {
  const [sectionRef, inView] = useInView({ threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  return (
    <section
      id="industries"
      ref={sectionRef}
      className="relative py-24 sm:py-32 lg:py-40 bg-[#FAF9F6] dark:bg-neutral-900/40 border-b border-neutral-200/70 dark:border-neutral-800 overflow-hidden shadow-[0_12px_24px_-8px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_24px_-8px_rgba(0,0,0,0.3)] z-0"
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
        {/* Section Title */}
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">
            Sector Versatility
          </span>
          <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white uppercase">
            Built for Any Physical Merchandise
          </h2>
          <p className="mt-4 text-base text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
            From atelier studios and fashion labels to electronics importers and campus shops. Storefront adapts seamlessly to your product category.
          </p>
        </div>

        {/* Asymmetric Visual Grid */}
        <div className="mt-14 sm:mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Fashion (Tall card) */}
          <div
            className={`group relative sm:col-span-2 lg:col-span-1 lg:row-span-2 overflow-hidden rounded-2xl bg-neutral-900 text-white min-h-[440px] lg:min-h-[580px] shadow-lg flex flex-col justify-end p-8 transition-all duration-700 ease-out delay-75 motion-reduce:transform-none motion-reduce:opacity-100 ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-2'
            }`}
          >
            <Image
              src={industries[0].imageUrl}
              alt={industries[0].title}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover object-center opacity-80 transition-transform duration-1000 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/70 bg-white/10 px-2.5 py-1 rounded backdrop-blur-xs">
                {industries[0].tag}
              </span>
              <h3 className="mt-4 text-2xl font-bold uppercase tracking-tight text-white">
                {industries[0].title}
              </h3>
              <p className="mt-1 text-xs text-white/80 font-medium">
                {industries[0].subtitle}
              </p>
              <p className="mt-3 text-xs text-white/70 font-light leading-relaxed">
                {industries[0].description}
              </p>
            </div>
          </div>

          {/* Card 2: Electronics (Wide card) */}
          <div
            className={`group relative sm:col-span-2 lg:col-span-2 overflow-hidden rounded-2xl bg-neutral-900 text-white min-h-[300px] shadow-lg flex flex-col justify-end p-8 transition-all duration-700 ease-out delay-150 motion-reduce:transform-none motion-reduce:opacity-100 ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-2'
            }`}
          >
            <Image
              src={industries[1].imageUrl}
              alt={industries[1].title}
              fill
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover object-center opacity-80 transition-transform duration-1000 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="relative z-10 max-w-lg">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/70 bg-white/10 px-2.5 py-1 rounded backdrop-blur-xs">
                {industries[1].tag}
              </span>
              <h3 className="mt-3 text-2xl font-bold uppercase tracking-tight text-white">
                {industries[1].title}
              </h3>
              <p className="mt-1 text-xs text-white/80 font-medium">
                {industries[1].subtitle}
              </p>
              <p className="mt-2 text-xs text-white/70 font-light leading-relaxed">
                {industries[1].description}
              </p>
            </div>
          </div>

          {/* Card 3: Home & Living (Square) */}
          <div
            className={`group relative overflow-hidden rounded-2xl bg-neutral-900 text-white min-h-[300px] shadow-lg flex flex-col justify-end p-7 transition-all duration-700 ease-out delay-225 motion-reduce:transform-none motion-reduce:opacity-100 ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-2'
            }`}
          >
            <Image
              src={industries[2].imageUrl}
              alt={industries[2].title}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover object-center opacity-80 transition-transform duration-1000 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/70 bg-white/10 px-2 py-0.5 rounded">
                {industries[2].tag}
              </span>
              <h3 className="mt-3 text-lg font-bold uppercase tracking-tight text-white">
                {industries[2].title}
              </h3>
              <p className="mt-2 text-xs text-white/70 font-light leading-relaxed">
                {industries[2].description}
              </p>
            </div>
          </div>

          {/* Card 4: Beauty & Apothecary (Square) */}
          <div
            className={`group relative overflow-hidden rounded-2xl bg-neutral-900 text-white min-h-[300px] shadow-lg flex flex-col justify-end p-7 transition-all duration-700 ease-out delay-300 motion-reduce:transform-none motion-reduce:opacity-100 ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-2'
            }`}
          >
            <Image
              src={industries[3].imageUrl}
              alt={industries[3].title}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover object-center opacity-80 transition-transform duration-1000 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/70 bg-white/10 px-2 py-0.5 rounded">
                {industries[3].tag}
              </span>
              <h3 className="mt-3 text-lg font-bold uppercase tracking-tight text-white">
                {industries[3].title}
              </h3>
              <p className="mt-2 text-xs text-white/70 font-light leading-relaxed">
                {industries[3].description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
