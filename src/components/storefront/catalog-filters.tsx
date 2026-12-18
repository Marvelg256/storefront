'use client';

import { useState, useMemo } from 'react';
import { Product, Category, Tenant } from '@/types/storefront';
import { ProductCard } from '@/components/storefront/product-card';
import { Search, X } from 'lucide-react';

interface CatalogFiltersProps {
  products: Product[];
  categories: Category[];
  storeSlug: string;
  currency: Tenant['currency'];
  initialCategory?: string;
  showPrices?: boolean;
  showStockStatus?: boolean;
}

export function CatalogFilters({
  products,
  categories,
  storeSlug,
  currency,
  initialCategory = 'all',
  showPrices = true,
  showStockStatus = true,
}: CatalogFiltersProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name-asc'>('featured');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);

  // Filter & sort logic
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter((p) => p.categoryId === selectedCategory || p.categorySlug === selectedCategory);
    }

    // In-stock toggle
    if (inStockOnly) {
      result = result.filter((p) => p.stockStatus !== 'sold_out');
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }

    // Sorting
    if (sortBy === 'price-asc') {
      result.sort((a, b) => (a.price ?? 99999) - (b.price ?? 99999));
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    } else if (sortBy === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, selectedCategory, searchQuery, sortBy, inStockOnly]);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setInStockOnly(false);
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Category Navigation Bar (Typographic tabs, not bubble pills) */}
      <div className="flex flex-col gap-6 border-b border-neutral-200/60 pb-6 dark:border-neutral-800">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Typographic Category Links */}
          <nav className="flex gap-6 sm:gap-8 overflow-x-auto pb-2 scrollbar-none text-xs font-medium uppercase tracking-[0.14em]">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`pb-2 transition-colors relative whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'text-neutral-900 dark:text-white font-semibold'
                  : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
              }`}
            >
              All Items ({products.length})
              {selectedCategory === 'all' && (
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-neutral-900 dark:bg-white" />
              )}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`pb-2 transition-colors relative whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'text-neutral-900 dark:text-white font-semibold'
                    : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
                }`}
              >
                {cat.name}
                {selectedCategory === cat.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-neutral-900 dark:bg-white" />
                )}
              </button>
            ))}
          </nav>

          {/* Quick Search & Sort Utility */}
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog..."
                className="w-full border-b border-neutral-300 bg-transparent py-1.5 pl-8 pr-6 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:text-neutral-100 dark:focus:border-neutral-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'name-asc')}
              className="bg-transparent border-0 border-b border-neutral-300 py-1.5 text-xs text-neutral-700 focus:outline-none focus:border-neutral-900 dark:border-neutral-700 dark:text-neutral-300 cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* In-Stock Filter & Active Status Note */}
        <div className="flex items-center justify-between text-[11px] text-neutral-400 font-light">
          <label className="flex items-center gap-2 cursor-pointer select-none text-neutral-600 dark:text-neutral-400">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="size-3.5 rounded-[2px] border-neutral-300 text-neutral-900 focus:ring-0"
            />
            <span>In stock only</span>
          </label>

          {(searchQuery || selectedCategory !== 'all' || inStockOnly) && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-neutral-900 dark:text-white underline underline-offset-2 hover:opacity-75 font-normal"
            >
              Reset filters ({filteredProducts.length} results)
            </button>
          )}
        </div>
      </div>

      {/* Merchandising Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              storeSlug={storeSlug}
              currency={currency}
              showPrices={showPrices}
              showStockStatus={showStockStatus}
            />
          ))}
        </div>
      ) : (
        /* Restrained Empty State */
        <div className="py-24 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
            No Results
          </p>
          <h3 className="mt-2 text-base font-normal text-neutral-900 dark:text-white">
            No merchandise found matching your criteria.
          </h3>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 text-xs font-medium text-neutral-900 underline underline-offset-4 dark:text-white"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
