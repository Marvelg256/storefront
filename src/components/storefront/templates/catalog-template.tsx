import type { PublicStorefrontView } from '@/types/storefront-view';
import { CatalogHero } from '@/components/storefront/sections/catalog-hero';
import { CatalogCategories } from '@/components/storefront/sections/catalog-categories';
import { CatalogGrid } from '@/components/storefront/sections/catalog-grid';
import { CatalogBenefits } from '@/components/storefront/sections/catalog-benefits';
import { EditorialContact } from '@/components/storefront/sections/editorial-contact';

export function CatalogTemplate({ view }: { view: PublicStorefrontView }) {
  return (
    <div className="flex flex-col gap-12 sm:gap-16 lg:gap-20 pb-24 bg-neutral-50/40 dark:bg-neutral-950">
      <CatalogHero view={view} />
      <CatalogCategories view={view} />
      <CatalogGrid view={view} />
      <CatalogBenefits view={view} />
      <EditorialContact view={view} />
    </div>
  );
}
