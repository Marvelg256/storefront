import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';

export function EditorialCategories({ view }: { view: PublicStorefrontView }) {
  const { business, categories, products } = view;

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-neutral-200/80 pb-6 dark:border-neutral-800 gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">
            Curated Departments
          </span>
          <h2 className="mt-1 text-2xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white uppercase">
            Explore Collections
          </h2>
        </div>
        <Link
          href={`/${business.slug}/products`}
          className="text-xs font-bold uppercase tracking-wider text-neutral-800 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white flex items-center gap-1.5 transition-colors underline underline-offset-4"
        >
          <span>View All Items ({products.length})</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((cat, idx) => (
          <Link
            key={cat.id}
            href={`/${business.slug}/category/${cat.slug}`}
            className="group relative overflow-hidden rounded-[4px] p-6 flex flex-col justify-between min-h-[320px] transition-all duration-500 hover:shadow-lg focus:outline-none"
            style={{
              backgroundColor: cat.colorTint || '#F2EFEB',
            }}
          >
            {/* Category Header */}
            <div className="z-10">
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-600/80">
                0{idx + 1} / Collection
              </span>
              <h3 className="mt-1 text-xl font-bold tracking-tight text-neutral-900 uppercase">
                {cat.name}
              </h3>
              {cat.description && (
                <p className="mt-1 text-xs text-neutral-600 line-clamp-2 font-light">
                  {cat.description}
                </p>
              )}
            </div>

            {/* Category Image Tile */}
            <div className="relative w-full aspect-[4/3] mt-6 overflow-hidden rounded-[2px] shadow-sm bg-neutral-200/50">
              {cat.imageUrl ? (
                <Image
                  src={cat.imageUrl}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-108"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-neutral-400 text-xs font-light">
                  {cat.name}
                </div>
              )}
            </div>

            {/* Bottom CTA Row */}
            <div className="mt-4 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-neutral-900 pt-2">
              <span>{cat.productCount ?? 0} Pieces</span>
              <div className="size-7 rounded-full bg-white flex items-center justify-center shadow-xs transition-transform group-hover:translate-x-1">
                <ArrowRight className="size-3 text-neutral-900" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
