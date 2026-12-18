import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { ProductCard } from '@/components/storefront/product-card';

export function EditorialSecondaryProducts({ view }: { view: PublicStorefrontView }) {
  const { business, products, settings } = view;
  const secondaryProducts = products.slice(4, 8);

  if (secondaryProducts.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="flex items-baseline justify-between border-b border-neutral-200/80 pb-5 dark:border-neutral-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">
            Catalog Archive
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white uppercase">
            More Discoveries
          </h2>
        </div>
        <Link
          href={`/${business.slug}/products`}
          className="text-xs font-bold uppercase tracking-wider text-neutral-700 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white flex items-center gap-1"
        >
          <span>See All</span>
          <ArrowRight className="size-3" />
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-4">
        {secondaryProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            storeSlug={business.slug}
            currency={settings.currency}
            showPrices={settings.showPrices}
            showStockStatus={settings.showStockStatus}
          />
        ))}
      </div>
    </section>
  );
}
