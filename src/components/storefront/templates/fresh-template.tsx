import type { PublicStorefrontView } from '@/types/storefront-view';
import { FreshHero } from '@/components/storefront/sections/fresh-hero';
import { FreshCategories } from '@/components/storefront/sections/fresh-categories';
import { FreshFeaturedProducts } from '@/components/storefront/sections/fresh-featured-products';
import { EditorialCampaign } from '@/components/storefront/sections/editorial-campaign';
import { FreshStory } from '@/components/storefront/sections/fresh-story';
import { EditorialContact } from '@/components/storefront/sections/editorial-contact';

export function FreshTemplate({ view }: { view: PublicStorefrontView }) {
  return (
    <div className="flex flex-col gap-16 sm:gap-24 lg:gap-32 pb-28 bg-white dark:bg-neutral-950">
      <FreshHero view={view} />
      <FreshCategories view={view} />
      <FreshFeaturedProducts view={view} />
      {/* Campaign if configured or hero image present */}
      {(view.content.campaignTitle || view.content.campaignDescription || view.theme.heroImage) && (
        <EditorialCampaign view={view} />
      )}
      <FreshStory view={view} />
      <EditorialContact view={view} />
    </div>
  );
}
