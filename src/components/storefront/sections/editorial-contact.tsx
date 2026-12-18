import { MessageCircle } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function EditorialContact({ view }: { view: PublicStorefrontView }) {
  const { business, contact } = view;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="border-t border-neutral-200/80 pt-16 sm:pt-24 dark:border-neutral-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">
              Personalized Service
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white uppercase">
              Order Directly on WhatsApp
            </h2>
            <p className="mt-4 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 font-light leading-relaxed max-w-2xl">
              Skip checkout friction, accounts, and complicated cart procedures. When you find an item you desire, message {business.name} on WhatsApp. Our merchant team confirms stock, assists with sizing, and coordinates secure payment.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-[3px] bg-neutral-900 py-4 px-6 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 transition-all text-center"
              >
                <MessageCircle className="size-4 text-emerald-500" />
                <span>Start WhatsApp Inquiry</span>
              </a>
            )}
            {contact.phone && (
              <span className="text-center text-xs text-neutral-600 dark:text-neutral-400 font-light">
                Telephone: {contact.phone}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
