import { notFound } from 'next/navigation';
import { getPublicTenant, getPublicCategories, getPublicProducts } from '@/lib/public-storefront';
import { CatalogFilters } from '@/components/storefront/catalog-filters';

interface ProductsPageProps {
  params: Promise<{ storeSlug: string }>;
}

export default async function ProductsCatalogPage({ params }: ProductsPageProps) {
  const { storeSlug } = await params;
  const tenant = await getPublicTenant(storeSlug);

  if (!tenant) {
    notFound();
  }

  const categories = await getPublicCategories(storeSlug);
  const products = await getPublicProducts(storeSlug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      {/* Editorial Header */}
      <div className="mb-10 sm:mb-14">
        <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
          Merchandise Index
        </span>
        <h1 className="mt-1.5 text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-neutral-900 dark:text-white">
          Complete Catalog
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-neutral-500 font-light max-w-md">
          Carefully designed equipment and garments for everyday utility.
        </p>
      </div>

      {/* Interactive Filter and Product Grid */}
      <CatalogFilters
        products={products}
        categories={categories}
        storeSlug={storeSlug}
        currency={tenant.currency}
        showPrices={tenant.settings.showPrices}
        showStockStatus={tenant.settings.showStockStatus}
      />
    </div>
  );
}
