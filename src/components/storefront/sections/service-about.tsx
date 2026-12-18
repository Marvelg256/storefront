import { CheckCircle2, MessageCircle } from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function ServiceAbout({ view }: { view: PublicStorefrontView }) {
  const { business, content, contact, theme } = view;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber);

  const storyText = content.aboutStory || business.description;

  const benefits = content.benefits && content.benefits.length > 0
    ? content.benefits
    : [
        'Experienced and vetted professional practitioners',
        'Direct consultation & clear expectations upfront',
        'Flexible scheduling and attentive communication',
      ];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/50 p-8 sm:p-12 lg:p-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: About Text & Story */}
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">
              About Our Practice
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
              Why Clients Trust {business.name}
            </h2>

            {storyText && (
              <p className="mt-4 text-sm sm:text-base text-neutral-700 dark:text-neutral-300 font-light leading-relaxed">
                {storyText}
              </p>
            )}

            <div className="mt-8 space-y-3">
              {benefits.map((benefit, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle2 className="size-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                  <span className="text-sm text-neutral-800 dark:text-neutral-200 font-medium">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Booking Consultation Card */}
          <div className="lg:col-span-5 w-full">
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 p-6 sm:p-8 shadow-sm text-center flex flex-col items-center">
              <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">
                Direct Appointment Channel
              </span>
              <h3 className="mt-2 text-xl font-bold text-neutral-900 dark:text-white">
                Have questions or need a consultation?
              </h3>
              <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-300 font-light leading-relaxed">
                Reach out on WhatsApp to discuss your exact service requirements, availability, and pricing.
              </p>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-lg text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:opacity-90 transition-all text-center"
                  style={{ backgroundColor: theme.accentColor || '#2563eb' }}
                >
                  <MessageCircle className="size-4" />
                  <span>Start WhatsApp Consultation</span>
                </a>
              )}

              {contact.phone && (
                <span className="mt-3 text-xs text-neutral-500">
                  Direct Line: {contact.phone}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
