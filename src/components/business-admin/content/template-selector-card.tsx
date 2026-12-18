'use client';

import { Sparkles, Check } from 'lucide-react';
import type { TemplateKey } from '@/types/templates';
import { TEMPLATE_REGISTRY } from '@/lib/templates/registry';

interface TemplateSelectorProps {
  selectedKey: TemplateKey;
  recommendedKey: TemplateKey;
  recommendationReason: string;
  onSelect: (key: TemplateKey) => void;
  disabled?: boolean;
}

export function TemplateSelectorCard({
  selectedKey,
  recommendedKey,
  recommendationReason,
  onSelect,
  disabled = false,
}: TemplateSelectorProps) {
  const templates = Object.values(TEMPLATE_REGISTRY);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Storefront Design Template</h3>
          <p className="text-xs text-gray-500">
            Select how your storefront presents merchandise, storytelling, and actions to shoppers.
          </p>
        </div>
      </div>

      {/* Recommendation banner */}
      <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-lg flex items-start gap-2.5 text-xs text-blue-900">
        <Sparkles className="size-4 text-blue-600 mt-0.5 shrink-0" />
        <div className="space-y-0.5">
          <p className="font-semibold text-blue-950">
            Recommended for your store: <span className="uppercase">{TEMPLATE_REGISTRY[recommendedKey]?.label}</span>
          </p>
          <p className="text-blue-800 text-[11px] leading-relaxed">{recommendationReason}</p>
        </div>
      </div>

      {/* Template cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((tpl) => {
          const isSelected = selectedKey === tpl.key;
          const isRecommended = recommendedKey === tpl.key;
          return (
            <div
              key={tpl.key}
              onClick={() => {
                if (!disabled) onSelect(tpl.key as TemplateKey);
              }}
              className={`relative rounded-xl border p-4 flex flex-col justify-between transition-all cursor-pointer ${
                isSelected
                  ? 'border-black ring-2 ring-black/5 bg-white shadow-sm'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-xs'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-gray-900">{tpl.label}</h4>
                    {isRecommended && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700">
                        <Sparkles className="size-2.5" /> Recommended
                      </span>
                    )}
                  </div>
                  <div
                    className={`size-4 rounded-full flex items-center justify-center border text-white text-xs ${
                      isSelected ? 'bg-black border-black' : 'border-gray-300'
                    }`}
                  >
                    {isSelected && <Check className="size-3" />}
                  </div>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed mb-3">{tpl.description}</p>

                {/* Recommended business types */}
                <div className="mb-2 text-[11px] text-gray-500">
                  <span className="font-semibold text-gray-700">Best for: </span>
                  <span>{tpl.recommendedFor.join(', ')}</span>
                </div>

                {/* Section breakdown pills */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {tpl.sections.map((sec) => (
                    <span
                      key={sec}
                      className="px-2 py-0.5 rounded-md bg-gray-100 text-[10px] font-medium text-gray-600 capitalize"
                    >
                      {sec}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                <span>Version {tpl.version}</span>
                <span className="text-emerald-700 font-medium flex items-center gap-1">
                  <Check className="size-3" /> Ready
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
