import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { ProductCard } from '@/components/storefront/product-card';

export function EditorialFeaturedProducts({ view }: { view: PublicStorefrontView }) {
  const { business, theme, products, settings } = view;

  if (!products || products.length === 0) {
    return null;
  }

  const featuredProduct = products.find((p) => p.featured) || products[0];
  const supportingProducts = products.filter((p) => p.id !== featuredProduct?.id).slice(0, 3);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="border-b border-neutral-200/80 pb-5 dark:border-neutral-800 flex items-baseline justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">
            Selection
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white uppercase">
            Merchandise in Focus
          </h2>
        </div>
        <Link
          href={`/${business.slug}/products`}
          className="text-xs font-bold uppercase tracking-wider text-neutral-700 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white flex items-center gap-1"
        >
          <span>All Products</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Major Featured Product (6 cols on lg) */}
        {featuredProduct && (
          <div className="lg:col-span-6 flex flex-col">
            <Link
              href={`/${business.slug}/products/${featuredProduct.slug}`}
              className="group block relative aspect-[4/5] w-full overflow-hidden rounded-[3px] bg-[#EDE9E3] dark:bg-neutral-800"
            >
              {featuredProduct.images[0]?.url ? (
                <Image
                  src={featuredProduct.images[0].url}
                  alt={featuredProduct.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-103"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-neutral-400 text-xs font-light">
                  {featuredProduct.name}
                </div>
              )}
              <div className="absolute top-4 left-4">
                <span
                  className="text-white text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-[2px] shadow-sm"
                  style={{ backgroundColor: theme.accentColor }}
                >
                  Flagship Piece
                </span>
              </div>
            </Link>

            <div className="mt-5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-neutral-400">
                <span>{featuredProduct.categoryName}</span>
                {settings.showPrices && featuredProduct.price !== null && (
                  <span className="text-base font-bold text-neutral-900 dark:text-white">
                    {settings.currency.symbol}{featuredProduct.price.toLocaleString()}
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">
                {featuredProduct.name}
              </h3>
              {featuredProduct.description && (
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
                  {featuredProduct.description}
                </p>
              )}
              <div className="mt-3">
                <Link
                  href={`/${business.slug}/products/${featuredProduct.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white underline underline-offset-4 hover:opacity-75"
                >
                  <span>View Product Details</span>
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Supporting Merchandise (6 cols on lg) */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10">
          {supportingProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              storeSlug={business.slug}
              currency={settings.currency}
              showPrices={settings.showPrices}
              showStockStatus={settings.showStockStatus}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
