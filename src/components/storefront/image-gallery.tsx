'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ProductImage } from '@/types/storefront';

interface ImageGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const validImages = (images || []).filter((img) => img && typeof img.url === 'string' && img.url.trim() !== '');

  if (validImages.length === 0) {
    return (
      <div className="aspect-[4/5] w-full rounded-[2px] bg-[#F1EFEA] dark:bg-neutral-900 flex items-center justify-center text-neutral-400 font-light text-xs">
        No photograph available
      </div>
    );
  }

  const activeImage = validImages[selectedIndex] || validImages[0];

  return (
    <div className="flex flex-col gap-4">
      {/* Main Feature Image Container (Frameless, architectural) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[#F1EFEA] dark:bg-neutral-900">
        <Image
          src={activeImage.url}
          alt={activeImage.alt || productName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover object-center transition-opacity duration-300"
        />
      </div>

      {/* Thumbnail Strip (Understated, clean selection) */}
      {validImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
          {validImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`relative size-16 sm:size-20 shrink-0 overflow-hidden rounded-[2px] transition-all focus:outline-none ${
                selectedIndex === idx
                  ? 'opacity-100 ring-1 ring-neutral-900 dark:ring-white ring-offset-2'
                  : 'opacity-40 hover:opacity-80'
              }`}
              aria-label={`View image ${idx + 1}`}
            >
              <Image
                src={img.url}
                alt={img.alt || `${productName} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover object-center"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
