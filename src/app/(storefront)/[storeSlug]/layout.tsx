import { getPublicTenant, getPublicCategories } from '@/lib/public-storefront';
import { StorefrontHeader } from '@/components/storefront/storefront-header';
import { StorefrontFooter } from '@/components/storefront/storefront-footer';
import Link from 'next/link';

interface StorefrontLayoutProps {
  children: React.ReactNode;
  params: Promise<{ storeSlug: string }>;
}

export default async function StorefrontLayout({ children, params }: StorefrontLayoutProps) {
  const { storeSlug } = await params;
  const tenant = await getPublicTenant(storeSlug);

  if (!tenant) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">Store Not Found</h1>
        <p className="mt-2 text-sm text-neutral-500">
          The requested storefront &quot;{storeSlug}&quot; does not exist on this platform.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Return to Platform Gateway
        </Link>
      </div>
    );
  }

  const categories = await getPublicCategories(storeSlug);

  return (
    <div
      className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-[#FAFAF8] text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100"
      style={
        {
          '--tenant-accent': tenant.accentColor,
          '--tenant-accent-foreground': tenant.accentForeground,
        } as React.CSSProperties
      }
    >
      <StorefrontHeader tenant={tenant} categories={categories} />
      <main className="w-full max-w-full flex-1">{children}</main>
      <StorefrontFooter tenant={tenant} categories={categories} />
    </div>
  );
}
