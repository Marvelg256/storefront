'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  FolderTree, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Eye, 
  EyeOff, 
  Package, 
  Trash2, 
  Edit3, 
  Loader2
} from 'lucide-react';
import { deleteCategoryAction, saveCategoryAction } from '@/app/dashboard/[businessId]/actions';
import type { CategoryRecord } from '@/lib/business-admin/repository';
import clsx from 'clsx';

interface CategoryManagerProps {
  businessId: string;
  initial: CategoryRecord[];
  productCounts?: Record<string, number>;
}

export function CategoryManager({ 
  businessId, 
  initial: categories, 
  productCounts = {} 
}: CategoryManagerProps) {
  const router = useRouter();
  const [editing, setEditing] = useState<CategoryRecord | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<CategoryRecord | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [slugValue, setSlugValue] = useState('');
  const [slugError, setSlugError] = useState<string | null>(null);

  function slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  function handleStartNew() {
    setEditing({
      id: '',
      business_id: businessId,
      slug: '',
      name: '',
      description: '',
      image_path: null,
      sort_order: categories.length,
      is_visible: true,
    });
    setSlugValue('');
    setSlugManuallyEdited(false);
    setSlugError(null);
    setIsCreating(true);
    setStatusMessage(null);
  }

  function handleStartEdit(category: CategoryRecord) {
    setEditing(category);
    setSlugValue(category.slug);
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
      setSlugError('Slug must contain only lowercase letters, numbers, and hyphens (e.g. new-arrivals).');
    } else {
      setSlugError(null);
    }
  }

  async function handleSaveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (slugError) return;

    setIsSaving(true);
    setStatusMessage(null);

    const formData = new FormData(event.currentTarget);
    formData.set('slug', slugValue);

    const targetId = editing?.id ? editing.id : null;
    const result = await saveCategoryAction(businessId, targetId, formData);

    setIsSaving(false);
    if (!result.success) {
      setStatusMessage({ 
        type: 'error', 
        text: result.error || 'Unable to save category. Please check your inputs and try again.' 
      });
      return;
    }

    setStatusMessage({ 
      type: 'success', 
      text: isCreating ? 'New category created successfully.' : 'Category changes saved successfully.' 
    });
    setEditing(null);
    setIsCreating(false);
    router.refresh();
  }

  async function handleConfirmDelete() {
    if (!deletingCategory) return;
    setIsDeleting(true);
    setStatusMessage(null);

    const result = await deleteCategoryAction(businessId, deletingCategory.id);
    setIsDeleting(false);

    if (!result.success) {
      setStatusMessage({ 
        type: 'error', 
        text: result.error || 'Unable to delete category. Ensure no system dependencies prevent deletion.' 
      });
      setDeletingCategory(null);
      return;
    }

    setStatusMessage({ 
      type: 'success', 
      text: `Category "${deletingCategory.name}" was successfully removed.` 
    });
    setDeletingCategory(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Store Categories</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Organize and group items so customers can browse specific collections on your public storefront.
          </p>
        </div>

        <button
          onClick={handleStartNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-black hover:bg-gray-800 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="size-4" />
          <span>New Category</span>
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

      {/* Categories Table or Empty State */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        {categories.length === 0 ? (
          <div className="p-8 sm:p-14 text-center space-y-4">
            <div className="size-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto text-gray-400">
              <FolderTree className="size-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h2 className="font-bold text-base text-gray-900">Organize Your Storefront Catalog</h2>
              <p className="text-xs text-gray-500 leading-relaxed">
                Categories are the primary navigation on your storefront (e.g. Tops, Outerwear, Footwear, or Daily Essentials).
                Create your first category to begin grouping products.
              </p>
            </div>
            <div>
              <button
                onClick={handleStartNew}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black text-white rounded-lg text-xs font-semibold hover:bg-gray-800 transition-colors shadow-xs"
              >
                <Plus className="size-4" />
                <span>Create Your First Category</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/70 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Assigned Products</th>
                  <th className="px-5 py-3.5">Display Order</th>
                  <th className="px-5 py-3.5">Storefront Visibility</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                {categories.map((category) => {
                  const count = productCounts[category.id] || 0;
                  return (
                    <tr key={category.id} className="hover:bg-gray-50/60 transition-colors">
                      {/* Name & Slug */}
                      <td className="px-5 py-3.5">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-gray-900">{category.name}</p>
                          <p className="font-mono text-[11px] text-gray-400">/{category.slug}</p>
                          {category.description && (
                            <p className="text-xs text-gray-500 line-clamp-1 pt-0.5">{category.description}</p>
                          )}
                        </div>
                      </td>

                      {/* Product Count */}
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className={clsx(
                          'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
                          count > 0 ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-500'
                        )}>
                          <Package className="size-3" />
                          <span>{count} {count === 1 ? 'item' : 'items'}</span>
                        </span>
                      </td>

                      {/* Sort Order */}
                      <td className="px-5 py-3.5 text-xs text-gray-600 font-medium">
                        <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-700">
                          #{category.sort_order}
                        </span>
                      </td>

                      {/* Visibility */}
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {category.is_visible ? (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                            <Eye className="size-3.5" /> Visible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-gray-500 font-medium bg-gray-100 px-2 py-0.5 rounded-full">
                            <EyeOff className="size-3.5" /> Hidden
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 whitespace-nowrap text-right space-x-2">
                        <button
                          onClick={() => handleStartEdit(category)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                        >
                          <Edit3 className="size-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setDeletingCategory(category)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition-colors"
                        >
                          <Trash2 className="size-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Category Creation / Edit Modal Dialog */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="font-bold text-base text-gray-900">
                  {isCreating ? 'Create Category' : `Edit Category`}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {isCreating ? 'Add a new section to organize your store catalog.' : `Modifying "${editing.name}".`}
                </p>
              </div>
              <button
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveCategory} className="p-6 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <input
                  name="name"
                  required
                  defaultValue={editing.name}
                  onChange={handleNameChange}
                  placeholder="e.g. Apparel, Accessories, Home Goods"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* Slug */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-gray-800">
                    Category Slug (URL path)
                  </label>
                  <span className="text-[11px] text-gray-400">Auto-suggested from name</span>
                </div>
                <input
                  name="slug"
                  value={slugValue}
                  onChange={handleSlugChange}
                  placeholder="e.g. apparel"
                  className={clsx(
                    'w-full px-3.5 py-2 border rounded-lg text-xs sm:text-sm font-mono focus:outline-none focus:ring-2',
                    slugError ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/40' : 'border-gray-300 focus:ring-black'
                  )}
                />
                {slugError ? (
                  <p className="text-[11px] text-rose-600 mt-1">{slugError}</p>
                ) : (
                  <p className="text-[11px] text-gray-400 mt-1">
                    Storefront URL: <span className="font-mono text-gray-600">/category/{slugValue || '[slug]'}</span>
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1">
                  Description / Tagline <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  name="description"
                  defaultValue={editing.description ?? ''}
                  placeholder="Short summary displayed under the category title"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* Order & Visibility Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1">
                    Display Order
                  </label>
                  <input
                    name="sort_order"
                    type="number"
                    min="0"
                    defaultValue={editing.sort_order}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">Lower numbers appear first (0, 1, 2...)</p>
                </div>

                <div className="flex flex-col justify-center pt-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer">
                    <input
                      name="is_visible"
                      type="checkbox"
                      defaultChecked={editing.is_visible}
                      className="size-4 rounded border-gray-300 text-black focus:ring-black"
                    />
                    <span>Show on Storefront</span>
                  </label>
                  <p className="text-[11px] text-gray-400 mt-1">Visible to shoppers in the category menu</p>
                </div>
              </div>

              {/* Actions */}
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
                      <span>Saving category…</span>
                    </>
                  ) : (
                    <span>{isCreating ? 'Create Category' : 'Save Changes'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-md p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="size-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-base text-gray-900">Delete Category?</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Are you sure you want to delete <span className="font-semibold text-gray-900">&ldquo;{deletingCategory.name}&rdquo;</span>?
                </p>
              </div>
            </div>

            {/* Product Assignment Warning */}
            {(productCounts[deletingCategory.id] || 0) > 0 ? (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-amber-950">
                  <AlertCircle className="size-4 text-amber-700 shrink-0" />
                  <span>Assigned Products Warning</span>
                </div>
                <p className="text-amber-900/90 leading-relaxed pl-5">
                  There are currently <strong>{productCounts[deletingCategory.id]} products</strong> assigned to this category.
                  Deleting this category may leave those items uncategorized on your storefront.
                </p>
              </div>
            ) : (
              <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                This category has 0 assigned products and can be safely removed without affecting any items.
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingCategory(null)}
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
                    <span>Deleting…</span>
                  </>
                ) : (
                  <span>Delete Category</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
