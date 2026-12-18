import { getBusinessWorkspace, getSignedAssetUrl } from '@/lib/business-admin/repository';
import { SettingsForm } from '@/components/business-admin/settings-form';

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;
  const { business, settings } = await getBusinessWorkspace(businessId);

  const [logoUrl, heroUrl] = await Promise.all([
    settings.logo_path ? getSignedAssetUrl(settings.logo_path).catch(() => null) : null,
    settings.hero_image_path ? getSignedAssetUrl(settings.hero_image_path).catch(() => null) : null,
  ]);

  return (
    <SettingsForm
      business={business}
      settings={settings}
      initialLogoUrl={logoUrl}
      initialHeroUrl={heroUrl}
    />
  );
}
