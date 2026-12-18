import { notFound } from 'next/navigation';
import { getPublicStorefrontView } from '@/lib/public-storefront';
import { StorefrontTemplateRenderer } from '@/components/storefront/templates/resolver';

interface StorefrontPageProps {
  params: Promise<{ storeSlug: string }>;
}

export default async function StorefrontHomePage({ params }: StorefrontPageProps) {
  const { storeSlug } = await params;
  const view = await getPublicStorefrontView(storeSlug);

  if (!view) {
    notFound();
  }

  return <StorefrontTemplateRenderer view={view} />;
}
