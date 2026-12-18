import { MessageCircle, CheckCircle } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function CatalogBenefits({ view }: { view: PublicStorefrontView }) {
  const { business, content, contact, theme } = view;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber);

  const benefits = content.benefits && content.benefits.length > 0
    ? content.benefits
    : [
        'Direct merchant wholesale & retail supply',
        'Transparent stock counts & verified pricing',
        'Direct WhatsApp support for bulk inquiries',
      ];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="rounded-xl border border-slate-200 bg-slate-50 dark:bg-neutral-900/60 dark:border-neutral-800 p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Merchant Strengths */}
          <div className="lg:col-span-8">
            <h3 className="text-base font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Why Source from {business.name}
            </h3>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {benefits.map((b, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                  <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                    {b}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Quick Inquiry Box */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-neutral-800 pt-6 lg:pt-0 lg:pl-8 flex flex-col gap-2">
            <span className="text-xs text-slate-500 font-medium">Need immediate inventory or specs?</span>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg py-3 px-4 text-xs font-bold text-white shadow-xs hover:opacity-95 transition-all text-center"
                style={{ backgroundColor: theme.accentColor || '#0f172a' }}
              >
                <MessageCircle className="size-4" />
                <span>Inquire on WhatsApp</span>
              </a>
            )}
            {contact.phone && (
              <span className="text-[11px] text-slate-500 text-center">
                Phone: {contact.phone}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
