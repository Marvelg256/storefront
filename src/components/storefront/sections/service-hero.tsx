import { MessageCircle, Phone, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function ServiceHero({ view }: { view: PublicStorefrontView }) {
  const { business, theme, content, contact } = view;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber);

  return (
    <section className="w-full bg-neutral-900 text-white border-b border-neutral-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Main Service Value Prop */}
          <div className="lg:col-span-8 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 rounded-md px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-neutral-800 border border-neutral-700 text-neutral-300">
              <ShieldCheck className="size-3.5 text-blue-400" />
              <span>{content.campaignBadge || 'Professional Services & Consultations'}</span>
            </div>

            <h1 className="mt-4 text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
              {content.heroHeadline || business.name}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-neutral-300 font-light leading-relaxed max-w-2xl">
              {content.heroSubheadline || business.description || 'Specialized expertise, direct client consultations, and tailored appointments.'}
            </p>

            {/* Direct Contact CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all hover:opacity-95"
                  style={{ backgroundColor: theme.accentColor || '#2563eb' }}
                >
                  <MessageCircle className="size-4" />
                  <span>{content.ctaLabel || 'Book Appointment on WhatsApp'}</span>
                </a>
              )}

              {contact.phone && (
                <a
                  href={`tel:${contact.phone}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-neutral-700 bg-neutral-800 text-xs font-semibold text-neutral-200 hover:bg-neutral-700 transition-colors"
                >
                  <Phone className="size-4 text-neutral-400" />
                  <span>Call {contact.phone}</span>
                </a>
              )}
            </div>

            {/* Trust points */}
            <div className="mt-8 pt-6 border-t border-neutral-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                <span>Verified Direct Provider</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                <span>Direct WhatsApp Inquiries</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                <span>Tailored Quotes & Times</span>
              </div>
            </div>
          </div>

          {/* Right Hero Branding Card */}
          <div className="lg:col-span-4 w-full">
            <div className="rounded-2xl border border-neutral-800 bg-neutral-800/60 p-6 sm:p-8 backdrop-blur-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-300">
                Business Information
              </h3>
              <div className="space-y-3 text-xs text-neutral-400">
                {contact.address && (
                  <div>
                    <span className="text-neutral-500 block text-[10px] uppercase font-bold">Location</span>
                    <span className="text-neutral-200 font-medium">{contact.address}</span>
                  </div>
                )}
                {contact.hours && (
                  <div>
                    <span className="text-neutral-500 block text-[10px] uppercase font-bold">Hours</span>
                    <span className="text-neutral-200 font-medium">{contact.hours}</span>
                  </div>
                )}
                {contact.email && (
                  <div>
                    <span className="text-neutral-500 block text-[10px] uppercase font-bold">Email</span>
                    <span className="text-neutral-200 font-medium">{contact.email}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
