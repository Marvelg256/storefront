'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Settings,
  ExternalLink,
  Menu,
  X,
  Store,
} from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Package, exact: false },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree, exact: false },
  { href: '/admin/settings', label: 'Store Settings', icon: Settings, exact: false },
];

export function AdminNav() {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Top Mobile Bar */}
      <header className="md:hidden flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-4 dark:border-neutral-800 dark:bg-neutral-900 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Store className="size-5 text-neutral-800 dark:text-neutral-200" />
          <span className="text-sm font-bold tracking-tight text-neutral-900 dark:text-white">
            Storefront Admin
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/meridian-supply"
            target="_blank"
            className="flex items-center gap-1 rounded bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
          >
            <span>Live Store</span>
            <ExternalLink className="size-3" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="p-1.5 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded"
            aria-label="Toggle admin navigation"
          >
            {mobileNavOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-x-0 top-14 z-30 border-b border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900 animate-in slide-in-from-top-2">
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                      : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800'
                  }`}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {/* Desktop Sidebar (Persistent) */}
      <aside className="hidden md:flex w-64 flex-col border-r border-neutral-200 bg-neutral-50/70 p-5 dark:border-neutral-800 dark:bg-neutral-900/40 shrink-0 min-h-screen">
        {/* Brand/Store Info */}
        <div className="flex items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Admin Suite
            </span>
            <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
              Meridian Supply
            </h2>
          </div>
          <span className="inline-flex size-2 rounded-full bg-emerald-500" title="Storefront Active" />
        </div>

        {/* Navigation Items */}
        <nav className="mt-6 flex flex-1 flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:bg-neutral-200/60 dark:text-neutral-400 dark:hover:bg-neutral-800/60'
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom: Storefront Preview Link */}
        <div className="mt-auto pt-6 border-t border-neutral-200 dark:border-neutral-800">
          <Link
            href="/meridian-supply"
            target="_blank"
            className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-3 text-xs font-semibold text-neutral-700 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <Store className="size-4 text-neutral-500" />
              <span>View Live Storefront</span>
            </div>
            <ExternalLink className="size-3.5 text-neutral-400" />
          </Link>
        </div>
      </aside>
    </>
  );
}
