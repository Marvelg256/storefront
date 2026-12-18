import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Package } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';

export function CatalogCategories({ view }: { view: PublicStorefrontView }) {
  const { business, categories, products } = view;

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white uppercase tracking-tight">
            Shop by Department
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Select a category to filter technical catalog items
          </p>
        </div>
        <Link
          href={`/${business.slug}/products`}
          className="text-xs font-semibold text-neutral-700 hover:text-black dark:text-neutral-300 dark:hover:text-white flex items-center gap-1"
        >
          <span>All Categories</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <Link
              key={cat.id}
              href={`/${business.slug}/category/${cat.slug}`}
              className="group flex flex-col items-center text-center p-3 rounded-lg border border-neutral-200/80 bg-white dark:bg-neutral-900 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 hover:shadow-xs transition-all"
            >
              <div className="relative size-14 sm:size-16 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 mb-2">
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="64px"
                    className="object-cover object-center group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-neutral-400">
                    <Package className="size-6" />
                  </div>
                )}
              </div>
              <h3 className="text-xs font-bold text-neutral-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                {cat.name}
              </h3>
              <span className="text-[10px] text-neutral-500 font-mono mt-0.5">
                {count} {count === 1 ? 'item' : 'items'}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
