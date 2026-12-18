import { getBusinesses } from '@/lib/platform-data';
import { TopBar } from '@/components/platform-admin/top-bar';
import { BusinessDirectory } from '@/components/platform-admin/business-directory';

interface BusinessesPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function BusinessesPage({ searchParams }: BusinessesPageProps) {
  const { status } = await searchParams;
  const businesses = await getBusinesses();

  return (
    <main className="flex-1 flex flex-col min-h-screen">
      <TopBar pageTitle="Business Directory" />
      
      <div className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="max-w-7xl mx-auto w-full space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Registered Businesses</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Master directory of all tenant businesses, active administrators, and publication states across the platform.
            </p>
          </div>

          <BusinessDirectory businesses={businesses} initialStatus={status || 'all'} />
        </div>
      </div>
    </main>
  );
}
