import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { FreshProductCard } from '@/components/storefront/fresh-product-card';

export function FreshFeaturedProducts({ view }: { view: PublicStorefrontView }) {
  const { business, products, settings, theme } = view;

  if (!products || products.length === 0) {
    return null;
  }

  // Highlights: featured items or first set
  const featured = products.filter((p) => p.featured);
  const displayProducts = featured.length > 0 ? featured : products.slice(0, 6);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-amber-200/70 dark:border-neutral-800 gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
            Handcrafted & Daily Selections
          </span>
          <h2 className="mt-1 text-2xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Today&apos;s Highlights
          </h2>
        </div>
        <Link
          href={`/${business.slug}/products`}
          className="text-xs font-bold text-amber-800 dark:text-amber-400 hover:underline flex items-center gap-1"
        >
          <span>See Full Menu / Catalog</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {displayProducts.map((product) => (
          <FreshProductCard
            key={product.id}
            product={product}
            storeSlug={business.slug}
            currency={settings.currency}
            showPrices={settings.showPrices}
            showStockStatus={settings.showStockStatus}
            accentColor={theme.accentColor}
          />
        ))}
      </div>
    </section>
  );
}
