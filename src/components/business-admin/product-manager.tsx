'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Package, 
  Plus, 
  Upload, 
  Image as ImageIcon, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Eye, 
  EyeOff, 
  FolderTree,
  Search,
  Trash2,
  Edit3,
  RotateCcw,
  Loader2,
  Sparkles,
  Tag
} from 'lucide-react';
import { 
  deleteProductAction, 
  restoreProductAction,
  saveProductAction 
} from '@/app/dashboard/[businessId]/actions';
import { prepareImage } from '@/lib/media/image-processing';
import type { CategoryRecord, ProductRecord, ProductImageRecord } from '@/lib/business-admin/repository';
import clsx from 'clsx';

interface ProductManagerProps {
  businessId: string;
  initialProducts: ProductRecord[];
  categories: CategoryRecord[];
  initialImages: ProductImageRecord[];
  initialImageUrls?: Record<string, string>;
}

export function ProductManager({
  businessId,
  initialProducts: products,
  categories,
  initialImages,
  initialImageUrls = {},
}: ProductManagerProps) {
  const router = useRouter();
  const [editing, setEditing] = useState<ProductRecord | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterTab, setFilterTab] = useState<'active' | 'archived' | 'all'>('active');

  // Image signed URLs cache
  const [imageUrls, setImageUrls] = useState<Record<string, string>>(initialImageUrls);

  // Form slug auto-generation state
  const [slugValue, setSlugValue] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [slugError, setSlugError] = useState<string | null>(null);

  // Feedback states
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingForId, setUploadingForId] = useState<string | null>(null);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<ProductRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const stockLabels: Record<string, { label: string; badge: string }> = {
    in_stock: { label: 'In Stock', badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20' },
    low_stock: { label: 'Low Stock', badge: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20' },
    made_to_order: { label: 'Made to Order', badge: 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20' },
    sold_out: { label: 'Sold Out', badge: 'bg-gray-100 text-gray-600 ring-1 ring-gray-400/20' },
  };

  function slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  // Count images per product
  const imagesByProduct = new Map<string, ProductImageRecord[]>();
  for (const img of initialImages) {
    const list = imagesByProduct.get(img.product_id) || [];
    list.push(img);
    imagesByProduct.set(img.product_id, list);
  }

  // Filter products by tab, category, and search query
  const filteredProducts = products.filter((product) => {
    // 1. Tab filter (active vs archived)
    if (filterTab === 'active' && product.deleted_at) return false;
    if (filterTab === 'archived' && !product.deleted_at) return false;

    // 2. Category filter
    if (filterCategory !== 'all' && product.category_id !== filterCategory) return false;

    // 3. Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        product.name.toLowerCase().includes(q) ||
        product.slug.toLowerCase().includes(q) ||
        (product.tagline && product.tagline.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const activeCount = products.filter((p) => !p.deleted_at).length;
  const archivedCount = products.filter((p) => !!p.deleted_at).length;

  function handleStartNew() {
    if (categories.length === 0) {
      setStatusMessage({
        type: 'error',
        text: 'Please create at least one category before adding products.',
      });
      return;
    }
    setEditing({
      id: '',
      business_id: businessId,
      category_id: categories[0]?.id || '',
      slug: '',
      name: '',
      tagline: '',
      description: '',
      price: null,
      compare_at_price: null,
      currency_code: 'USD',
      stock_status: 'in_stock',
      is_visible: true,
      is_featured: false,
      sort_order: products.length,
      deleted_at: null,
    });
    setSlugValue('');
    setSlugManuallyEdited(false);
    setSlugError(null);
    setIsCreating(true);
    setStatusMessage(null);
  }

  function handleStartEdit(product: ProductRecord) {
    setEditing(product);
    setSlugValue(product.slug);
    setSlugManuallyEdited(true);
    setSlugError(null);
    setIsCreating(false);
    setStatusMessage(null);
  }

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!slugManuallyEdited) {
      const generated = slugify(e.target.value);
      setSlugValue(generated);
      setSlugError(null);
    }
  }

  function handleSlugChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSlugManuallyEdited(true);
    const val = e.target.value.toLowerCase().replace(/\s+/g, '-');
    setSlugValue(val);
    if (val && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val)) {
      setSlugError('Slug must contain only lowercase letters, numbers, and hyphens.');
    } else {
      setSlugError(null);
    }
  }

  async function handleSaveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (slugError) return;

    setIsSaving(true);
    setStatusMessage(null);

    const formData = new FormData(event.currentTarget);
    formData.set('slug', slugValue);

    const targetId = editing?.id ? editing.id : null;
    const result = await saveProductAction(businessId, targetId, formData);

    setIsSaving(false);
    if (!result.success) {
      setStatusMessage({
        type: 'error',
        text: result.error || 'Unable to save product. Please check your inputs.',
      });
      return;
    }

    setStatusMessage({
      type: 'success',
      text: isCreating ? 'New product created successfully.' : 'Product changes saved successfully.',
    });
    setEditing(null);
    setIsCreating(false);
    router.refresh();
  }

  async function handleConfirmDelete() {
    if (!deletingProduct) return;
    setIsDeleting(true);
    setStatusMessage(null);

    const result = await deleteProductAction(businessId, deletingProduct.id);
    setIsDeleting(false);

    if (!result.success) {
      setStatusMessage({
        type: 'error',
        text: result.error || 'Unable to remove product.',
      });
      setDeletingProduct(null);
      return;
    }

    setStatusMessage({
      type: 'success',
      text: `Product "${deletingProduct.name}" removed from catalog.`,
    });
    setDeletingProduct(null);
    router.refresh();
  }

  async function handleRestoreProduct(product: ProductRecord) {
    setRestoringId(product.id);
    setStatusMessage(null);

    const result = await restoreProductAction(businessId, product.id);
    setRestoringId(null);

    if (!result.success) {
      setStatusMessage({
        type: 'error',
        text: result.error || 'Unable to restore product.',
      });
      return;
    }

    setStatusMessage({
      type: 'success',
      text: `Product "${product.name}" restored to active catalog.`,
    });
    router.refresh();
  }

  async function handleUploadImage(productId: string, file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setStatusMessage({
        type: 'error',
        text: 'Invalid format. Please upload JPG, PNG, or WebP images.',
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setStatusMessage({
        type: 'error',
        text: 'File is too large. Images must be 5MB or less.',
      });
      return;
    }

    setUploadingForId(productId);
    setStatusMessage(null);

    try {
      const prepared = await prepareImage(file, 'product');
      const formData = new FormData();
      formData.append('kind', 'product');
      formData.append('productId', productId);
      formData.append('altText', file.name.replace(/\.[^.]+$/, '').slice(0, 240));
      formData.append('file', prepared, 'image.webp');
      const response = await fetch(`/api/dashboard/${businessId}/media`, { method: 'POST', body: formData });
      const regResult = await response.json() as { success: boolean; storagePath?: string; error?: string };
      setUploadingForId(null);

      if (!response.ok || !regResult.success || !regResult.storagePath) {
        setStatusMessage({
          type: 'error',
          text: regResult.error || 'Failed to upload image.',
        });
      } else {
        // Cache local blob URL for immediate responsive preview
        const localBlob = URL.createObjectURL(prepared);
        setImageUrls((prev) => ({ ...prev, [regResult.storagePath!]: localBlob }));

        setStatusMessage({
          type: 'success',
          text: 'Product photo uploaded and attached successfully.',
        });
        router.refresh();
      }
    } catch (err) {
      setUploadingForId(null);
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'An error occurred during upload.',
      });
    }
  }

  async function handleDeleteImage(imageId: string) {
    setDeletingImageId(imageId);
    try {
      const response = await fetch(`/api/dashboard/${businessId}/media`, {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ imageId }),
      });
      const result = await response.json() as { success: boolean; error?: string };
      if (!response.ok || !result.success) throw new Error(result.error || 'Unable to delete image.');
      setStatusMessage({ type: 'success', text: 'Product photo removed.' });
      router.refresh();
    } catch (error) {
      setStatusMessage({ type: 'error', text: error instanceof Error ? error.message : 'Unable to delete image.' });
    } finally {
      setDeletingImageId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Products Catalog</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Manage your store items, prices, photography, and availability.
          </p>
        </div>

        <button
          onClick={handleStartNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-black hover:bg-gray-800 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="size-4" />
          <span>New Product</span>
        </button>
      </div>

      {/* Global Status Banner */}
      {statusMessage && (
        <div className={clsx(
          'p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs sm:text-sm shadow-2xs animate-in fade-in duration-150',
          statusMessage.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border-rose-200 text-rose-900'
        )}>
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="size-4 text-rose-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-gray-400 hover:text-gray-600 p-0.5"
            aria-label="Dismiss message"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Missing Categories Blocker Banner */}
      {categories.length === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-5 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <FolderTree className="size-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm">Create a Category First</h3>
              <p className="text-xs text-amber-900/90 mt-0.5 leading-relaxed">
                Products require at least one category to be organized properly on your public storefront.
              </p>
            </div>
          </div>
          <Link
            href={`/dashboard/${businessId}/categories`}
            className="px-4 py-2 bg-amber-900 hover:bg-amber-950 text-white text-xs font-semibold rounded-lg shrink-0 text-center shadow-xs"
          >
            Create Category →
          </Link>
        </div>
      )}

      {/* Tab Filters (Active vs Archived) & Search Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl w-fit text-xs font-semibold text-gray-600">
          <button
            onClick={() => setFilterTab('active')}
            className={clsx(
              'px-3 py-1.5 rounded-lg transition-colors',
              filterTab === 'active' ? 'bg-white text-gray-900 shadow-2xs' : 'hover:text-gray-900'
            )}
          >
            Active ({activeCount})
          </button>
          {archivedCount > 0 && (
            <button
              onClick={() => setFilterTab('archived')}
              className={clsx(
                'px-3 py-1.5 rounded-lg transition-colors',
                filterTab === 'archived' ? 'bg-white text-gray-900 shadow-2xs' : 'hover:text-gray-900'
              )}
            >
              Archived ({archivedCount})
            </button>
          )}
          <button
            onClick={() => setFilterTab('all')}
            className={clsx(
              'px-3 py-1.5 rounded-lg transition-colors',
              filterTab === 'all' ? 'bg-white text-gray-900 shadow-2xs' : 'hover:text-gray-900'
            )}
          >
            All Items ({products.length})
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          {/* Category Dropdown */}
          {categories.length > 0 && (
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          )}

          {/* Search Box */}
          <div className="relative flex-1 sm:w-60">
            <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products…"
              className="w-full pl-8.5 pr-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-black"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Products Table or Empty State */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-8 sm:p-14 text-center space-y-4">
            <div className="size-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto text-gray-400">
              <Package className="size-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h2 className="font-bold text-base text-gray-900">
                {products.length === 0
                  ? 'Your Product Catalog is Empty'
                  : 'No Products Match Your Filter'}
              </h2>
              <p className="text-xs text-gray-500 leading-relaxed">
                {products.length === 0
                  ? 'Add your products with clear photography, pricing, and descriptions. Shoppers can view items and contact you on WhatsApp to place orders.'
                  : 'Try resetting your search query or choosing "All Categories" to view your items.'}
              </p>
            </div>
            {products.length === 0 ? (
              <div>
                <button
                  onClick={handleStartNew}
                  disabled={categories.length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black text-white rounded-lg text-xs font-semibold hover:bg-gray-800 transition-colors shadow-xs disabled:opacity-50"
                >
                  <Plus className="size-4" />
                  <span>Add Your First Product</span>
                </button>
              </div>
            ) : (
              <div>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setFilterCategory('all');
                    setFilterTab('active');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-200 transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/70 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-5 py-3.5">Product & Photo</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Stock Status</th>
                  <th className="px-5 py-3.5">Visibility</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                {filteredProducts.map((product) => {
                  const productImages = imagesByProduct.get(product.id) || [];
                  const primaryImage = productImages[0];
                  const primaryImageUrl = primaryImage ? imageUrls[primaryImage.storage_path] : null;

                  const stock = stockLabels[product.stock_status] || {
                    label: product.stock_status.replace('_', ' '),
                    badge: 'bg-gray-100 text-gray-700',
                  };
                  const isUploading = uploadingForId === product.id;
                  const isArchived = !!product.deleted_at;

                  return (
                    <tr
                      key={product.id}
                      className={clsx(
                        'transition-colors',
                        isArchived ? 'bg-gray-50/70 opacity-70 hover:opacity-100' : 'hover:bg-gray-50/60'
                      )}
                    >
                      {/* Product Thumbnail & Details */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-start gap-3">
                          <div className="size-12 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shrink-0 overflow-hidden relative">
                            {primaryImageUrl ? (
                              <img
                                src={primaryImageUrl}
                                alt={product.name}
                                className="size-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="size-5 text-gray-400" />
                            )}
                            {productImages.length > 1 && (
                              <span className="absolute bottom-0 right-0 px-1 py-0.2 bg-black/75 text-white text-[9px] font-bold rounded-tl">
                                +{productImages.length}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-semibold text-gray-900">{product.name}</p>
                              {product.is_featured && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800">
                                  <Sparkles className="size-2.5 text-amber-600" /> Featured
                                </span>
                              )}
                              {isArchived && (
                                <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-rose-100 text-rose-800">
                                  Archived
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500 font-mono mt-0.5">/{product.slug}</p>

                            {/* Image Upload Trigger */}
                            {!isArchived && (
                              <div className="mt-1.5 flex items-center gap-2">
                                <label className={clsx(
                                  'inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer transition-colors',
                                  isUploading ? 'text-gray-400' : 'text-blue-600 hover:text-blue-800'
                                )}>
                                  {isUploading ? (
                                    <>
                                      <Loader2 className="size-3 animate-spin" />
                                      <span>Uploading…</span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="size-3" />
                                      <span>{productImages.length > 0 ? `Add photo (${productImages.length})` : 'Upload photo'}</span>
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    disabled={isUploading}
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => handleUploadImage(product.id, e.target.files?.[0])}
                                    className="sr-only"
                                  />
                                </label>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-5 py-3.5 whitespace-nowrap text-gray-700">
                        <span className="px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-800 text-xs font-medium inline-flex items-center gap-1">
                          <Tag className="size-3 text-gray-400" />
                          <span>{categoryMap.get(product.category_id) || 'Uncategorized'}</span>
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-5 py-3.5 whitespace-nowrap font-medium text-gray-900">
                        {product.price !== null ? (
                          <span>${Number(product.price).toFixed(2)}</span>
                        ) : (
                          <span className="text-gray-400 text-xs">On request</span>
                        )}
                        {product.compare_at_price && (
                          <span className="ml-1.5 text-xs text-gray-400 line-through">
                            ${Number(product.compare_at_price).toFixed(2)}
                          </span>
                        )}
                      </td>

                      {/* Stock Status */}
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-semibold', stock.badge)}>
                          {stock.label}
                        </span>
                      </td>

                      {/* Storefront Visibility */}
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {isArchived ? (
                          <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
                            <EyeOff className="size-3.5" /> Inactive
                          </span>
                        ) : product.is_visible ? (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                            <Eye className="size-3.5" /> Visible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-gray-500 font-medium bg-gray-100 px-2 py-0.5 rounded-full">
                            <EyeOff className="size-3.5" /> Hidden (Draft)
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 whitespace-nowrap text-right space-x-2">
                        {isArchived ? (
                          <button
                            onClick={() => handleRestoreProduct(product)}
                            disabled={restoringId === product.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 rounded transition-colors"
                          >
                            <RotateCcw className="size-3.5" />
                            <span>{restoringId === product.id ? 'Restoring…' : 'Restore'}</span>
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => handleStartEdit(product)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                            >
                              <Edit3 className="size-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => setDeletingProduct(product)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition-colors"
                            >
                              <Trash2 className="size-3.5" />
                              <span>Remove</span>
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Creation / Edit Modal Dialog */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
              <div>
                <h2 className="font-bold text-base text-gray-900">
                  {isCreating ? 'Add New Product' : `Edit: ${editing.name}`}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {isCreating
                    ? 'Enter product details to display on your public storefront.'
                    : `Editing details and photos for this catalog item.`}
                </p>
              </div>
              <button
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Form Scrollable Area */}
            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* 1. Basic Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">1. Basic Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-gray-800 mb-1">
                      Product Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      name="name"
                      required
                      defaultValue={editing.name}
                      onChange={handleNameChange}
                      placeholder="e.g. Field Chore Jacket in Olive"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-800 mb-1">
                      Category <span className="text-rose-500">*</span>
                    </label>
                    <select
                      name="category_id"
                      required
                      defaultValue={editing.category_id}
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-800 mb-1">
                      Product Slug (URL path)
                    </label>
                    <input
                      name="slug"
                      value={slugValue}
                      onChange={handleSlugChange}
                      placeholder="e.g. field-chore-jacket"
                      className={clsx(
                        'w-full px-3.5 py-2 border rounded-lg text-xs sm:text-sm font-mono focus:outline-none focus:ring-2',
                        slugError ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/40' : 'border-gray-300 focus:ring-black'
                      )}
                    />
                    {slugError && <p className="text-[11px] text-rose-600 mt-1">{slugError}</p>}
                  </div>
                </div>
              </div>

              {/* 2. Pricing & Stock */}
              <div className="space-y-4 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">2. Pricing & Inventory</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-800 mb-1">
                      Selling Price ($)
                    </label>
                    <input
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={editing.price ?? ''}
                      placeholder="e.g. 45.00"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">Leave empty for &ldquo;Price on request&rdquo;</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-800 mb-1">
                      Compare At Price ($)
                    </label>
                    <input
                      name="compare_at_price"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={editing.compare_at_price ?? ''}
                      placeholder="e.g. 60.00"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">Original crossed-out price</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-800 mb-1">
                      Availability Status
                    </label>
                    <select
                      name="stock_status"
                      defaultValue={editing.stock_status}
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="in_stock">In Stock (Available)</option>
                      <option value="low_stock">Low Stock (Few left)</option>
                      <option value="made_to_order">Made to Order</option>
                      <option value="sold_out">Sold Out</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. Merchandising Copy */}
              <div className="space-y-4 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">3. Description & Details</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-800 mb-1">
                      Tagline / Brief Subhead
                    </label>
                    <input
                      name="tagline"
                      defaultValue={editing.tagline ?? ''}
                      placeholder="e.g. 100% Organic French Flax Linen"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-800 mb-1">
                      Full Product Description
                    </label>
                    <textarea
                      name="description"
                      rows={3}
                      defaultValue={editing.description ?? ''}
                      placeholder="Materials, dimensions, care instructions, origin, or key features..."
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Display Toggles */}
              <div className="pt-2 border-t border-gray-100 flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer">
                  <input
                    name="is_visible"
                    type="checkbox"
                    defaultChecked={editing.is_visible}
                    className="size-4 rounded border-gray-300 text-black focus:ring-black"
                  />
                  <span>Visible on Public Storefront</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer">
                  <input
                    name="is_featured"
                    type="checkbox"
                    defaultChecked={editing.is_featured}
                    className="size-4 rounded border-gray-300 text-black focus:ring-black"
                  />
                  <span>Highlight as Featured Product</span>
                </label>
              </div>

              {/* Photos Gallery for Existing Products */}
              {!isCreating && editing.id && (
                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800">Attached Product Photos</span>
                    <label className={clsx(
                      'inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-semibold cursor-pointer transition-colors',
                      uploadingForId === editing.id && 'opacity-50 pointer-events-none'
                    )}>
                      <Upload className="size-3.5" />
                      <span>{uploadingForId === editing.id ? 'Uploading…' : '+ Add Photo'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploadingForId === editing.id}
                        onChange={(e) => handleUploadImage(editing.id, e.target.files?.[0])}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {(imagesByProduct.get(editing.id) || []).length > 0 ? (
                    <div className="flex flex-wrap gap-2.5">
                      {(imagesByProduct.get(editing.id) || []).map((img) => (
                        <div key={img.id} className="size-16 rounded-lg border border-gray-200 overflow-hidden bg-gray-100 relative group">
                          {imageUrls[img.storage_path] ? (
                            <img
                              src={imageUrls[img.storage_path]}
                              alt={img.alt_text || editing.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="size-6 text-gray-400 m-auto mt-5" />
                          )}
                          <button
                            type="button"
                            aria-label="Remove product photo"
                            onClick={() => handleDeleteImage(img.id)}
                            disabled={deletingImageId === img.id}
                            className="absolute right-0.5 top-0.5 hidden group-hover:flex size-5 items-center justify-center rounded-full bg-black/70 text-white disabled:opacity-50"
                          >
                            <X className="size-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      No photos attached to this product yet. Upload clear, high-resolution JPG or PNG photos.
                    </p>
                  )}
                </div>
              )}

              {/* Modal Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-5 border-t border-gray-100">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !!slugError}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-black hover:bg-gray-800 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 shadow-xs"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>Saving product…</span>
                    </>
                  ) : (
                    <span>{isCreating ? 'Create Product' : 'Save Changes'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-md p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="size-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-base text-gray-900">Remove Product?</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Are you sure you want to remove <span className="font-semibold text-gray-900">&ldquo;{deletingProduct.name}&rdquo;</span> from your catalog?
                </p>
              </div>
            </div>

            <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
              This item will be archived and will no longer appear on your public storefront. You can view or restore archived items at any time.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingProduct(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 shadow-xs"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Removing…</span>
                  </>
                ) : (
                  <span>Remove Product</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
