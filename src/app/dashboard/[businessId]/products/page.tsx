import { 
  listCategories, 
  listProducts, 
  listProductImages, 
  getSignedAssetUrls 
} from '@/lib/business-admin/repository';
import { ProductManager } from '@/components/business-admin/product-manager';

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;
  const [products, categories, images] = await Promise.all([
    listProducts(businessId, true),
    listCategories(businessId),
    listProductImages(businessId),
  ]);

  const imagePaths = images.map((img) => img.storage_path).filter(Boolean);
  const imageUrls = await getSignedAssetUrls(businessId, imagePaths).catch(() => ({}));

  return (
    <ProductManager
      businessId={businessId}
      initialProducts={products}
      categories={categories}
      initialImages={images}
      initialImageUrls={imageUrls}
    />
  );
}
