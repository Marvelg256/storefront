'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Product, Tenant } from '@/types/storefront';
import { ImageGallery } from '@/components/storefront/image-gallery';
import { WhatsAppButton } from '@/components/storefront/whatsapp-button';

interface ProductDetailViewProps {
  product: Product;
  tenant: Tenant;
  storeSlug: string;
}

export function ProductDetailView({ product, tenant, storeSlug }: ProductDetailViewProps) {
  // Default variant selections
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (product.variants) {
      product.variants.forEach((v) => {
        if (v.options.length > 0) {
          initial[v.name] = v.options[0];
        }
      });
    }
    return initial;
  });

  const handleVariantSelect = (variantName: string, option: string) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [variantName]: option,
    }));
  };

  const isSoldOut = product.stockStatus === 'sold_out';

  const formatPrice = (amount: number | null) => {
    if (amount === null) return 'Price on Request';
    return `${tenant.currency.symbol}${amount.toLocaleString()}`;
  };

  return (
    <div className="flex flex-col gap-10 sm:gap-14">
      {/* Minimal Breadcrumb */}
      <nav className="flex items-center gap-2 text-[10px] tracking-widest uppercase text-neutral-400">
        <Link href={`/${storeSlug}`} className="hover:text-neutral-900 dark:hover:text-white transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href={`/${storeSlug}/products`} className="hover:text-neutral-900 dark:hover:text-white transition-colors">
          Catalog
        </Link>
        <span>/</span>
        <Link
          href={`/${storeSlug}/category/${product.categorySlug || product.categoryId}`}
          className="hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          {product.categoryName}
        </Link>
      </nav>

      {/* Main Product Layout: 2 Columns */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
        {/* Left Column: Image Presentation (7 cols on lg) */}
        <div className="lg:col-span-7">
          <ImageGallery images={product.images} productName={product.name} />
        </div>

        {/* Right Column: Information & Conversion Action (5 cols on lg) */}
        <div className="flex flex-col gap-8 lg:col-span-5 lg:sticky lg:top-28">
          {/* 1. Identity & Pricing */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-neutral-400">
              <span>{product.categoryName}</span>
              {isSoldOut && (
                <span className="text-neutral-900 dark:text-white font-medium">Sold Out</span>
              )}
              {product.stockStatus === 'low_stock' && (
                <span className="text-amber-700 dark:text-amber-400 font-medium">Limited Inventory</span>
              )}
              {product.stockStatus === 'made_to_order' && (
                <span className="text-neutral-600 dark:text-neutral-300 font-medium">Made to Order</span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight text-neutral-900 dark:text-white leading-tight">
              {product.name}
            </h1>

            {product.tagline && (
              <p className="text-xs sm:text-sm text-neutral-500 font-light">
                {product.tagline}
              </p>
            )}

            {/* Price Presentation */}
            {tenant.settings.showPrices && (
              <div className="mt-2 flex items-baseline gap-3">
                <span
                  className={`text-xl sm:text-2xl font-normal ${
                    isSoldOut ? 'text-neutral-400 line-through' : 'text-neutral-900 dark:text-white'
                  }`}
                >
                  {formatPrice(product.price)}
                </span>
                {product.compareAtPrice && product.price && !isSoldOut && (
                  <span className="text-sm text-neutral-400 line-through font-light">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 2. Product Description */}
          <div className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 font-light leading-relaxed border-t border-neutral-200/60 pt-6 dark:border-neutral-800">
            <p>{product.description}</p>
          </div>

          {/* 3. Interactive Variant Selectors */}
          {product.variants && product.variants.length > 0 && !isSoldOut && (
            <div className="flex flex-col gap-5 border-t border-neutral-200/60 pt-6 dark:border-neutral-800">
              {product.variants.map((variant) => (
                <div key={variant.id} className="flex flex-col gap-2.5">
                  <div className="flex justify-between text-[11px] tracking-wider uppercase font-medium">
                    <span className="text-neutral-900 dark:text-white">{variant.name}</span>
                    <span className="text-neutral-400 font-normal">
                      {selectedVariants[variant.name]}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((opt) => {
                      const isSelected = selectedVariants[variant.name] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleVariantSelect(variant.name, opt)}
                          className={`rounded-[2px] px-3.5 py-2 text-xs font-normal transition-all focus:outline-none ${
                            isSelected
                              ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                              : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200/70 dark:bg-neutral-800 dark:text-neutral-200'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. Primary Conversion Action: WhatsApp Ordering */}
          <div className="flex flex-col gap-3 pt-2">
            <WhatsAppButton
              product={product}
              tenant={tenant}
              selectedVariants={selectedVariants}
              size="lg"
            />
            <p className="text-center text-[10px] uppercase tracking-widest text-neutral-400 font-light">
              Direct checkout & inquiries via WhatsApp with {tenant.name}
            </p>
          </div>

          {/* 5. Secondary Specifications (Clean, visually receding hairline list) */}
          {product.specs && product.specs.length > 0 && (
            <div className="border-t border-neutral-200/60 pt-6 dark:border-neutral-800">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400 block mb-3">
                Details & Specifications
              </span>
              <dl className="divide-y divide-neutral-200/40 dark:divide-neutral-800/60 text-xs">
                {product.specs.map((spec, index) => (
                  <div key={index} className="py-2.5 flex justify-between gap-4 font-light">
                    <dt className="text-neutral-500">{spec.label}</dt>
                    <dd className="text-neutral-900 dark:text-white font-normal text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
