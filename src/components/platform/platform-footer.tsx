'use client';

import Link from 'next/link';
import { Store, ArrowUpRight } from 'lucide-react';

interface PlatformFooterProps {
  onCreateClick: () => void;
}

export function PlatformFooter({ onCreateClick }: PlatformFooterProps) {
  return (
    <footer className="w-full bg-[#FAF9F5] border-t border-neutral-200/80 dark:bg-neutral-950 dark:border-neutral-800 pt-16 sm:pt-20 pb-12 text-neutral-600 dark:text-neutral-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Col 1: Platform Brand Identity (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="size-7 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 flex items-center justify-center font-bold text-xs shadow-xs">
                <Store className="size-3.5" />
              </div>
              <span className="font-extrabold tracking-tight text-neutral-900 dark:text-white text-base">
                STOREfront
              </span>
            </Link>

            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 font-light leading-relaxed max-w-sm">
              The reusable digital storefront infrastructure for independent retailers. Built for quiet commerce, mobile-first product discovery, and direct WhatsApp checkout.
            </p>

            <div className="mt-2 text-xs font-mono text-neutral-400">
              Platform Release: v0.2.0 (Phase 2 Preview)
            </div>
          </div>

          {/* Col 2: Product & Architecture (3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-900 dark:text-white">
              Platform Features
            </h4>
            <ul className="space-y-2.5 text-xs font-light">
              <li>
                <a href="#how-it-works" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#pipeline-demo" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Merchant Pipeline Workflow
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Quiet Commerce Philosophy
                </a>
              </li>
              <li>
                <a href="#industries" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Supported Retail Industries
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onCreateClick}
                  className="hover:text-neutral-950 dark:hover:text-white transition-colors text-left"
                >
                  Reserve Storefront Handle
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Live Demo Stores (3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-900 dark:text-white">
              Live Showcase Stores
            </h4>
            <ul className="space-y-2.5 text-xs font-light">
              <li>
                <Link
                  href="/meridian-supply"
                  target="_blank"
                  className="flex items-center gap-1.5 hover:text-neutral-950 dark:hover:text-white transition-colors"
                >
                  <span>Meridian Supply (Tactile Goods)</span>
                  <ArrowUpRight className="size-3 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/pulse-gear"
                  target="_blank"
                  className="flex items-center gap-1.5 hover:text-neutral-950 dark:hover:text-white transition-colors"
                >
                  <span>Pulse Gear (Studio Electronics)</span>
                  <ArrowUpRight className="size-3 opacity-60" />
                </Link>
              </li>
              <li className="text-neutral-400">
                <span>Covenant Ventures (Upcoming Pilot)</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Platform Operators & Control (2 cols) */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-900 dark:text-white">
              Internal Portals
            </h4>
            <ul className="space-y-2.5 text-xs font-light">
              <li>
                <Link
                  href="/admin"
                  className="hover:text-neutral-950 dark:hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>Merchant Admin</span>
                  <ArrowUpRight className="size-3 opacity-60" />
                </Link>
              </li>
              <li>
                <span className="text-neutral-400 font-mono text-[11px]">
                  /platform (Coming in Surface 2)
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 border-t border-neutral-200/80 dark:border-neutral-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-light text-neutral-500">
          <p>© {new Date().getFullYear()} STOREfront Platform. Reusable multi-tenant digital commerce infrastructure.</p>
          <div className="flex items-center gap-6">
            <span>Built with Next.js 16 & Turbopack</span>
            <span>•</span>
            <span>Mobile-First Retail</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
