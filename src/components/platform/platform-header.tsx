'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Store, Sparkles, ExternalLink } from 'lucide-react';

interface PlatformHeaderProps {
  onCreateClick: () => void;
}

export function PlatformHeader({ onCreateClick }: PlatformHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#FAFAF8]/90 backdrop-blur-md border-b border-neutral-200/80 shadow-xs dark:bg-neutral-950/90 dark:border-neutral-800'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group focus:outline-none">
          <div className="size-9 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 flex items-center justify-center font-bold text-sm shadow-sm transition-transform group-hover:scale-105">
            <Store className="size-4.5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold tracking-tight text-neutral-900 dark:text-white text-base">
                STOREfront
              </span>
              <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <span className="text-[10px] tracking-wider uppercase font-medium text-neutral-600 dark:text-neutral-400 -mt-0.5">
              Digital Retail Engine
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider uppercase text-neutral-600 dark:text-neutral-300">
          <a
            href="#live-demo"
            className="transition-colors hover:text-neutral-950 dark:hover:text-white"
          >
            Live Simulator
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-neutral-950 dark:hover:text-white"
          >
            How It Works
          </a>
          <a
            href="#pipeline-demo"
            className="transition-colors hover:text-neutral-950 dark:hover:text-white"
          >
            Workflow
          </a>
          <a
            href="#showcase"
            className="transition-colors hover:text-neutral-950 dark:hover:text-white"
          >
            Tenant Stores
          </a>
          <a
            href="#industries"
            className="transition-colors hover:text-neutral-950 dark:hover:text-white"
          >
            Industries
          </a>
        </nav>

        {/* Right CTA Actions */}
        <div className="hidden sm:flex items-center gap-4">
          <Link
            href="/meridian-supply"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white transition-colors"
          >
            <span>Live Demo</span>
            <ExternalLink className="size-3 text-neutral-600" />
          </Link>

          <button
            type="button"
            onClick={onCreateClick}
            className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 transition-all active:scale-[0.98] cursor-pointer"
          >
            <Sparkles className="size-3.5" />
            <span>Create Storefront</span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            type="button"
            onClick={onCreateClick}
            className="rounded-full bg-neutral-900 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white dark:bg-white dark:text-neutral-900"
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-md"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-b border-neutral-200 bg-[#FAFAF8] px-6 py-6 dark:border-neutral-800 dark:bg-neutral-950 animate-in slide-in-from-top-2 duration-200 shadow-xl">
          <div className="flex flex-col gap-4 text-sm font-semibold tracking-wide text-neutral-800 dark:text-neutral-200">
            <a
              href="#live-demo"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-neutral-950"
            >
              Live Simulator
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-neutral-950"
            >
              How It Works
            </a>
            <a
              href="#pipeline-demo"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-neutral-950"
            >
              Workflow Demonstration
            </a>
            <a
              href="#showcase"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-neutral-950"
            >
              Example Storefronts
            </a>
            <a
              href="#industries"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-neutral-950"
            >
              Supported Industries
            </a>

            <div className="pt-4 mt-2 border-t border-neutral-200 dark:border-neutral-800 flex flex-col gap-3">
              <Link
                href="/meridian-supply"
                target="_blank"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 text-xs font-semibold text-neutral-600"
              >
                <span>Browse Meridian Supply Demo</span>
                <ExternalLink className="size-3.5" />
              </Link>
              <Link
                href="/pulse-gear"
                target="_blank"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 text-xs font-semibold text-neutral-600"
              >
                <span>Browse Pulse Gear Demo</span>
                <ExternalLink className="size-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onCreateClick();
                }}
                className="w-full mt-2 rounded-lg bg-neutral-900 py-3 text-center text-xs font-bold uppercase tracking-wider text-white shadow-md dark:bg-white dark:text-neutral-900"
              >
                Create Your Storefront
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
