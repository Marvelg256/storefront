import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, MessageCircle, Sparkles } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function FreshHero({ view }: { view: PublicStorefrontView }) {
  const { business, theme, content, contact, products } = view;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber);
  const featuredProduct = products.find((p) => p.featured) || products[0];

  const heroImageSrc = theme.heroImage || featuredProduct?.images[0]?.url;

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-amber-50/60 via-orange-50/30 to-white dark:from-neutral-900 dark:via-neutral-950 dark:to-neutral-950 border-b border-amber-100/80 dark:border-neutral-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Text Block */}
          <div className="lg:col-span-7 flex flex-col items-start">
            {/* Friendly Badge */}
            <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold text-amber-900 bg-amber-100/90 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 shadow-2xs">
              <Sparkles className="size-3.5 text-amber-600 dark:text-amber-400" />
              <span>{content.campaignBadge || (business.tagline ? business.tagline : 'Fresh Daily & Handcrafted')}</span>
            </div>

            <h1 className="mt-4 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-[1.08]">
              {content.heroHeadline || business.name}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-neutral-700 dark:text-neutral-300 font-normal leading-relaxed max-w-xl">
              {content.heroSubheadline || business.description || 'Welcome! We curate fresh, artisanal offerings made with care every single day.'}
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href={`/${business.slug}/products`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-md hover:opacity-95 transition-all hover:scale-102"
                style={{ backgroundColor: theme.accentColor || '#ea580c' }}
              >
                <span>{content.ctaLabel || 'Order on WhatsApp'}</span>
                <ArrowRight className="size-4" />
              </Link>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-amber-200 bg-white/90 text-xs font-bold text-neutral-800 hover:bg-amber-50/50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 transition-colors shadow-2xs"
                >
                  <MessageCircle className="size-4 text-emerald-600" />
                  <span>Chat Direct</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Visual Image Hero */}
          <div className="lg:col-span-5 w-full">
            <div className="relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/3] w-full rounded-3xl overflow-hidden shadow-xl border-4 border-white dark:border-neutral-800 bg-amber-100/50">
              {heroImageSrc ? (
                <Image
                  src={heroImageSrc}
                  alt={business.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-amber-800/40 text-sm font-bold uppercase tracking-wider">
                  {business.name}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
