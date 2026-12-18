import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function ServiceOfferings({ view }: { view: PublicStorefrontView }) {
  const { business, products, settings, contact } = view;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber);

  // If the service business has products or services listed in products table:
  if (!products || products.length === 0) {
    return null;
  }

  const formatPrice = (amount: number | null) => {
    if (amount === null) return 'Custom Quote';
    return `${settings.currency.symbol}${amount.toLocaleString()}`;
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">
            Offerings & Rates
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Available Services & Packages
          </h2>
        </div>
        <Link
          href={`/${business.slug}/products`}
          className="text-xs font-semibold text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white flex items-center gap-1"
        >
          <span>View All Offerings ({products.length})</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between p-6 rounded-xl border border-neutral-200/90 bg-white dark:bg-neutral-900 dark:border-neutral-800 shadow-xs hover:border-neutral-400 dark:hover:border-neutral-700 transition-all"
          >
            <div>
              {item.categoryName && (
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  {item.categoryName}
                </span>
              )}
              <h3 className="mt-1 text-lg font-bold text-neutral-900 dark:text-white">
                {item.name}
              </h3>
              {item.description && (
                <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 font-light leading-relaxed line-clamp-3">
                  {item.description}
                </p>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-neutral-400 block">Rate / Price</span>
                <span className="text-base font-extrabold text-neutral-900 dark:text-white">
                  {formatPrice(item.price)}
                </span>
              </div>

              {whatsappUrl && (
                <a
                  href={`${whatsappUrl}?text=${encodeURIComponent(`Hello, I would like to inquire about booking/details for: ${item.name}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 transition-colors shadow-2xs"
                >
                  <MessageCircle className="size-3.5" />
                  <span>Book / Inquire</span>
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
