import Link from 'next/link';
import Image from 'next/image';
import { Product, Tenant } from '@/types/storefront';

interface ProductCardProps {
  product: Product;
  storeSlug: string;
  currency: Tenant['currency'];
  showPrices?: boolean;
  showStockStatus?: boolean;
}

export function ProductCard({
  product,
  storeSlug,
  currency,
  showPrices = true,
  showStockStatus = true,
}: ProductCardProps) {
  const primaryImage = product.images[0]?.url;
  const isSoldOut = product.stockStatus === 'sold_out';

  const formatPrice = (amount: number | null) => {
    if (amount === null) return 'Inquire for Price';
    return `${currency.symbol}${amount.toLocaleString()}`;
  };

  return (
    <Link
      href={`/${storeSlug}/products/${product.slug}`}
      className="group flex flex-col focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-900"
    >
      {/* Editorial Image Presentation (No heavy borders, pure product focus) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[#F1EFEA] dark:bg-neutral-900">
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={product.images[0]?.alt || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
              isSoldOut ? 'opacity-50 grayscale-[40%]' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-neutral-400 text-xs font-light">
            No photograph
          </div>
        )}

        {/* Quiet Typographic Status Indicator (Restrained, not decorative) */}
        {showStockStatus && (
          <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-none">
            {isSoldOut && (
              <span className="bg-neutral-900/90 text-white text-[9px] font-medium tracking-widest uppercase px-2 py-0.5 rounded-[2px] backdrop-blur-xs">
                Sold Out
              </span>
            )}
            {product.stockStatus === 'low_stock' && (
              <span className="bg-white/90 text-neutral-800 text-[9px] font-medium tracking-widest uppercase px-2 py-0.5 rounded-[2px] backdrop-blur-xs border border-neutral-200/50 shadow-2xs">
                Low Stock
              </span>
            )}
            {product.stockStatus === 'made_to_order' && (
              <span className="bg-white/90 text-neutral-800 text-[9px] font-medium tracking-widest uppercase px-2 py-0.5 rounded-[2px] backdrop-blur-xs border border-neutral-200/50 shadow-2xs">
                Made to Order
              </span>
            )}
          </div>
        )}
      </div>

      {/* Merchandising Details */}
      <div className="mt-3.5 flex flex-col gap-1 text-left">
        <div className="flex items-center justify-between text-[10px] tracking-widest uppercase text-neutral-600 font-medium">
          <span>{product.categoryName}</span>
          {product.variants && product.variants.length > 0 && (
            <span className="text-neutral-500 font-normal">
              {product.variants.reduce((acc, v) => acc + v.options.length, 0)} options
            </span>
          )}
        </div>

        <h3 className="text-[13px] sm:text-sm font-normal text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-600 dark:group-hover:text-neutral-400 transition-colors line-clamp-1 leading-snug">
          {product.name}
        </h3>

        {showPrices && (
          <div className="mt-0.5 flex items-baseline gap-2">
            <span
              className={`text-[13px] sm:text-sm font-medium ${
                isSoldOut ? 'text-neutral-400 line-through' : 'text-neutral-900 dark:text-white'
              }`}
            >
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.price && !isSoldOut && (
              <span className="text-xs text-neutral-600 line-through font-normal">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
