'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tenant, Category } from '@/types/storefront';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

interface StorefrontHeaderProps {
  tenant: Tenant;
  categories: Category[];
}

export function StorefrontHeader({ tenant, categories }: StorefrontHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const storeBaseUrl = `/${tenant.slug}`;
  const whatsappUrl = buildWhatsAppUrl(tenant.contact.whatsappNumber);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200/60 bg-[#FAFAF8]/90 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/90 transition-colors">
      <div className="mx-auto flex h-16 sm:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Wordmark (High-end architectural typography) */}
        <div className="flex items-center gap-8 lg:gap-12">
          <Link
            href={storeBaseUrl}
            className="flex items-center gap-2 text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-neutral-900 dark:text-neutral-50 hover:opacity-80 transition-opacity"
          >
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: tenant.accentColor }}
            />
            <span>{tenant.name}</span>
          </Link>

          {/* Desktop Navigation (Quiet text hierarchy) */}
          <nav className="hidden md:flex items-center gap-7 text-xs tracking-wider uppercase font-medium text-neutral-500 dark:text-neutral-400">
            <Link
              href={`${storeBaseUrl}/products`}
              className={`transition-colors hover:text-neutral-900 dark:hover:text-neutral-100 ${
                pathname === `${storeBaseUrl}/products`
                  ? 'text-neutral-900 font-semibold dark:text-white underline underline-offset-8 decoration-neutral-300'
                  : ''
              }`}
            >
              Catalog
            </Link>
            {categories.slice(0, 4).map((cat) => (
              <Link
                key={cat.id}
                href={`${storeBaseUrl}/category/${cat.slug}`}
                className={`transition-colors hover:text-neutral-900 dark:hover:text-neutral-100 ${
                  pathname === `${storeBaseUrl}/category/${cat.slug}`
                    ? 'text-neutral-900 font-semibold dark:text-white underline underline-offset-8 decoration-neutral-300'
                    : ''
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Direct Customer Service / WhatsApp Inquiry Link */}
        <div className="flex items-center gap-4">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white transition-colors"
            >
              <span>Inquire on WhatsApp</span>
              <ArrowUpRight className="size-3.5 opacity-60" />
            </a>
          ) : null}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex md:hidden items-center justify-center p-2 rounded text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-neutral-200 bg-[#FAFAF8] px-6 pt-6 pb-8 dark:border-neutral-800 dark:bg-neutral-950 animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
              Navigation
            </span>
            <Link
              href={`${storeBaseUrl}/products`}
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-normal tracking-wide text-neutral-900 dark:text-neutral-100"
            >
              All Catalog
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`${storeBaseUrl}/category/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-normal tracking-wide text-neutral-700 dark:text-neutral-300"
              >
                {cat.name}
              </Link>
            ))}

            <div className="mt-4 pt-6 border-t border-neutral-200/60 dark:border-neutral-800 flex flex-col gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                Direct Contact
              </span>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded bg-neutral-900 py-3 px-4 text-xs font-medium text-white tracking-wide hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
                >
                  <span>Chat via WhatsApp</span>
                  <ArrowUpRight className="size-3.5" />
                </a>
              )}

              {tenant.contact.phone && (
                <p className="text-xs text-neutral-500 font-light">
                  Telephone: {tenant.contact.phone}
                </p>
              )}
              {tenant.contact.hours && (
                <p className="text-xs text-neutral-500 font-light">
                  Operating Hours: {tenant.contact.hours}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
