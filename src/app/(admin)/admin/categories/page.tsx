import { mockCategories } from '@/lib/mock-data';
import { AdminCategoriesManager } from '@/components/admin/admin-categories-manager';

export default function AdminCategoriesPage() {
  const categories = mockCategories['meridian-supply'] || [];

  return <AdminCategoriesManager initialCategories={categories} />;
}
