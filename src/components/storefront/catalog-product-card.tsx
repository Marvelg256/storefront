import Link from 'next/link';
import Image from 'next/image';
import { Product, Tenant } from '@/types/storefront';

interface CatalogProductCardProps {
  product: Product;
  storeSlug: string;
  currency: Tenant['currency'];
  showPrices?: boolean;
  showStockStatus?: boolean;
  accentColor?: string;
}

export function CatalogProductCard({
  product,
  storeSlug,
  currency,
  showPrices = true,
  showStockStatus = true,
  accentColor = '#0f172a',
}: CatalogProductCardProps) {
  const primaryImage = product.images[0]?.url;
  const isSoldOut = product.stockStatus === 'sold_out';

  const formatPrice = (amount: number | null) => {
    if (amount === null) return 'Inquire for Price';
    return `${currency.symbol}${amount.toLocaleString()}`;
  };

  return (
    <Link
      href={`/${storeSlug}/products/${product.slug}`}
      className="group flex flex-col bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-lg p-3 hover:border-neutral-400 dark:hover:border-neutral-700 hover:shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
    >
      {/* Product Image with square aspect ratio and subtle container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-md bg-neutral-100 dark:bg-neutral-800/80">
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={product.images[0]?.alt || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            className={`object-cover object-center transition-transform duration-300 group-hover:scale-105 ${
              isSoldOut ? 'opacity-40 grayscale' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-neutral-400 text-xs font-mono">
            No image
          </div>
        )}

        {/* Stock Pill in top-left */}
        {showStockStatus && (
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {isSoldOut && (
              <span className="bg-neutral-900 text-white text-[10px] font-semibold uppercase px-2 py-0.5 rounded">
                Sold Out
              </span>
            )}
            {product.stockStatus === 'low_stock' && (
              <span className="bg-amber-100 text-amber-900 text-[10px] font-semibold uppercase px-2 py-0.5 rounded border border-amber-300">
                Low Stock
              </span>
            )}
            {product.stockStatus === 'made_to_order' && (
              <span className="bg-blue-100 text-blue-900 text-[10px] font-semibold uppercase px-2 py-0.5 rounded border border-blue-300">
                Made to Order
              </span>
            )}
          </div>
        )}

        {/* Featured Tag */}
        {product.featured && (
          <div className="absolute top-2 right-2">
            <span
              className="text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs"
              style={{ backgroundColor: accentColor }}
            >
              Featured
            </span>
          </div>
        )}
      </div>

      {/* Information Block */}
      <div className="mt-2.5 flex flex-col flex-1 justify-between gap-1">
        <div>
          {product.categoryName && (
            <span className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider line-clamp-1">
              {product.categoryName}
            </span>
          )}
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-tight">
            {product.name}
          </h3>
        </div>

        {/* Price & Action */}
        <div className="mt-2 pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-baseline justify-between gap-2">
          {showPrices ? (
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span
                className={`text-sm font-bold ${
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
          ) : (
            <span className="text-xs text-neutral-500 font-medium">Pricing upon inquiry</span>
          )}
          <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 group-hover:translate-x-0.5 transition-transform">
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}
