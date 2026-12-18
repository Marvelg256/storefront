'use client';

import type { ImageUploadKind } from './image-constraints';

export async function prepareImage(file: File, kind: ImageUploadKind): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const limit = kind === 'logo' ? 1600 : 2400;
  const scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close();
    throw new Error('Your browser could not prepare this image.');
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.86));
  if (!blob) throw new Error('Your browser could not encode this image.');
  return new File([blob], 'image.webp', { type: 'image/webp', lastModified: Date.now() });
}
