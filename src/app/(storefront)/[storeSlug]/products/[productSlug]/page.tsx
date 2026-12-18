import { notFound } from 'next/navigation';
import { getPublicTenant, getPublicProduct, getPublicProducts } from '@/lib/public-storefront';
import { ProductDetailView } from '@/components/storefront/product-detail-view';
import { ProductCard } from '@/components/storefront/product-card';

interface ProductDetailPageProps {
  params: Promise<{ storeSlug: string; productSlug: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { storeSlug, productSlug } = await params;
  const tenant = await getPublicTenant(storeSlug);

  if (!tenant) {
    notFound();
  }

  const product = await getPublicProduct(storeSlug, productSlug);

  if (!product) {
    notFound();
  }

  // Related products from same store (excluding current product)
  const allProducts = await getPublicProducts(storeSlug);
  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Interactive Detail View */}
      <ProductDetailView product={product} tenant={tenant} storeSlug={storeSlug} />

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="mt-28 sm:mt-36 border-t border-neutral-200/60 pt-16 sm:pt-20 dark:border-neutral-800">
          <div className="flex items-baseline justify-between mb-10 border-b border-neutral-200/60 pb-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                Related Merchandise
              </span>
              <h2 className="mt-1 text-lg sm:text-xl font-normal tracking-tight text-neutral-900 dark:text-white">
                You May Also Appreciate
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                storeSlug={storeSlug}
                currency={tenant.currency}
                showPrices={tenant.settings.showPrices}
                showStockStatus={tenant.settings.showStockStatus}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
