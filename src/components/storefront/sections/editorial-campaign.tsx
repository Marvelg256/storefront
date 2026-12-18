import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, MessageCircle } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function EditorialCampaign({ view }: { view: PublicStorefrontView }) {
  const { business, theme, content, contact } = view;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber);

  const campaignTitle = content.campaignTitle || (business.tagline ? business.tagline.toUpperCase() : 'DIRECT MERCHANT CRAFT');
  const campaignDescription =
    content.campaignDescription ||
    business.description ||
    'Authentic merchandise curated directly by our team. Inquire directly on WhatsApp for personal sizing and order confirmation.';

  const campaignImageSrc = content.campaignImage || theme.heroImage;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div
        className="relative overflow-hidden rounded-[6px] p-8 sm:p-14 lg:p-20 text-white shadow-xl"
        style={{ backgroundColor: theme.accentColor }}
      >
        {/* Subtle Ambient Radial Overlay */}
        <div className="absolute inset-0 bg-black/15 pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 flex flex-col">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-white/80">
              Philosophy & Craft
            </span>
            <h2 className="mt-3 text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.02] uppercase text-white">
              {campaignTitle}
            </h2>
            <p className="mt-5 text-sm sm:text-base text-white/85 font-light leading-relaxed max-w-xl">
              {campaignDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[3px] bg-white px-7 py-4 text-xs font-bold uppercase tracking-wider text-neutral-900 shadow-md hover:bg-neutral-100 transition-colors"
                >
                  <MessageCircle className="size-4 text-emerald-600" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}
              <Link
                href={`/${business.slug}/products`}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white underline underline-offset-4 hover:text-white/80 transition-colors"
              >
                <span>Browse All Goods</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          {/* Campaign Visual Frame */}
          <div className="lg:col-span-5 w-full">
            <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] w-full overflow-hidden rounded-[4px] shadow-2xl border-2 border-white/20 bg-black/20">
              {campaignImageSrc ? (
                <Image
                  src={campaignImageSrc}
                  alt={business.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/60 text-xs font-light tracking-widest uppercase">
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
