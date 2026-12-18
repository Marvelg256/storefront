'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Monitor, 
  Smartphone, 
  ExternalLink,
  Clock
} from 'lucide-react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { StorefrontTemplateRenderer } from '@/components/storefront/templates/resolver';
import { TEMPLATE_REGISTRY } from '@/lib/templates/registry';
import type { TemplateKey } from '@/types/templates';

interface PreviewShellProps {
  businessId: string;
  businessName: string;
  slug: string;
  templateKey: TemplateKey;
  templateVersion: number;
  lifecycleStatus: string;
  view: PublicStorefrontView;
}

export function PreviewShell({
  businessId,
  businessName,
  slug,
  templateKey,
  templateVersion,
  lifecycleStatus,
  view,
}: PreviewShellProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const templateMeta = TEMPLATE_REGISTRY[templateKey] || TEMPLATE_REGISTRY.editorial;

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 flex flex-col">
      {/* Top sticky bar */}
      <header className="sticky top-0 z-40 bg-neutral-900/95 backdrop-blur-md border-b border-neutral-800 px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Left: Return to dashboard / content */}
        <div className="flex items-center gap-3">
          <Link
            href={`/dashboard/${businessId}/content`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Back to Content</span>
          </Link>
          <div className="h-4 w-px bg-neutral-700 hidden sm:block" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white tracking-tight truncate max-w-[140px] sm:max-w-xs">
              {businessName}
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-800 text-neutral-300 border border-neutral-700">
              Preview Mode
            </span>
          </div>
        </div>

        {/* Center: Device Viewport Switcher */}
        <div className="flex items-center bg-neutral-800 p-0.5 rounded-lg border border-neutral-700/80">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              viewport === 'desktop'
                ? 'bg-neutral-900 text-white shadow-xs'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
            aria-label="Desktop viewport"
          >
            <Monitor className="size-3.5" />
            <span className="hidden md:inline">Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              viewport === 'mobile'
                ? 'bg-neutral-900 text-white shadow-xs'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
            aria-label="Mobile viewport"
          >
            <Smartphone className="size-3.5" />
            <span className="hidden md:inline">Mobile</span>
          </button>
        </div>

        {/* Right: Template Badge + Status info */}
        <div className="flex items-center gap-2.5">
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-neutral-400">
            <span>Template:</span>
            <span className="font-semibold text-neutral-200 uppercase tracking-wider text-[11px]">
              {templateMeta.label} v{templateVersion}
            </span>
          </div>

          {lifecycleStatus === 'approved' ? (
            <a
              href={`/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800/80 hover:bg-emerald-900 transition-colors"
            >
              <ExternalLink className="size-3" /> Live Storefront
            </a>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-amber-950/60 text-amber-300 border border-amber-800/50">
              <Clock className="size-3" /> Private Draft
            </span>
          )}
        </div>
      </header>

      {/* Main Preview Container */}
      <main className="flex-1 bg-neutral-950 p-2 sm:p-6 flex justify-center items-start overflow-y-auto">
        {viewport === 'desktop' ? (
          <div className="w-full max-w-7xl bg-white text-gray-900 rounded-xl shadow-2xl overflow-hidden min-h-[85vh] border border-neutral-800">
            <StorefrontTemplateRenderer view={view} />
          </div>
        ) : (
          <div className="w-full max-w-[390px] bg-white text-gray-900 rounded-[2.5rem] shadow-2xl overflow-hidden min-h-[800px] border-4 border-neutral-800 my-4 relative">
            {/* Simulated iPhone speaker / dynamic island notch */}
            <div className="h-5 bg-neutral-900 w-32 mx-auto rounded-b-xl mb-1 flex items-center justify-center">
              <div className="size-2 rounded-full bg-neutral-800 mr-2" />
              <div className="h-1 w-8 rounded-full bg-neutral-800" />
            </div>
            <div className="overflow-y-auto max-h-[780px]">
              <StorefrontTemplateRenderer view={view} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
