'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  Check, 
  AlertCircle, 
  Loader2, 
  Plus, 
  Trash2, 
  Eye
} from 'lucide-react';
import type { StorefrontContentDocument, OnboardingAnswers } from '@/types/storefront-content';
import type { CategoryRecord, ProductRecord } from '@/lib/business-admin/repository';
import type { TemplateKey } from '@/types/templates';
import { TemplateSelectorCard } from './template-selector-card';
import { GuidedOnboardingModal } from './guided-onboarding-modal';
import { recommendTemplate } from '@/lib/templates/recommendation';
import { saveDraftContentAction } from '@/app/dashboard/[businessId]/content/actions';

interface StorefrontContentEditorProps {
  businessId: string;
  businessName: string;
  industry: string | null;
  tagline: string | null;
  description: string | null;
  initialDraft: StorefrontContentDocument;
  initialAnswers: OnboardingAnswers;
  categories: CategoryRecord[];
  products: ProductRecord[];
  lifecycleStatus: string;
  changeRequest?: string;
}

export function StorefrontContentEditor({
  businessId,
  businessName,
  industry,
  tagline,
  description,
  initialDraft,
  initialAnswers,
  categories,
  products,
  lifecycleStatus,
  changeRequest,
}: StorefrontContentEditorProps) {
  const [draft, setDraft] = useState<StorefrontContentDocument>(initialDraft);
  const [answers, setAnswers] = useState<OnboardingAnswers>(initialAnswers);
  const [showOnboarding, setShowOnboarding] = useState(
    !initialAnswers.completedAt && (!initialDraft.heroHeadline || !initialDraft.benefits?.length)
  );

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isLocked = lifecycleStatus === 'pending_approval' || lifecycleStatus === 'suspended';

  // Compute recommendation
  const recommendation = recommendTemplate(industry, answers);
  const selectedTemplate = (draft.templateKey || 'editorial') as TemplateKey;

  // Benefits handlers
  const handleBenefitChange = (index: number, val: string) => {
    const list = [...(draft.benefits || [])];
    list[index] = val;
    setDraft({ ...draft, benefits: list });
  };

  const handleAddBenefit = () => {
    const list = [...(draft.benefits || [])];
    if (list.length < 6) {
      list.push('');
      setDraft({ ...draft, benefits: list });
    }
  };

  const handleRemoveBenefit = (index: number) => {
    const list = (draft.benefits || []).filter((_, i) => i !== index);
    setDraft({ ...draft, benefits: list });
  };

  // Toggle featured category
  const toggleFeaturedCategory = (catId: string) => {
    const current = draft.featuredCategoryIds || [];
    const updated = current.includes(catId)
      ? current.filter((id) => id !== catId)
      : [...current, catId];
    setDraft({ ...draft, featuredCategoryIds: updated });
  };

  // Toggle featured product
  const toggleFeaturedProduct = (prodId: string) => {
    const current = draft.featuredProductIds || [];
    const updated = current.includes(prodId)
      ? current.filter((id) => id !== prodId)
      : [...current, prodId];
    setDraft({ ...draft, featuredProductIds: updated });
  };

  // Form submission
  const handleSave = () => {
    if (isLocked) return;
    setSaveStatus('saving');
    setErrorMessage(null);

    startTransition(async () => {
      const res = await saveDraftContentAction(businessId, draft, answers);
      if (res.success) {
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 3000);
      } else {
        setSaveStatus('error');
        setErrorMessage(res.error || 'Failed to save changes');
      }
    });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Storefront Content & Design</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-gray-100 text-gray-700">
              Draft
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            Author your brand story, customer promises, and template layout without touching code.
          </p>
        </div>

        {/* Global actions: Preview button & Setup Wizard trigger */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowOnboarding(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg shadow-2xs transition-colors"
          >
            <Sparkles className="size-3.5 text-amber-500" /> Setup Guide
          </button>
          <Link
            href={`/dashboard/${businessId}/preview`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-black hover:bg-gray-800 rounded-lg shadow-sm transition-colors"
          >
            <Eye className="size-3.5" /> View Preview
          </Link>
        </div>
      </div>

      {/* Review Notes / Lifecycle notice if change requested or locked */}
      {changeRequest && (
        <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 flex items-start gap-3">
          <AlertCircle className="size-5 text-amber-600 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">Change Request from Platform Team</h4>
            <p className="text-xs text-amber-900/90 leading-relaxed">{changeRequest}</p>
          </div>
        </div>
      )}

      {isLocked && (
        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/70 text-blue-900 text-xs flex items-center gap-3">
          <AlertCircle className="size-4 text-blue-600 shrink-0" />
          <span>
            {lifecycleStatus === 'pending_approval'
              ? 'Your store is currently under review by the platform team. Content editing is locked until review completes.'
              : 'Your store is suspended. Contact platform support to resume edits.'}
          </span>
        </div>
      )}

      {/* Sticky Save Bar / Save Status Indicator */}
      <div className="sticky top-20 z-20 bg-white/95 backdrop-blur-sm p-3 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs">
          {saveStatus === 'saving' && (
            <span className="flex items-center gap-1.5 text-blue-600 font-medium">
              <Loader2 className="size-3.5 animate-spin" /> Saving changes…
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
              <Check className="size-3.5" /> All changes saved
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="flex items-center gap-1.5 text-rose-600 font-medium">
              <AlertCircle className="size-3.5" /> {errorMessage || 'Unable to save'}
            </span>
          )}
          {saveStatus === 'idle' && (
            <span className="text-gray-500">
              Unpublished draft changes persist safely.
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isLocked || isPending || saveStatus === 'saving'}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-black hover:bg-gray-800 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
        >
          {saveStatus === 'saving' ? 'Saving…' : 'Save Draft'}
        </button>
      </div>

      {/* SECTION 1: TEMPLATE SELECTION */}
      <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
        <TemplateSelectorCard
          selectedKey={selectedTemplate}
          recommendedKey={recommendation.recommendedKey}
          recommendationReason={recommendation.reason}
          onSelect={(key) => setDraft({ ...draft, templateKey: key })}
          disabled={isLocked}
        />
      </section>

      {/* SECTION 2: HERO & PRIMARY MESSAGING */}
      <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <h2 className="text-sm font-semibold text-gray-900">Hero Section</h2>
          <p className="text-xs text-gray-500">
            The headline and introductory message shoppers see when they first arrive at your store.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label htmlFor="heroHeadline" className="block text-xs font-medium text-gray-700 mb-1">
              Hero Headline
            </label>
            <input
              id="heroHeadline"
              type="text"
              value={draft.heroHeadline || ''}
              onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })}
              placeholder={businessName}
              disabled={isLocked}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none disabled:bg-gray-50"
            />
          </div>

          <div>
            <label htmlFor="heroSubheadline" className="block text-xs font-medium text-gray-700 mb-1">
              Hero Subheadline
            </label>
            <textarea
              id="heroSubheadline"
              rows={2}
              value={draft.heroSubheadline || ''}
              onChange={(e) => setDraft({ ...draft, heroSubheadline: e.target.value })}
              placeholder={description || 'A brief summary of your merchandise and standards.'}
              disabled={isLocked}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none disabled:bg-gray-50 resize-y"
            />
          </div>

          <div>
            <label htmlFor="ctaLabel" className="block text-xs font-medium text-gray-700 mb-1">
              Primary Action Button Label
            </label>
            <input
              id="ctaLabel"
              type="text"
              value={draft.ctaLabel || ''}
              onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
              placeholder="Order on WhatsApp"
              disabled={isLocked}
              className="w-full max-w-sm rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none disabled:bg-gray-50"
            />
          </div>
        </div>
      </section>

      {/* SECTION 3: STORY & PHILOSOPHY */}
      <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <h2 className="text-sm font-semibold text-gray-900">Brand Story & Philosophy</h2>
          <p className="text-xs text-gray-500">
            Tell shoppers about your origins, quality standards, or mission.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label htmlFor="aboutStory" className="block text-xs font-medium text-gray-700 mb-1">
              About / Merchant Story
            </label>
            <textarea
              id="aboutStory"
              rows={4}
              value={draft.aboutStory || ''}
              onChange={(e) => setDraft({ ...draft, aboutStory: e.target.value })}
              placeholder={`Share the background of ${businessName}, what inspires you, and why customers trust your craftsmanship.`}
              disabled={isLocked}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none disabled:bg-gray-50 resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="campaignBadge" className="block text-xs font-medium text-gray-700 mb-1">
                Campaign / Feature Tag
              </label>
              <input
                id="campaignBadge"
                type="text"
                value={draft.campaignBadge || ''}
                onChange={(e) => setDraft({ ...draft, campaignBadge: e.target.value })}
                placeholder="Curated Selection"
                disabled={isLocked}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none disabled:bg-gray-50"
              />
            </div>

            <div>
              <label htmlFor="campaignTitle" className="block text-xs font-medium text-gray-700 mb-1">
                Campaign Headline
              </label>
              <input
                id="campaignTitle"
                type="text"
                value={draft.campaignTitle || ''}
                onChange={(e) => setDraft({ ...draft, campaignTitle: e.target.value })}
                placeholder="Crafted with Care"
                disabled={isLocked}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none disabled:bg-gray-50"
              />
            </div>
          </div>

          <div>
            <label htmlFor="campaignDescription" className="block text-xs font-medium text-gray-700 mb-1">
              Campaign Description
            </label>
            <textarea
              id="campaignDescription"
              rows={2}
              value={draft.campaignDescription || ''}
              onChange={(e) => setDraft({ ...draft, campaignDescription: e.target.value })}
              placeholder="Highlight seasonal collections or key catalog highlights."
              disabled={isLocked}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none disabled:bg-gray-50 resize-y"
            />
          </div>
        </div>
      </section>

      {/* SECTION 4: WHY CHOOSE US (BENEFITS) */}
      <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Why Choose Us (Merchant Strengths)</h2>
            <p className="text-xs text-gray-500">
              Up to 6 clear guarantees or differentiators presented as bullet pillars.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddBenefit}
            disabled={isLocked || (draft.benefits?.length || 0) >= 6}
            className="inline-flex items-center gap-1 text-xs font-medium text-black hover:underline disabled:opacity-40"
          >
            <Plus className="size-3.5" /> Add Benefit
          </button>
        </div>

        <div className="space-y-3">
          {(draft.benefits || []).map((benefit, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="text"
                value={benefit}
                onChange={(e) => handleBenefitChange(index, e.target.value)}
                placeholder="e.g. Verified local materials, Direct merchant support"
                disabled={isLocked}
                className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none disabled:bg-gray-50"
              />
              <button
                type="button"
                onClick={() => handleRemoveBenefit(index)}
                disabled={isLocked}
                aria-label={`Remove benefit ${index + 1}`}
                className="p-2 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}

          {(!draft.benefits || draft.benefits.length === 0) && (
            <p className="text-xs text-gray-400 italic">No benefits added yet. Click &apos;Add Benefit&apos; above.</p>
          )}
        </div>
      </section>

      {/* SECTION 5: FEATURED MERCHANDISE SELECTION */}
      <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs space-y-6">
        <div className="border-b border-gray-100 pb-3">
          <h2 className="text-sm font-semibold text-gray-900">Featured Collections & Items</h2>
          <p className="text-xs text-gray-500">
            Pin specific categories or products to prominent top rows on your home layout.
          </p>
        </div>

        {/* Featured Categories */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Featured Categories
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {categories.map((cat) => {
              const isChecked = (draft.featuredCategoryIds || []).includes(cat.id);
              return (
                <label
                  key={cat.id}
                  className={`flex items-center justify-between p-3 rounded-lg border text-xs cursor-pointer transition-colors ${
                    isChecked
                      ? 'border-black bg-gray-50 font-medium text-gray-900'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <span>{cat.name}</span>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleFeaturedCategory(cat.id)}
                    disabled={isLocked}
                    className="rounded border-gray-300 text-black focus:ring-black"
                  />
                </label>
              );
            })}
            {categories.length === 0 && (
              <p className="text-xs text-gray-400 italic col-span-2">
                No categories found. Create categories in the Categories manager first.
              </p>
            )}
          </div>
        </div>

        {/* Featured Products */}
        <div className="space-y-2 pt-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Featured Products
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
            {products.map((prod) => {
              const isChecked = (draft.featuredProductIds || []).includes(prod.id);
              return (
                <label
                  key={prod.id}
                  className={`flex items-center justify-between p-3 rounded-lg border text-xs cursor-pointer transition-colors ${
                    isChecked
                      ? 'border-black bg-gray-50 font-medium text-gray-900'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="truncate pr-2">
                    <p className="truncate font-medium">{prod.name}</p>
                    {prod.price !== null && (
                      <p className="text-[11px] text-gray-500 font-normal">
                        {prod.currency_code} {prod.price}
                      </p>
                    )}
                  </div>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleFeaturedProduct(prod.id)}
                    disabled={isLocked}
                    className="rounded border-gray-300 text-black focus:ring-black shrink-0"
                  />
                </label>
              );
            })}
            {products.length === 0 && (
              <p className="text-xs text-gray-400 italic col-span-2">
                No products found. Add products in the Products manager first.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Guided Onboarding Modal */}
      <GuidedOnboardingModal
        businessId={businessId}
        businessName={businessName}
        industry={industry}
        tagline={tagline}
        description={description}
        existingDraft={draft}
        existingAnswers={answers}
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onComplete={(newDraft, newAnswers) => {
          setDraft(newDraft);
          setAnswers(newAnswers);
          setSaveStatus('saved');
          setTimeout(() => setSaveStatus('idle'), 3000);
        }}
      />
    </div>
  );
}
