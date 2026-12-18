'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Building2, 
  Palette, 
  Phone, 
  Share2, 
  SlidersHorizontal, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Loader2,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { updateBusinessSettingsAction } from '@/app/dashboard/[businessId]/actions';
import type { BusinessSettings, BusinessSummary } from '@/lib/business-admin/repository';
import { prepareImage } from '@/lib/media/image-processing';
import clsx from 'clsx';

interface SettingsFormProps {
  business: BusinessSummary;
  settings: BusinessSettings;
  initialLogoUrl?: string | null;
  initialHeroUrl?: string | null;
}

export function SettingsForm({
  business,
  settings,
  initialLogoUrl = null,
  initialHeroUrl = null,
}: SettingsFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'logo_path' | 'hero_image_path' | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Live image preview URLs
  const [logoUrl, setLogoUrl] = useState<string | null>(initialLogoUrl);
  const [heroUrl, setHeroUrl] = useState<string | null>(initialHeroUrl);

  // Live color swatch preview
  const [accentColor, setAccentColor] = useState(settings.accent_color || '#111111');
  const [secondaryColor, setSecondaryColor] = useState(settings.secondary_color || '#f4f4f5');

  // WhatsApp template live editor state
  const defaultTemplate = settings.whatsapp_message_template || 
    'Hi {store_name}, I would like to order {product_name} ({price}) from your storefront.';
  const [messageTemplate, setMessageTemplate] = useState(defaultTemplate);

  function insertToken(token: string) {
    setMessageTemplate((prev) => `${prev} ${token}`.trim());
  }

  // Generate live WhatsApp bubble preview
  const previewMessage = messageTemplate
    .replace(/{store_name}/g, business.name || 'Your Store')
    .replace(/{product_name}/g, 'Classic Canvas Tote')
    .replace(/{price}/g, '$48.00');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    const formData = new FormData(event.currentTarget);
    formData.set('whatsapp_message_template', messageTemplate);
    formData.set('accent_color', accentColor);
    formData.set('secondary_color', secondaryColor);

    const result = await updateBusinessSettingsAction(business.id, formData);

    setIsSaving(false);
    if (!result.success) {
      setStatusMessage({ 
        type: 'error', 
        text: result.error || 'Unable to save settings. Please check your inputs.' 
      });
      return;
    }

    setStatusMessage({ type: 'success', text: 'Store settings saved successfully.' });
    router.refresh();
  }

  async function handleUploadBranding(field: 'logo_path' | 'hero_image_path', file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setStatusMessage({ 
        type: 'error', 
        text: 'Invalid image format. Please upload JPG, PNG, or WebP images.' 
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setStatusMessage({ 
        type: 'error', 
        text: 'File is too large. Images must be 5MB or less.' 
      });
      return;
    }

    setUploadingField(field);
    setStatusMessage(null);

    try {
      const kind = field === 'logo_path' ? 'logo' : 'hero';
      const prepared = await prepareImage(file, kind);
      const formData = new FormData();
      formData.append('kind', kind);
      formData.append('field', field);
      formData.append('file', prepared, 'image.webp');
      const response = await fetch(`/api/dashboard/${business.id}/media`, { method: 'POST', body: formData });
      const saveResult = await response.json() as { success: boolean; error?: string };
      setUploadingField(null);

      if (!response.ok || !saveResult.success) {
        setStatusMessage({ type: 'error', text: saveResult.error || 'Unable to save image.' });
      } else {
        // Immediate local blob preview
        const localBlob = URL.createObjectURL(prepared);
        if (field === 'logo_path') setLogoUrl(localBlob);
        else setHeroUrl(localBlob);

        setStatusMessage({
          type: 'success',
          text: field === 'logo_path' ? 'Store logo updated successfully.' : 'Store hero banner updated successfully.',
        });
        router.refresh();
      }
    } catch (err) {
      setUploadingField(null);
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'An error occurred during upload.',
      });
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{business.name} Settings</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Manage your public storefront identity, branding palette, contact details, and customer ordering preferences.
          </p>
        </div>
      </div>

      {/* Global Status Alert */}
      {statusMessage && (
        <div className={clsx(
          'p-4 rounded-xl border flex items-center justify-between gap-3 text-xs sm:text-sm shadow-2xs animate-in fade-in duration-150',
          statusMessage.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border-rose-200 text-rose-900'
        )}>
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="size-4 text-rose-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-gray-400 hover:text-gray-600 p-0.5"
            aria-label="Dismiss message"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* 1. Business Identity */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Building2 className="size-4 text-gray-700" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900">1. Business Identity</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Storefront Name <span className="text-rose-500">*</span>
              </label>
              <input
                name="name"
                required
                defaultValue={business.name}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="e.g. Meridian Supply"
              />
              <p className="text-[11px] text-gray-400 mt-1">Primary title shown on your storefront and header</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Store Tagline / Slogan
              </label>
              <input
                name="tagline"
                defaultValue={settings.tagline ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="e.g. Daily equipment and essential apparel"
              />
              <p className="text-[11px] text-gray-400 mt-1">Brief subhead displayed beneath your business name</p>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                About / Store Description
              </label>
              <textarea
                name="description"
                rows={3}
                defaultValue={settings.description ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="Share your brand story, craftsmanship, origin, or specialty with your customers..."
              />
              <p className="text-[11px] text-gray-400 mt-1">Displays in the store footer and about section</p>
            </div>
          </div>
        </section>

        {/* 2. Branding & Visual Assets */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Palette className="size-4 text-gray-700" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900">2. Branding & Colors</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Brand Logo with Thumbnail Preview */}
            <div className="p-4 bg-gray-50/70 rounded-xl border border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Brand Logo</span>
                <span className="text-[11px] text-gray-400">Square JPG/PNG/WebP</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="size-14 rounded-xl border border-gray-200 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Store logo" className="size-full object-cover" />
                  ) : (
                    <div className="size-full bg-gray-900 text-white flex items-center justify-center font-bold text-lg">
                      {business.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-700">
                    {logoUrl ? 'Active on your storefront.' : 'Using default monogram logo.'}
                  </p>
                  <label className={clsx(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer transition-colors shadow-2xs',
                    uploadingField === 'logo_path' && 'opacity-50 pointer-events-none'
                  )}>
                    {uploadingField === 'logo_path' ? (
                      <>
                        <Loader2 className="size-3 animate-spin" />
                        <span>Uploading…</span>
                      </>
                    ) : (
                      <>
                        <Upload className="size-3 text-gray-500" />
                        <span>{logoUrl ? 'Replace Logo' : 'Upload Logo'}</span>
                      </>
                    )}
                    <input
                      type="file"
                      disabled={uploadingField === 'logo_path'}
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleUploadBranding('logo_path', e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Storefront Hero Banner with Thumbnail Preview */}
            <div className="p-4 bg-gray-50/70 rounded-xl border border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Hero Banner</span>
                <span className="text-[11px] text-gray-400">Wide Landscape (16:9)</span>
              </div>

              <div className="space-y-2.5">
                <div className="w-full h-20 rounded-lg border border-gray-200 bg-white overflow-hidden relative shadow-2xs">
                  {heroUrl ? (
                    <img src={heroUrl} alt="Hero banner" className="size-full object-cover" />
                  ) : (
                    <div className="size-full bg-linear-to-r from-gray-900 to-gray-800 text-white flex items-center justify-center text-xs font-medium px-4 text-center">
                      Default Storefront Gradient Banner
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    {heroUrl ? 'Custom banner active.' : 'No custom banner uploaded.'}
                  </span>
                  <label className={clsx(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer transition-colors shadow-2xs',
                    uploadingField === 'hero_image_path' && 'opacity-50 pointer-events-none'
                  )}>
                    {uploadingField === 'hero_image_path' ? (
                      <>
                        <Loader2 className="size-3 animate-spin" />
                        <span>Uploading…</span>
                      </>
                    ) : (
                      <>
                        <Upload className="size-3 text-gray-500" />
                        <span>{heroUrl ? 'Replace Banner' : 'Upload Banner'}</span>
                      </>
                    )}
                    <input
                      type="file"
                      disabled={uploadingField === 'hero_image_path'}
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleUploadBranding('hero_image_path', e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Accent Color with Live WhatsApp Button Preview */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Accent Brand Color (Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accentColor.startsWith('#') ? accentColor : '#111111'}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="size-9 p-0.5 rounded-lg border border-gray-300 cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  placeholder="#111111"
                  className="w-full font-mono text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black uppercase"
                />
              </div>

              {/* Live Button Preview */}
              <div className="pt-2">
                <span className="text-[11px] text-gray-400 block mb-1">Storefront Button Preview:</span>
                <div
                  style={{ backgroundColor: accentColor }}
                  className="w-fit px-3.5 py-1.5 rounded-lg text-white text-xs font-semibold shadow-xs flex items-center gap-1.5"
                >
                  <MessageSquare className="size-3.5" />
                  <span>Order on WhatsApp</span>
                </div>
              </div>
            </div>

            {/* Secondary Color */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Secondary / Surface Color (Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={secondaryColor.startsWith('#') ? secondaryColor : '#f4f4f5'}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="size-9 p-0.5 rounded-lg border border-gray-300 cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  placeholder="#f4f4f5"
                  className="w-full font-mono text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black uppercase"
                />
              </div>
              <p className="text-[11px] text-gray-400">Used for secondary chips and backdrop accents</p>
            </div>
          </div>
        </section>

        {/* 3. Contact & WhatsApp Channels */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Phone className="size-4 text-gray-700" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900">3. Contact & WhatsApp Ordering</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* WhatsApp Ordering Number with High Priority Callout */}
            <div className="sm:col-span-2 p-4 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="size-4 text-emerald-700" />
                  <label className="text-xs font-bold text-emerald-950">
                    WhatsApp Ordering Number <span className="text-rose-500">*</span>
                  </label>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Critical Channel
                </span>
              </div>
              <input
                name="whatsapp_number"
                defaultValue={settings.whatsapp_number ?? ''}
                className="w-full px-3.5 py-2 border border-emerald-300 rounded-lg text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                placeholder="+14155552671"
              />
              <p className="text-[11px] text-emerald-900/80 leading-relaxed">
                Enter your phone number with your country code without spaces or dashes (e.g. <code>+14155552671</code> or <code>447123456789</code>).
                When shoppers click &ldquo;Order on WhatsApp&rdquo;, this is the phone number that receives their messages.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Customer Support Phone
              </label>
              <input
                name="phone"
                defaultValue={settings.phone ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="+1 (555) 019-2834"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Store Support Email
              </label>
              <input
                name="public_email"
                type="email"
                defaultValue={settings.public_email ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="hello@yourbusiness.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Physical Store Address (Optional)
              </label>
              <input
                name="address"
                defaultValue={settings.address ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="452 Broadway, Suite 3A, New York, NY"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Store Hours (Optional)
              </label>
              <input
                name="opening_hours"
                defaultValue={settings.opening_hours ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="Mon – Fri: 10am – 7pm, Sat: 11am – 5pm"
              />
            </div>
          </div>
        </section>

        {/* 4. Social Profiles */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Share2 className="size-4 text-gray-700" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900">4. Social Profiles</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Instagram URL
              </label>
              <input
                name="instagram_url"
                defaultValue={settings.instagram_url ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="https://instagram.com/yourhandle"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                X (Twitter) URL
              </label>
              <input
                name="x_url"
                defaultValue={settings.x_url ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="https://x.com/yourhandle"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Facebook Page URL
              </label>
              <input
                name="facebook_url"
                defaultValue={settings.facebook_url ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="https://facebook.com/yourpage"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Official Website URL
              </label>
              <input
                name="website_url"
                defaultValue={settings.website_url ?? ''}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="https://yourbrand.com"
              />
            </div>
          </div>
        </section>

        {/* 5. Storefront Preferences & WhatsApp Template */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <SlidersHorizontal className="size-4 text-gray-700" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900">5. Storefront Preferences</h2>
          </div>

          <div className="space-y-4">
            {/* Currency Code */}
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Display Currency
              </label>
              <select
                name="currency_code"
                defaultValue={settings.currency_code || 'USD'}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black"
              >
                <option value="USD">USD ($) — US Dollar</option>
                <option value="EUR">EUR (€) — Euro</option>
                <option value="GBP">GBP (£) — British Pound</option>
                <option value="CAD">CAD (C$) — Canadian Dollar</option>
                <option value="AUD">AUD (A$) — Australian Dollar</option>
                <option value="NGN">NGN (₦) — Nigerian Naira</option>
                <option value="KES">KES (KSh) — Kenyan Shilling</option>
                <option value="ZAR">ZAR (R) — South African Rand</option>
              </select>
            </div>

            {/* WhatsApp Message Template with Live Token Pills and Preview */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <label className="text-xs font-semibold text-gray-800">
                  Default WhatsApp Order Message Template
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-gray-500">Insert token:</span>
                  <button
                    type="button"
                    onClick={() => insertToken('{product_name}')}
                    className="px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 font-mono text-[10px] font-semibold transition-colors"
                  >
                    + {'{product_name}'}
                  </button>
                  <button
                    type="button"
                    onClick={() => insertToken('{price}')}
                    className="px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 font-mono text-[10px] font-semibold transition-colors"
                  >
                    + {'{price}'}
                  </button>
                  <button
                    type="button"
                    onClick={() => insertToken('{store_name}')}
                    className="px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 font-mono text-[10px] font-semibold transition-colors"
                  >
                    + {'{store_name}'}
                  </button>
                </div>
              </div>

              <textarea
                name="whatsapp_message_template"
                rows={3}
                value={messageTemplate}
                onChange={(e) => setMessageTemplate(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black font-sans"
              />

              {/* Live WhatsApp Bubble Preview */}
              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-600">
                  <Sparkles className="size-3 text-amber-600" />
                  <span>Live Customer WhatsApp Message Preview:</span>
                </div>
                <div className="bg-[#E7FED4] p-3 rounded-xl rounded-tr-none text-xs text-gray-900 shadow-2xs inline-block max-w-lg border border-[#D0F3B5] leading-relaxed">
                  &ldquo;{previewMessage}&rdquo;
                </div>
              </div>
            </div>

            {/* Catalog Display Toggles */}
            <div className="pt-2 border-t border-gray-100 space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer">
                <input
                  name="show_prices"
                  type="checkbox"
                  defaultChecked={settings.show_prices}
                  className="size-4 rounded border-gray-300 text-black focus:ring-black"
                />
                <span>Display product prices on public storefront</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer">
                <input
                  name="show_stock_status"
                  type="checkbox"
                  defaultChecked={settings.show_stock_status}
                  className="size-4 rounded border-gray-300 text-black focus:ring-black"
                />
                <span>Display stock availability badges (In Stock, Low Stock, etc.)</span>
              </label>
            </div>
          </div>
        </section>

        {/* Form Submit Footer */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-black hover:bg-gray-800 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 shadow-xs"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Saving settings…</span>
              </>
            ) : (
              <span>Save All Settings</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
