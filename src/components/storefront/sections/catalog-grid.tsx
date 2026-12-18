import Link from 'next/link';
import { ArrowRight, Flame } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { CatalogProductCard } from '@/components/storefront/catalog-product-card';

export function CatalogGrid({ view }: { view: PublicStorefrontView }) {
  const { business, products, settings, theme } = view;

  if (!products || products.length === 0) {
    return null;
  }

  // Pin featured products or take the first batch
  const featured = products.filter((p) => p.featured);
  const displayProducts = featured.length > 0 ? featured : products.slice(0, 8);
  const remaining = products.filter((p) => !displayProducts.some((d) => d.id === p.id));

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full space-y-12">
      {/* Featured / In Focus Items */}
      <div>
        <div className="flex items-baseline justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <Flame className="size-5 text-amber-500" />
            <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white uppercase">
              Featured Inventory
            </h2>
          </div>
          <Link
            href={`/${business.slug}/products`}
            className="text-xs font-bold uppercase tracking-wider text-neutral-600 hover:text-black dark:text-neutral-300 dark:hover:text-white flex items-center gap-1"
          >
            <span>Full Catalog ({products.length})</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {displayProducts.map((product) => (
            <CatalogProductCard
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
      </div>

      {/* Additional Catalog Inventory if exists */}
      {remaining.length > 0 && (
        <div>
          <div className="flex items-baseline justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
            <h3 className="text-base font-bold tracking-tight text-neutral-800 dark:text-neutral-200 uppercase">
              All Merchandise
            </h3>
            <Link
              href={`/${business.slug}/products`}
              className="text-xs text-neutral-500 hover:underline"
            >
              View complete list
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {remaining.slice(0, 10).map((product) => (
              <CatalogProductCard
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
        </div>
      )}
    </section>
  );
}
