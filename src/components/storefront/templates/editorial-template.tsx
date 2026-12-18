import type { PublicStorefrontView } from '@/types/storefront-view';
import { EditorialHero } from '@/components/storefront/sections/editorial-hero';
import { EditorialCategories } from '@/components/storefront/sections/editorial-categories';
import { EditorialFeaturedProducts } from '@/components/storefront/sections/editorial-featured-products';
import { EditorialCampaign } from '@/components/storefront/sections/editorial-campaign';
import { EditorialSecondaryProducts } from '@/components/storefront/sections/editorial-secondary-products';
import { EditorialContact } from '@/components/storefront/sections/editorial-contact';

export function EditorialTemplate({ view }: { view: PublicStorefrontView }) {
  return (
    <div className="flex flex-col gap-24 sm:gap-32 lg:gap-40 pb-28">
      <EditorialHero view={view} />
      <EditorialCategories view={view} />
      <EditorialFeaturedProducts view={view} />
      <EditorialCampaign view={view} />
      <EditorialSecondaryProducts view={view} />
      <EditorialContact view={view} />
    </div>
  );
}
