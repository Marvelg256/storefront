import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, MessageCircle, Sparkles } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function EditorialHero({ view }: { view: PublicStorefrontView }) {
  const { business, theme, content, contact, products, settings } = view;
  const featuredProduct = products.find((p) => p.featured) || products[0];
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber);

  const heroImageSrc = theme.heroImage || featuredProduct?.images[0]?.url;

  return (
    <section className="relative w-full overflow-hidden bg-[#F6F4EE] dark:bg-neutral-900 border-b border-neutral-200/60 dark:border-neutral-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Content Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-start z-10">
            {/* Badge with Merchant Accent */}
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] border border-neutral-300/80 bg-white/80 dark:bg-neutral-800/80 dark:border-neutral-700 shadow-2xs backdrop-blur-xs">
              <span
                className="size-2 rounded-full animate-pulse"
                style={{ backgroundColor: theme.accentColor }}
              />
              <span className="text-neutral-800 dark:text-neutral-200">
                {content.campaignBadge || (business.tagline ? business.tagline : 'Curated Selection')}
              </span>
            </div>

            {/* Expressive Headline */}
            <h1 className="mt-6 text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-[0.98] uppercase">
              {content.heroHeadline || business.name}
            </h1>

            <p className="mt-6 text-base sm:text-lg text-neutral-600 dark:text-neutral-300 font-light leading-relaxed max-w-xl">
              {content.heroSubheadline || business.description || 'Welcome to our verified merchant catalog.'}
            </p>

            {/* Action Buttons */}
            <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4">
              <Link
                href={`/${business.slug}/products`}
                className="group inline-flex items-center gap-2.5 rounded-[3px] px-7 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all hover:opacity-90 active:scale-[0.99]"
                style={{ backgroundColor: theme.accentColor }}
              >
                <span>Explore Catalog</span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[3px] border border-neutral-300 bg-white/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:bg-white dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 transition-colors shadow-2xs"
                >
                  <MessageCircle className="size-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Order via WhatsApp</span>
                </a>
              )}
            </div>

            {/* Subhead Micro-assurance bar: Honest, structural assurances */}
            <div className="mt-12 flex flex-wrap items-center gap-6 sm:gap-10 border-t border-neutral-200/80 pt-6 text-[11px] font-medium uppercase tracking-wider text-neutral-600 dark:text-neutral-400 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <Sparkles className="size-3 text-neutral-400" />
                <span>Independent Merchant</span>
              </div>
              <span>•</span>
              <div>Direct Concierge Ordering</div>
              <span>•</span>
              <div>Verified Merchant Catalog</div>
            </div>
          </div>

          {/* Right Asymmetric Campaign Visual (5 cols) */}
          <div className="lg:col-span-5 relative w-full">
            {/* Decorative Accent Glow Behind Image */}
            <div
              className="absolute -top-6 -right-6 w-72 h-72 rounded-full opacity-20 blur-3xl pointer-events-none"
              style={{ backgroundColor: theme.accentColor }}
            />

            <div className="relative aspect-[4/5] sm:aspect-[3/4] lg:aspect-[4/5] w-full overflow-hidden rounded-[4px] shadow-2xl bg-neutral-200 dark:bg-neutral-800">
              {heroImageSrc ? (
                <Image
                  src={heroImageSrc}
                  alt={business.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover object-center transition-transform duration-1000 ease-out hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-neutral-400 text-xs font-light">
                  No showcase photograph
                </div>
              )}

              {/* Overlaid Merchandise Pill */}
              {featuredProduct && (
                <Link
                  href={`/${business.slug}/products/${featuredProduct.slug}`}
                  className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-[3px] bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md p-4 shadow-lg border border-neutral-200/60 dark:border-neutral-800 transition-all hover:bg-white"
                >
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                      Spotlight
                    </span>
                    <h2 className="text-xs font-semibold text-neutral-900 dark:text-white truncate max-w-[180px] sm:max-w-[220px]">
                      {featuredProduct.name}
                    </h2>
                  </div>
                  {settings.showPrices && featuredProduct.price !== null && (
                    <span className="text-xs font-bold text-neutral-900 dark:text-white shrink-0 ml-2">
                      {settings.currency.symbol}{featuredProduct.price.toLocaleString()} →
                    </span>
                  )}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
