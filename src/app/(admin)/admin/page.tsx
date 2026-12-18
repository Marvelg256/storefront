import Link from 'next/link';
import { mockTenants, mockProducts, mockCategories } from '@/lib/mock-data';
import {
  Package,
  FolderTree,
  ExternalLink,
  Plus,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const tenant = mockTenants['meridian-supply'];
  const products = mockProducts['meridian-supply'] || [];
  const categories = mockCategories['meridian-supply'] || [];

  const inStockCount = products.filter((p) => p.stockStatus === 'in_stock').length;
  const lowStockCount = products.filter((p) => p.stockStatus === 'low_stock').length;
  const soldOutCount = products.filter((p) => p.stockStatus === 'sold_out').length;

  return (
    <div className="flex flex-col gap-8">
      {/* Top Welcome & Store Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Store Administration
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {tenant.name}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-neutral-500">
            Public path: <span className="font-mono text-neutral-700 dark:text-neutral-300">/{tenant.slug}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
          >
            <Plus className="size-3.5" />
            <span>Add Product</span>
          </Link>
          <Link
            href={`/${tenant.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <span>Live Store</span>
            <ExternalLink className="size-3.5 text-neutral-400" />
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards (Honest operational metrics, no fake revenue data) */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">Total Catalog</span>
            <Package className="size-4 text-neutral-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">
            {products.length}
          </p>
          <span className="text-[11px] text-neutral-400">Active merchandise items</span>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">Categories</span>
            <FolderTree className="size-4 text-neutral-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">
            {categories.length}
          </p>
          <span className="text-[11px] text-neutral-400">Curated collections</span>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">In Stock</span>
            <CheckCircle2 className="size-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {inStockCount}
          </p>
          <span className="text-[11px] text-neutral-400">Ready for instant dispatch</span>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">Needs Attention</span>
            <AlertCircle className="size-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {lowStockCount + soldOutCount}
          </p>
          <span className="text-[11px] text-neutral-400">{soldOutCount} sold out, {lowStockCount} low</span>
        </div>
      </div>

      {/* Quick Setup Checklist */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">
          Storefront Readiness Checklist
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-start gap-3 rounded-lg border border-neutral-100 bg-neutral-50/70 p-3.5 dark:border-neutral-800 dark:bg-neutral-900/60">
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-neutral-900 dark:text-white">
                WhatsApp Channel Connected
              </h3>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                +{tenant.contact.whatsappNumber} configured for 1-click orders.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-neutral-100 bg-neutral-50/70 p-3.5 dark:border-neutral-800 dark:bg-neutral-900/60">
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-neutral-900 dark:text-white">
                Catalog & Pricing Active
              </h3>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                {products.length} products listed across {categories.length} categories.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-neutral-100 bg-neutral-50/70 p-3.5 dark:border-neutral-800 dark:bg-neutral-900/60">
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-neutral-900 dark:text-white">
                Storefront Live & Accessible
              </h3>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Path routing verified and responding.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Catalog Items Table */}
      <div className="rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden shadow-2xs">
        <div className="flex items-center justify-between p-5 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Recent Merchandise
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Latest items in the product catalog
            </p>
          </div>
          <Link
            href="/admin/products"
            className="text-xs font-semibold text-neutral-700 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-800/60 text-neutral-500 uppercase tracking-wider font-semibold border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {products.slice(0, 5).map((p) => (
                <tr key={p.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-neutral-900 dark:text-white">
                    {p.name}
                  </td>
                  <td className="px-5 py-3.5 text-neutral-500">{p.categoryName}</td>
                  <td className="px-5 py-3.5 font-medium text-neutral-800 dark:text-neutral-200">
                    {p.price !== null ? `${tenant.currency.symbol}${p.price}` : 'On Request'}
                  </td>
                  <td className="px-5 py-3.5">
                    {p.stockStatus === 'in_stock' && (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                        In Stock
                      </span>
                    )}
                    {p.stockStatus === 'low_stock' && (
                      <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                        Low Stock
                      </span>
                    )}
                    {p.stockStatus === 'sold_out' && (
                      <span className="inline-flex items-center rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
                        Sold Out
                      </span>
                    )}
                    {p.stockStatus === 'made_to_order' && (
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                        Made to Order
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="font-semibold text-neutral-900 hover:underline dark:text-white"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
