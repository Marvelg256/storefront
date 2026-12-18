'use client';

import { useState } from 'react';
import { X, Sparkles, Check } from 'lucide-react';

interface PlatformCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PlatformCreateModal({ isOpen, onClose }: PlatformCreateModalProps) {
  const [businessName, setBusinessName] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Fashion & Apparel');
  const [whatsapp, setWhatsapp] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleNameChange = (val: string) => {
    setBusinessName(val);
    const generated = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    setSlug(generated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setBusinessName('');
    setSlug('');
    setWhatsapp('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900 shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-md text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
          aria-label="Close dialog"
        >
          <X className="size-5" />
        </button>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <Sparkles className="size-3 text-emerald-600" />
                <span>Storefront Handle Reservation</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Claim Your Storefront
              </h2>
              <p className="mt-1 text-xs text-neutral-500 leading-relaxed font-light">
                Reserve your unique business address and start receiving orders directly over WhatsApp.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Business or Brand Name *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Nordic Leatherworks"
                className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 text-xs text-neutral-900 focus:border-neutral-900 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Your Unique Storefront URL
              </label>
              <div className="flex items-center rounded-lg border border-neutral-200 bg-neutral-100/70 px-3 py-2.5 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950">
                <span className="font-mono text-neutral-400">storefront.com/</span>
                <span className="font-mono font-bold text-neutral-900 dark:text-white">
                  {slug || 'your-business'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  Merchandise Sector
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 text-xs text-neutral-800 focus:border-neutral-900 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200"
                >
                  <option value="Fashion & Apparel">Fashion & Apparel</option>
                  <option value="Electronics & Audio">Electronics & Audio</option>
                  <option value="Home & Living">Home & Living</option>
                  <option value="Beauty & Apothecary">Beauty & Apothecary</option>
                  <option value="Handmade Craft">Handmade Craft</option>
                  <option value="Campus & Student Retail">Campus & Student Retail</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  Business WhatsApp Number
                </label>
                <input
                  type="text"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+46 70 123 4567"
                  className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 text-xs text-neutral-900 focus:border-neutral-900 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
                />
              </div>
            </div>

            <div className="mt-2 flex flex-col gap-2.5">
              <button
                type="submit"
                className="w-full rounded-lg bg-neutral-900 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 transition-all cursor-pointer"
              >
                Reserve Storefront Handle
              </button>
              <p className="text-[11px] text-neutral-400 text-center font-light">
                Frontend prototype preview. No payment or credit card required.
              </p>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-center text-center py-6 gap-4 animate-in fade-in-50 duration-300">
            <div className="size-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
              <Check className="size-7" />
            </div>

            <div>
              <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Handle Reserved!
              </h3>
              <p className="mt-2 text-xs text-neutral-500 font-light max-w-sm">
                Your reservation for <code className="font-mono font-bold text-neutral-900 dark:text-white">storefront.com/{slug}</code> has been recorded for the upcoming merchant pilot cohort.
              </p>
            </div>

            <div className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-left dark:border-neutral-800 dark:bg-neutral-950 text-xs">
              <div className="flex justify-between py-1 border-b border-neutral-200/60 dark:border-neutral-800">
                <span className="text-neutral-500">Business:</span>
                <span className="font-semibold text-neutral-900 dark:text-white">{businessName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-200/60 dark:border-neutral-800">
                <span className="text-neutral-500">Category:</span>
                <span className="font-semibold text-neutral-900 dark:text-white">{category}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">WhatsApp:</span>
                <span className="font-semibold text-neutral-900 dark:text-white">{whatsapp}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="mt-2 rounded-lg bg-neutral-900 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white dark:bg-white dark:text-neutral-900 hover:opacity-90"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
