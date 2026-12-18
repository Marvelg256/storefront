import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPublicTenant, getPublicCategories, getPublicCategory, getPublicProducts } from '@/lib/public-storefront';
import { CatalogFilters } from '@/components/storefront/catalog-filters';

interface CategoryPageProps {
  params: Promise<{ storeSlug: string; categorySlug: string }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { storeSlug, categorySlug } = await params;
  const tenant = await getPublicTenant(storeSlug);

  if (!tenant) {
    notFound();
  }

  const category = await getPublicCategory(storeSlug, categorySlug);
  const categories = await getPublicCategories(storeSlug);
  const allProducts = await getPublicProducts(storeSlug);

  if (!category) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8">
      {/* Minimal Breadcrumbs */}
      <nav className="flex items-center gap-2 text-[10px] tracking-widest uppercase text-neutral-400 mb-8">
        <Link href={`/${storeSlug}`} className="hover:text-neutral-900 dark:hover:text-white transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href={`/${storeSlug}/products`} className="hover:text-neutral-900 dark:hover:text-white transition-colors">
          Catalog
        </Link>
        <span>/</span>
        <span className="text-neutral-900 dark:text-neutral-100 font-medium">
          {category.name}
        </span>
      </nav>

      {/* Editorial Category Header */}
      <div className="mb-10 sm:mb-14">
        <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
          Collection
        </span>
        <h1 className="mt-1.5 text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-neutral-900 dark:text-white">
          {category.name}
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-neutral-500 font-light max-w-xl">
          {category.description}
        </p>
      </div>

      {/* Interactive Catalog Filtered to Category */}
      <CatalogFilters
        products={allProducts}
        categories={categories}
        storeSlug={storeSlug}
        currency={tenant.currency}
        initialCategory={category.id}
        showPrices={tenant.settings.showPrices}
        showStockStatus={tenant.settings.showStockStatus}
      />
    </div>
  );
}
