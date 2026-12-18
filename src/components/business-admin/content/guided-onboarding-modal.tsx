'use client';

import { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Building2, 
  Users, 
  ShieldCheck, 
  MessageSquare, 
  Palette,
  Loader2,
  X
} from 'lucide-react';
import type { OnboardingAnswers, StorefrontContentDocument } from '@/types/storefront-content';
import { mapOnboardingToDraftContent, recommendTemplate } from '@/lib/templates/recommendation';
import { saveDraftContentAction } from '@/app/dashboard/[businessId]/content/actions';
import type { TemplateKey } from '@/types/templates';

interface GuidedOnboardingModalProps {
  businessId: string;
  businessName: string;
  industry?: string | null;
  tagline?: string | null;
  description?: string | null;
  existingDraft: Partial<StorefrontContentDocument>;
  existingAnswers?: OnboardingAnswers | null;
  isOpen: boolean;
  onClose: () => void;
  onComplete: (updatedDraft: StorefrontContentDocument, updatedAnswers: OnboardingAnswers) => void;
}

const VALUE_OPTIONS = [
  'Handcrafted quality & authenticity',
  'Direct personal merchant customer care',
  'Verified authentic local inventory',
  'Fast local delivery & pickup options',
  'Bespoke customization upon request',
  'Carefully curated premium materials',
];

export function GuidedOnboardingModal({
  businessId,
  businessName,
  industry,
  tagline,
  description,
  existingDraft,
  existingAnswers,
  isOpen,
  onClose,
  onComplete,
}: GuidedOnboardingModalProps) {
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Wizard state initialized from existing answers or intelligent defaults
  const [answers, setAnswers] = useState<OnboardingAnswers>({
    businessType: existingAnswers?.businessType || industry || '',
    productType: existingAnswers?.productType || '',
    targetAudience: existingAnswers?.targetAudience || '',
    valueHighlights: existingAnswers?.valueHighlights?.length ? existingAnswers.valueHighlights : [VALUE_OPTIONS[0], VALUE_OPTIONS[1]],
    primaryCustomerAction: existingAnswers?.primaryCustomerAction || 'order_whatsapp',
  });

  if (!isOpen) return null;

  const totalSteps = 5;

  const toggleHighlight = (item: string) => {
    setAnswers((prev) => {
      const current = prev.valueHighlights || [];
      if (current.includes(item)) {
        return { ...prev, valueHighlights: current.filter((i) => i !== item) };
      }
      return { ...prev, valueHighlights: [...current, item] };
    });
  };

  const handleFinish = async () => {
    setIsSaving(true);
    setError(null);
    try {
      const completedAnswers: OnboardingAnswers = {
        ...answers,
        completedAt: new Date().toISOString(),
      };

      // Recommend template based on answers + industry
      const recommendation = recommendTemplate(industry, completedAnswers);

      // Deterministically map to content draft
      const mappedContent = mapOnboardingToDraftContent(
        completedAnswers,
        { name: businessName, tagline: tagline || undefined, description: description || undefined },
        existingDraft
      );

      const finalDraft: StorefrontContentDocument = {
        ...mappedContent,
        templateKey: (existingDraft.templateKey || recommendation.recommendedKey) as TemplateKey,
        templateVersion: existingDraft.templateVersion || 1,
      };

      const res = await saveDraftContentAction(businessId, finalDraft, completedAnswers);
      if (!res.success) {
        throw new Error(res.error || 'Failed to save onboarding responses');
      }

      onComplete(finalDraft, completedAnswers);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred during onboarding');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-xl bg-white rounded-xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-modal-title"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-black text-white flex items-center justify-center">
              <Sparkles className="size-4 text-emerald-400" />
            </div>
            <div>
              <h2 id="onboarding-modal-title" className="text-base font-semibold text-gray-900">
                Storefront Setup Guide
              </h2>
              <p className="text-xs text-gray-500">
                Step {step} of {totalSteps} · Tailor your customer experience
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close setup guide"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 bg-gray-100">
          <div 
            className="h-full bg-black transition-all duration-300"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>

        {/* Body content per step */}
        <div className="p-6 flex-1 space-y-6 overflow-y-auto max-h-[65vh]">
          {error && (
            <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-gray-100 text-gray-700 mt-0.5">
                  <Building2 className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">What kind of business are you operating?</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Helps us structure your storefront sections and recommend the ideal layout template.
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <label htmlFor="businessType" className="block text-xs font-medium text-gray-700 mb-1">
                    Industry or Business Category
                  </label>
                  <input
                    id="businessType"
                    type="text"
                    value={answers.businessType || ''}
                    onChange={(e) => setAnswers({ ...answers, businessType: e.target.value })}
                    placeholder="e.g. Specialty Coffee, Boutique Apparel, Craft Pottery"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="productType" className="block text-xs font-medium text-gray-700 mb-1">
                    What primary merchandise or offerings do you sell?
                  </label>
                  <input
                    id="productType"
                    type="text"
                    value={answers.productType || ''}
                    onChange={(e) => setAnswers({ ...answers, productType: e.target.value })}
                    placeholder="e.g. Hand-poured candles, tailoring services, wholesale parts"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-gray-100 text-gray-700 mt-0.5">
                  <Users className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Who is your primary customer?</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    We will frame your hero message and brand story around who you are serving.
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <label htmlFor="targetAudience" className="block text-xs font-medium text-gray-700 mb-1">
                    Describe your ideal shoppers or clients
                  </label>
                  <input
                    id="targetAudience"
                    type="text"
                    value={answers.targetAudience || ''}
                    onChange={(e) => setAnswers({ ...answers, targetAudience: e.target.value })}
                    placeholder="e.g. Design enthusiasts seeking timeless handcrafted pieces"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-gray-100 text-gray-700 mt-0.5">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">What makes your business standout?</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Select the key merchant strengths to display in your storefront &apos;Why Choose Us&apos; section.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-2">
                {VALUE_OPTIONS.map((item) => {
                  const isChecked = (answers.valueHighlights || []).includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleHighlight(item)}
                      className={`flex items-center justify-between p-3 rounded-lg border text-left text-xs transition-colors ${
                        isChecked
                          ? 'border-black bg-gray-50 font-medium text-gray-900'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      <span>{item}</span>
                      <div className={`size-4 rounded flex items-center justify-center border ${
                        isChecked ? 'bg-black border-black text-white' : 'border-gray-300'
                      }`}>
                        {isChecked && <Check className="size-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-gray-100 text-gray-700 mt-0.5">
                  <MessageSquare className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">What is the next action shoppers should take?</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Determines your primary call-to-action button across headers and hero sections.
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                {[
                  { id: 'order_whatsapp', label: 'Order on WhatsApp', desc: 'Direct chat order inquiries (Recommended for direct selling)' },
                  { id: 'browse_catalog', label: 'Browse Catalog', desc: 'Encourages shoppers to explore categories and product cards' },
                  { id: 'contact_us', label: 'Contact Us', desc: 'Direct message for consultations or custom work' },
                ].map((action) => (
                  <label
                    key={action.id}
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                      answers.primaryCustomerAction === action.id
                        ? 'border-black bg-gray-50/70'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="primaryCustomerAction"
                      value={action.id}
                      checked={answers.primaryCustomerAction === action.id}
                      onChange={(e) => setAnswers({ ...answers, primaryCustomerAction: e.target.value })}
                      className="mt-0.5 text-black focus:ring-black"
                    />
                    <div>
                      <p className="text-xs font-medium text-gray-900">{action.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{action.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-gray-100 text-gray-700 mt-0.5">
                  <Palette className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Review & Apply Setup</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Here is how STOREfront will configure your draft content and recommended layout.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 space-y-3 text-xs">
                <div className="flex justify-between border-b border-gray-200/60 pb-2">
                  <span className="text-gray-500">Business Focus:</span>
                  <span className="font-medium text-gray-900">{answers.businessType || 'General Merchandise'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200/60 pb-2">
                  <span className="text-gray-500">Recommended Layout:</span>
                  <span className="font-semibold text-gray-900 uppercase tracking-wide">
                    {recommendTemplate(industry, answers).recommendedKey}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-200/60 pb-2">
                  <span className="text-gray-500">Primary CTA:</span>
                  <span className="font-medium text-gray-900">
                    {answers.primaryCustomerAction === 'browse_catalog' ? 'Browse Catalog' : 'Order on WhatsApp'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block mb-1">Highlights:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-gray-700">
                    {(answers.valueHighlights || []).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="text-[11px] text-gray-500 italic">
                * You can fine-tune every headline, benefit, and story section in the content editor at any time.
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="size-3.5" /> Back
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step < totalSteps ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-black hover:bg-gray-800 rounded-lg shadow-sm transition-colors"
              >
                Next <ArrowRight className="size-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" /> Applying Changes…
                  </>
                ) : (
                  <>
                    <Check className="size-3.5" /> Apply & Open Editor
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
