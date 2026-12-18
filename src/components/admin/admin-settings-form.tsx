'use client';

import { useState } from 'react';
import { Tenant } from '@/types/storefront';
import { Check, Store, MessageCircle, Sliders, Globe } from 'lucide-react';

interface AdminSettingsFormProps {
  initialTenant: Tenant;
}

export function AdminSettingsForm({ initialTenant }: AdminSettingsFormProps) {
  const [name, setName] = useState(initialTenant.name);
  const [tagline, setTagline] = useState(initialTenant.tagline);
  const [description, setDescription] = useState(initialTenant.description);
  const [whatsappNumber, setWhatsappNumber] = useState(initialTenant.contact.whatsappNumber);
  const [phone, setPhone] = useState(initialTenant.contact.phone);
  const [email, setEmail] = useState(initialTenant.contact.email || '');
  const [address, setAddress] = useState(initialTenant.contact.address || '');
  const [hours, setHours] = useState(initialTenant.contact.hours || '');
  const [instagram, setInstagram] = useState(initialTenant.socials.instagram || '');
  const [showPrices, setShowPrices] = useState(initialTenant.settings.showPrices);
  const [showStockStatus, setShowStockStatus] = useState(initialTenant.settings.showStockStatus);
  const [accentColor, setAccentColor] = useState(initialTenant.accentColor);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8 max-w-4xl pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-5 dark:border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Storefront Settings
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-neutral-500">
            Configure branding, WhatsApp ordering parameters, contact channels, and feature visibility
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 shrink-0"
        >
          <Check className="size-3.5" />
          <span>Save Settings</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <Check className="size-4 text-emerald-600" />
          <span>Store settings successfully updated (mock state).</span>
        </div>
      )}

      {/* 1. Brand Identity */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900 flex flex-col gap-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
          <Store className="size-4 text-neutral-500" />
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
            Business Identity & Branding
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Business Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            Store Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div className="flex flex-col gap-1.5 max-w-xs">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            Brand Accent Color (Hex)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="size-8 rounded border border-neutral-200 cursor-pointer p-0"
            />
            <input
              type="text"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-28 rounded-md border border-neutral-200 bg-white p-2 text-xs font-mono text-neutral-900 uppercase dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>
        </div>
      </div>

      {/* 2. WhatsApp Ordering Channel */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900 flex flex-col gap-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
          <MessageCircle className="size-4 text-emerald-600" />
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
            WhatsApp Contact & Orders
          </h2>
        </div>

        <div className="flex flex-col gap-1.5 max-w-md">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            WhatsApp Phone Number (with Country Code, digits only) *
          </label>
          <input
            type="text"
            required
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder="e.g. 4681234567 or 14155550198"
            className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs font-mono text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
          />
          <p className="text-[11px] text-neutral-400">
            This number receives direct customer product order inquiries via wa.me deep links.
          </p>
        </div>
      </div>

      {/* 3. Physical & Contact Info */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900 flex flex-col gap-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
          <Globe className="size-4 text-neutral-500" />
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
            Contact Details & Store Info
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Display Phone
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Support Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Physical Address / Location
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Operating Hours
            </label>
            <input
              type="text"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5 max-w-sm">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            Instagram Handle
          </label>
          <div className="flex items-center gap-1">
            <span className="text-neutral-400 text-xs">@</span>
            <input
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="brandname"
              className="w-full rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>
        </div>
      </div>

      {/* 4. Storefront Visibility Toggles */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900 flex flex-col gap-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
          <Sliders className="size-4 text-neutral-500" />
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
            Storefront Feature Visibility
          </h2>
        </div>

        <div className="flex flex-col gap-4">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showPrices}
              onChange={(e) => setShowPrices(e.target.checked)}
              className="size-4 mt-0.5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
            />
            <div>
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                Show Prices Publicly
              </p>
              <p className="text-[11px] text-neutral-500">
                When disabled, product prices are hidden across all catalog cards and detail pages. Customers are prompted to inquire.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showStockStatus}
              onChange={(e) => setShowStockStatus(e.target.checked)}
              className="size-4 mt-0.5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
            />
            <div>
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                Show Stock Status & Badges
              </p>
              <p className="text-[11px] text-neutral-500">
                Display &quot;Sold Out&quot;, &quot;Low Stock&quot;, and &quot;Made to Order&quot; badges on product cards.
              </p>
            </div>
          </label>
        </div>
      </div>
    </form>
  );
}
