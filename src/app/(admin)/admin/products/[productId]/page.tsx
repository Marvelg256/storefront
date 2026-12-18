import { notFound } from 'next/navigation';
import { mockTenants, mockCategories, mockProducts } from '@/lib/mock-data';
import { ProductEditorForm } from '@/components/admin/product-editor-form';

interface EditProductPageProps {
  params: Promise<{ productId: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { productId } = await params;
  const tenant = mockTenants['meridian-supply'];
  const categories = mockCategories['meridian-supply'] || [];
  const products = mockProducts['meridian-supply'] || [];

  const product = products.find((p) => p.id === productId || p.slug === productId);

  if (!product) {
    notFound();
  }

  return (
    <ProductEditorForm
      initialProduct={product}
      categories={categories}
      tenant={tenant}
      isNew={false}
    />
  );
}
