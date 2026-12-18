import { listCategories, listProducts } from '@/lib/business-admin/repository';
import { CategoryManager } from '@/components/business-admin/category-manager';

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;
  const [categories, products] = await Promise.all([
    listCategories(businessId),
    listProducts(businessId, true),
  ]);

  const productCounts: Record<string, number> = {};
  for (const product of products) {
    if (!product.deleted_at) {
      productCounts[product.category_id] = (productCounts[product.category_id] || 0) + 1;
    }
  }

  return (
    <CategoryManager
      businessId={businessId}
      initial={categories}
      productCounts={productCounts}
    />
  );
}
