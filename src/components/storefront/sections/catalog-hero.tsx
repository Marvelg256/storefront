import Link from 'next/link';
import { Search, Layers, Tag } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';

export function CatalogHero({ view }: { view: PublicStorefrontView }) {
  const { business, theme, content, categories, products } = view;

  return (
    <section className="w-full bg-slate-900 text-white border-b border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Business Info & Headline */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded px-2.5 py-1 text-xs font-semibold uppercase tracking-wider bg-slate-800 border border-slate-700 text-slate-300">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: theme.accentColor || '#38bdf8' }}
              />
              <span>{business.name} Catalog</span>
            </div>

            <h1 className="mt-3 text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {content.heroHeadline || business.name}
            </h1>

            <p className="mt-2 text-sm sm:text-base text-slate-300 font-normal leading-relaxed line-clamp-2">
              {content.heroSubheadline || business.description || 'Browse our complete inventory, compare specifications, and order direct.'}
            </p>

            {/* Quick Metrics Bar */}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <Layers className="size-3.5 text-slate-400" />
                <span>{categories.length} Categories</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Tag className="size-3.5 text-slate-400" />
                <span>{products.length} Products in Stock</span>
              </div>
            </div>
          </div>

          {/* Quick Filter / Catalog Navigation Links */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link
              href={`/${business.slug}/products`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-900 shadow-sm transition-all hover:bg-slate-100"
              style={{ backgroundColor: theme.accentForeground || '#ffffff' }}
            >
              <Search className="size-3.5" />
              <span>Browse All Goods</span>
            </Link>
          </div>
        </div>

        {/* Quick Category Bar */}
        {categories.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
              Departments:
            </span>
            <Link
              href={`/${business.slug}/products`}
              className="shrink-0 px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
            >
              All Items
            </Link>
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/${business.slug}/category/${cat.slug}`}
                className="shrink-0 px-3 py-1 rounded bg-slate-800/60 hover:bg-slate-700 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
