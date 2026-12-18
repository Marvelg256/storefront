import { MessageCircle, Sparkles } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function FreshStory({ view }: { view: PublicStorefrontView }) {
  const { business, content, contact, theme } = view;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber);

  const storyText = content.aboutStory || business.description;
  if (!storyText && (!content.benefits || content.benefits.length === 0)) {
    return null;
  }

  const benefits = content.benefits && content.benefits.length > 0
    ? content.benefits
    : [
        'Artisanal batch preparation',
        'Direct personal merchant customer care',
        'Seasonal and fresh local ingredients',
      ];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="rounded-3xl bg-amber-100/40 dark:bg-neutral-900 border border-amber-200/60 dark:border-neutral-800 p-8 sm:p-12 lg:p-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-8">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400">
              Our Passion & Craft
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
              The {business.name} Standard
            </h2>

            {storyText && (
              <p className="mt-4 text-sm sm:text-base text-neutral-700 dark:text-neutral-300 font-light leading-relaxed max-w-2xl">
                {storyText}
              </p>
            )}

            {/* Merchant Benefits Pills */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              {benefits.map((benefit, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold bg-white dark:bg-neutral-800 border border-amber-200/80 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 shadow-2xs"
                >
                  <Sparkles className="size-3.5 text-amber-500" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:opacity-95 transition-all text-center"
                style={{ backgroundColor: theme.accentColor || '#ea580c' }}
              >
                <MessageCircle className="size-4" />
                <span>Message Our Kitchen / Team</span>
              </a>
            )}
            <span className="text-center text-[11px] text-neutral-500 font-light">
              Chat directly on WhatsApp to confirm dietary preferences, custom orders, or daily specials.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
