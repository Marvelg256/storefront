import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';

export function FreshCategories({ view }: { view: PublicStorefrontView }) {
  const { business, categories } = view;

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-amber-200/70 dark:border-neutral-800 gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
            Artisanal Selections
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Browse Categories
          </h2>
        </div>
        <Link
          href={`/${business.slug}/products`}
          className="text-xs font-bold text-amber-800 dark:text-amber-400 hover:underline flex items-center gap-1"
        >
          <span>View All Offerings</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/${business.slug}/category/${cat.slug}`}
            className="group relative flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-neutral-900 border border-amber-100 dark:border-neutral-800 shadow-xs hover:shadow-md hover:border-amber-300 dark:hover:border-neutral-700 transition-all"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-amber-50 dark:bg-neutral-800">
              {cat.imageUrl ? (
                <Image
                  src={cat.imageUrl}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-amber-800/40 text-xs font-medium">
                  {cat.name}
                </div>
              )}
            </div>
            <div className="p-3.5 text-center">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white group-hover:text-amber-700 transition-colors">
                {cat.name}
              </h3>
              {cat.description && (
                <p className="mt-0.5 text-xs text-neutral-500 line-clamp-1 font-light">
                  {cat.description}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
