import { mockTenants, mockCategories } from '@/lib/mock-data';
import { ProductEditorForm } from '@/components/admin/product-editor-form';

export default function NewProductPage() {
  const tenant = mockTenants['meridian-supply'];
  const categories = mockCategories['meridian-supply'] || [];

  return (
    <ProductEditorForm
      categories={categories}
      tenant={tenant}
      isNew={true}
    />
  );
}
