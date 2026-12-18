import Link from 'next/link';
import { Tenant, Category } from '@/types/storefront';
import { ArrowUpRight } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

interface StorefrontFooterProps {
  tenant: Tenant;
  categories: Category[];
}

export function StorefrontFooter({ tenant, categories }: StorefrontFooterProps) {
  const storeBaseUrl = `/${tenant.slug}`;
  const whatsappUrl = buildWhatsAppUrl(tenant.contact.whatsappNumber);

  return (
    <footer className="w-full border-t border-neutral-200/60 bg-[#F6F5F2] dark:border-neutral-800 dark:bg-neutral-950 mt-auto pt-16 sm:pt-20 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Identity & Mission Statement (5 cols on lg) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-900 dark:text-white">
              {tenant.name}
            </span>
            <p className="text-xs tracking-wider uppercase text-neutral-600 font-medium">
              {tenant.tagline}
            </p>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 font-light leading-relaxed max-w-sm">
              {tenant.description}
            </p>
            {whatsappUrl && (
              <div className="mt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-900 hover:text-neutral-600 dark:text-white dark:hover:text-neutral-300 underline underline-offset-4"
                >
                  <span>Direct WhatsApp Inquiry</span>
                  <ArrowUpRight className="size-3" />
                </a>
              </div>
            )}
          </div>

          {/* Catalog Collections (3 cols on lg) */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-900 dark:text-white">
              Collections
            </h3>
            <ul className="space-y-2.5 text-xs text-neutral-600 dark:text-neutral-400 font-light">
              <li>
                <Link
                  href={`${storeBaseUrl}/products`}
                  className="hover:text-neutral-900 dark:hover:text-white transition-colors"
                >
                  Complete Catalog
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`${storeBaseUrl}/category/${cat.slug}`}
                    className="hover:text-neutral-900 dark:hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Location & Operating Hours (4 cols on lg) */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-900 dark:text-white">
              Studio & Contact
            </h3>
            <div className="space-y-2 text-xs text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
              {tenant.contact.address && <p>{tenant.contact.address}</p>}
              {tenant.contact.hours && (
                <p className="text-neutral-600">Hours: {tenant.contact.hours}</p>
              )}
              {tenant.contact.phone && (
                <p>Phone: {tenant.contact.phone}</p>
              )}
              {tenant.contact.email && (
                <p>
                  Email:{' '}
                  <a
                    href={`mailto:${tenant.contact.email}`}
                    className="underline hover:text-neutral-900 dark:hover:text-white"
                  >
                    {tenant.contact.email}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Minimal Copyright Row */}
        <div className="mt-16 sm:mt-20 border-t border-neutral-200/60 pt-6 flex flex-col sm:flex-row items-baseline justify-between gap-2 text-[11px] text-neutral-500 font-light">
          <p>© {new Date().getFullYear()} {tenant.name}. All product inquiries confirmed via WhatsApp.</p>
          <div className="flex gap-4 tracking-wider uppercase text-[10px]">
            {tenant.socials.instagram && <span>Instagram: @{tenant.socials.instagram}</span>}
            {tenant.socials.x && <span>X: @{tenant.socials.x}</span>}
          </div>
        </div>
      </div>
    </footer>
  );
}
