'use client';

import { useState } from 'react';
import { Category } from '@/types/storefront';
import { FolderTree, Plus, Check } from 'lucide-react';

interface AdminCategoriesManagerProps {
  initialCategories: Category[];
}

export function AdminCategoriesManager({ initialCategories }: AdminCategoriesManagerProps) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [successNotice, setSuccessNotice] = useState(false);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      name: name.trim(),
      description: description.trim() || 'Custom curated category collection',
      productCount: 0,
    };

    setCategories([newCat, ...categories]);
    setName('');
    setDescription('');
    setShowAddForm(false);
    setSuccessNotice(true);
    setTimeout(() => setSuccessNotice(false), 3000);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-5 dark:border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Categories
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-neutral-500">
            Organize and curate product collections displayed on your storefront
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
        >
          <Plus className="size-3.5" />
          <span>New Category</span>
        </button>
      </div>

      {successNotice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <Check className="size-4 text-emerald-600" />
          <span>Category created successfully (mock state).</span>
        </div>
      )}

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddCategory}
          className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 flex flex-col gap-4 shadow-sm animate-in fade-in-50"
        >
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
            Add New Collection
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Travel & Carry"
                className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Description (Optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short summary for storefront browse headers"
                className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-md border border-neutral-200 px-3.5 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 dark:border-neutral-800 dark:text-neutral-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-neutral-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
            >
              Create Category
            </button>
          </div>
        </form>
      )}

      {/* Categories Table */}
      <div className="rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-50 dark:bg-neutral-800/60 text-neutral-500 uppercase tracking-wider font-semibold border-b border-neutral-200 dark:border-neutral-800">
            <tr>
              <th className="px-5 py-3">Collection Name</th>
              <th className="px-5 py-3">Slug</th>
              <th className="px-5 py-3">Description</th>
              <th className="px-5 py-3 text-right">Items</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40">
                <td className="px-5 py-3.5 font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
                  <FolderTree className="size-4 text-neutral-400" />
                  <span>{c.name}</span>
                </td>
                <td className="px-5 py-3.5 font-mono text-[11px] text-neutral-500">
                  {c.slug}
                </td>
                <td className="px-5 py-3.5 text-neutral-600 dark:text-neutral-400 max-w-sm truncate">
                  {c.description}
                </td>
                <td className="px-5 py-3.5 text-right font-medium text-neutral-800 dark:text-neutral-200">
                  {c.productCount ?? 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
