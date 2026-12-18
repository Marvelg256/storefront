import Link from 'next/link';
import Image from 'next/image';
import { Product, Tenant } from '@/types/storefront';

interface FreshProductCardProps {
  product: Product;
  storeSlug: string;
  currency: Tenant['currency'];
  showPrices?: boolean;
  showStockStatus?: boolean;
  accentColor?: string;
}

export function FreshProductCard({
  product,
  storeSlug,
  currency,
  showPrices = true,
  showStockStatus = true,
  accentColor = '#16a34a',
}: FreshProductCardProps) {
  const primaryImage = product.images[0]?.url;
  const isSoldOut = product.stockStatus === 'sold_out';

  const formatPrice = (amount: number | null) => {
    if (amount === null) return 'Inquire';
    return `${currency.symbol}${amount.toLocaleString()}`;
  };

  return (
    <Link
      href={`/${storeSlug}/products/${product.slug}`}
      className="group relative flex flex-col bg-amber-50/20 dark:bg-neutral-900 border border-amber-200/50 dark:border-neutral-800 rounded-2xl overflow-hidden hover:border-amber-400 dark:hover:border-neutral-700 transition-all hover:shadow-md focus-visible:outline-none"
    >
      {/* Visual Image Container with rounded top and warm background */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-amber-100/30 dark:bg-neutral-800">
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={product.images[0]?.alt || product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105 ${
              isSoldOut ? 'opacity-50 grayscale' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-amber-700/60 dark:text-neutral-500 text-sm font-medium">
            {product.name}
          </div>
        )}

        {/* Status Pills */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.featured && (
            <span
              className="text-white text-[11px] font-bold tracking-wide px-2.5 py-0.5 rounded-full shadow-xs"
              style={{ backgroundColor: accentColor }}
            >
              Fresh Pick
            </span>
          )}
          {showStockStatus && product.stockStatus === 'low_stock' && (
            <span className="bg-amber-500 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full shadow-xs">
              Limited Today
            </span>
          )}
          {showStockStatus && isSoldOut && (
            <span className="bg-neutral-800 text-white text-[11px] font-medium px-2 py-0.5 rounded-full">
              Sold Out
            </span>
          )}
        </div>
      </div>

      {/* Merchandising Details */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          {product.categoryName && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-900/60 dark:text-amber-400/70">
              {product.categoryName}
            </span>
          )}
          <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors line-clamp-1 mt-0.5">
            {product.name}
          </h3>
          {product.tagline && (
            <p className="text-xs text-neutral-600 dark:text-neutral-400 font-light line-clamp-2 mt-1">
              {product.tagline}
            </p>
          )}
        </div>

        {/* Price & Action Badge */}
        <div className="mt-4 pt-3 border-t border-amber-100 dark:border-neutral-800 flex items-center justify-between">
          {showPrices && (
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-base font-extrabold ${
                  isSoldOut ? 'text-neutral-400 line-through' : 'text-neutral-900 dark:text-white'
                }`}
              >
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && product.price && !isSoldOut && (
                <span className="text-xs text-neutral-400 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>
          )}
          <span className="inline-flex items-center text-xs font-bold text-amber-900 dark:text-amber-300 group-hover:translate-x-1 transition-transform">
            Details →
          </span>
        </div>
      </div>
    </Link>
  );
}
