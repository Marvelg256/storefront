'use client';

import { ArrowUpRight } from 'lucide-react';
import { Product, Tenant } from '@/types/storefront';

interface WhatsAppButtonProps {
  product: Product;
  tenant: Tenant;
  selectedVariants?: Record<string, string>;
  className?: string;
  size?: 'default' | 'lg';
}

function normalizeWhatsAppNumber(raw: string | null | undefined): string {
  if (!raw) return '';
  let cleaned = raw.replace(/\D/g, '');
  if (cleaned.startsWith('00')) {
    cleaned = cleaned.replace(/^00+/, '');
  }
  return cleaned;
}

export function WhatsAppButton({
  product,
  tenant,
  selectedVariants = {},
  className = '',
  size = 'lg',
}: WhatsAppButtonProps) {
  const isSoldOut = product.stockStatus === 'sold_out';

  // Build variant description string
  const variantString = Object.entries(selectedVariants)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ');

  // Format price
  const formattedPrice = product.price !== null
    ? `${tenant.currency.symbol}${product.price}`
    : 'Price on Request';

  // Compose the WhatsApp message
  const template = tenant.settings.whatsappMessageTemplate;
  const message = template
    ? template
        .replaceAll('{product}', product.name)
        .replaceAll('{product_name}', product.name)
        .replaceAll('{price}', formattedPrice)
        .replaceAll('{store_name}', tenant.name)
        .replaceAll('{variant}', variantString || 'Standard')
    : `Hello ${tenant.name}! I would like to order: ${product.name}${variantString ? ` (${variantString})` : ''} - ${formattedPrice}. Could you please confirm availability and payment options?`;

  const cleanNumber = normalizeWhatsAppNumber(tenant.contact.whatsappNumber);
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = cleanNumber ? `https://wa.me/${cleanNumber}?text=${encodedMessage}` : '';

  if (isSoldOut) {
    return (
      <div
        className={`w-full text-center rounded-[2px] bg-neutral-100 py-3.5 px-4 text-xs font-medium uppercase tracking-wider text-neutral-400 cursor-not-allowed dark:bg-neutral-900 ${className}`}
      >
        <span>Merchandise Sold Out</span>
      </div>
    );
  }

  if (!cleanNumber) {
    return (
      <button
        type="button"
        disabled
        className={`w-full flex items-center justify-center rounded-[2px] bg-neutral-200 text-neutral-500 cursor-not-allowed dark:bg-neutral-800 dark:text-neutral-400 ${
          size === 'lg' ? 'py-4 px-6 text-xs sm:text-sm font-semibold tracking-wider uppercase' : 'py-3 px-4 text-xs font-semibold tracking-wider uppercase'
        } ${className}`}
        title="Direct messaging is currently unavailable for this store."
      >
        <span>Contact Store Directly</span>
      </button>
    );
  }

  const isPriceOnRequest = product.price === null;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`group w-full flex items-center justify-between rounded-[2px] bg-neutral-900 text-white hover:bg-neutral-800 transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-900 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 ${
        size === 'lg' ? 'py-4 px-6 text-xs sm:text-sm font-semibold tracking-wider uppercase' : 'py-3 px-4 text-xs font-semibold tracking-wider uppercase'
      } ${className}`}
    >
      <span>
        {isPriceOnRequest
          ? 'Inquire on WhatsApp'
          : `Order on WhatsApp — ${formattedPrice}`}
      </span>
      <ArrowUpRight className="size-4 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}
