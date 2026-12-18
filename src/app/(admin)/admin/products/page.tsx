import { mockTenants, mockProducts, mockCategories } from '@/lib/mock-data';
import { AdminProductsTable } from '@/components/admin/admin-products-table';

export default function AdminProductsPage() {
  const tenant = mockTenants['meridian-supply'];
  const products = mockProducts['meridian-supply'] || [];
  const categories = mockCategories['meridian-supply'] || [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Products Inventory
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-neutral-500">
          Manage, update, and monitor product listings for {tenant.name}
        </p>
      </div>

      <AdminProductsTable
        products={products}
        categories={categories}
        tenant={tenant}
      />
    </div>
  );
}
