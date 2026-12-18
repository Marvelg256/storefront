'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product, Category, Tenant } from '@/types/storefront';
import { Search, Plus, ExternalLink, Edit3 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AdminProductsTableProps {
  products: Product[];
  categories: Category[];
  tenant: Tenant;
}

export function AdminProductsTable({ products, categories, tenant }: AdminProductsTableProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filtered = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categoryId === selectedCategory);
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    return list;
  }, [products, selectedCategory, search]);

  return (
    <div className="flex flex-col gap-5">
      {/* Action and Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3">
          {/* Search Input */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-md border border-neutral-200 bg-white py-2 pl-9 pr-4 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-md border border-neutral-200 bg-white py-2 px-3 text-xs text-neutral-800 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 shrink-0"
        >
          <Plus className="size-3.5" />
          <span>Add Product</span>
        </Link>
      </div>

      {/* Table Container */}
      <div className="rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-800/60 text-neutral-500 uppercase tracking-wider font-semibold border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-5 py-3">Item</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Stock Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {filtered.length > 0 ? (
                filtered.map((product) => {
                  const img = product.images[0]?.url;
                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative size-10 shrink-0 overflow-hidden rounded bg-neutral-100 dark:bg-neutral-800">
                            {img ? (
                              <Image
                                src={img}
                                alt={product.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] text-neutral-400">
                                None
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-neutral-900 dark:text-white">
                              {product.name}
                            </p>
                            {product.variants && product.variants.length > 0 && (
                              <p className="text-[11px] text-neutral-400">
                                {product.variants.map((v) => `${v.name} (${v.options.length})`).join(', ')}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-neutral-600 dark:text-neutral-300">
                        {product.categoryName}
                      </td>
                      <td className="px-5 py-3 font-medium text-neutral-900 dark:text-white">
                        {product.price !== null ? `${tenant.currency.symbol}${product.price}` : 'On Request'}
                      </td>
                      <td className="px-5 py-3">
                        {product.stockStatus === 'in_stock' && (
                          <Badge variant="subtle" className="text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40">
                            In Stock
                          </Badge>
                        )}
                        {product.stockStatus === 'low_stock' && (
                          <Badge variant="warning">Low Stock</Badge>
                        )}
                        {product.stockStatus === 'sold_out' && (
                          <Badge variant="soldOut">Sold Out</Badge>
                        )}
                        {product.stockStatus === 'made_to_order' && (
                          <Badge variant="subtle">Made to Order</Badge>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/${tenant.slug}/products/${product.slug}`}
                            target="_blank"
                            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                            title="Preview on Storefront"
                          >
                            <ExternalLink className="size-3.5" />
                          </Link>
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                            title="Edit Product"
                          >
                            <Edit3 className="size-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-neutral-500">
                    No products match your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
