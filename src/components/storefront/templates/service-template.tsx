import type { PublicStorefrontView } from '@/types/storefront-view';
import { ServiceHero } from '@/components/storefront/sections/service-hero';
import { ServiceOfferings } from '@/components/storefront/sections/service-offerings';
import { ServiceAbout } from '@/components/storefront/sections/service-about';
import { EditorialContact } from '@/components/storefront/sections/editorial-contact';

export function ServiceTemplate({ view }: { view: PublicStorefrontView }) {
  return (
    <div className="flex flex-col gap-16 sm:gap-20 lg:gap-28 pb-28 bg-white dark:bg-neutral-950">
      <ServiceHero view={view} />
      <ServiceOfferings view={view} />
      <ServiceAbout view={view} />
      <EditorialContact view={view} />
    </div>
  );
}
