import type { SupportedImageMimeType } from './image-constraints';

export type ImageMetadata = {
  mimeType: SupportedImageMimeType;
  byteSize: number;
  width: number;
  height: number;
};

function u16(bytes: Uint8Array, offset: number) {
  return (bytes[offset] << 8) | bytes[offset + 1];
}

function u32(bytes: Uint8Array, offset: number) {
  return (bytes[offset] * 0x1000000) + (bytes[offset + 1] << 16) + (bytes[offset + 2] << 8) + bytes[offset + 3];
}

function jpegDimensions(bytes: Uint8Array) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) { offset += 1; continue; }
    const marker = bytes[offset + 1];
    offset += 2;
    if (marker === 0xd8 || marker === 0xd9) continue;
    if (offset + 2 > bytes.length) return null;
    const length = u16(bytes, offset);
    if (length < 2 || offset + length > bytes.length) return null;
    const isFrame = marker >= 0xc0 && marker <= 0xc3 || marker >= 0xc5 && marker <= 0xc7 || marker >= 0xc9 && marker <= 0xcb || marker >= 0xcd && marker <= 0xcf;
    if (isFrame && length >= 7) return { width: u16(bytes, offset + 5), height: u16(bytes, offset + 3) };
    offset += length;
  }
  return null;
}

export function readImageMetadata(bytes: Uint8Array, mimeType: string): ImageMetadata | null {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) return null;
  let width = 0;
  let height = 0;
  if (mimeType === 'image/png' && bytes.length >= 24 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    width = u32(bytes, 16); height = u32(bytes, 20);
  } else if (mimeType === 'image/webp' && bytes.length >= 30 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    const chunk = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
    if (chunk === 'VP8X') { width = 1 + bytes[24] + (bytes[25] << 8) + (bytes[26] << 16); height = 1 + bytes[27] + (bytes[28] << 8) + (bytes[29] << 16); }
    else if (chunk === 'VP8 ') { const start = 26; if (bytes.length >= start + 10) { width = u16(bytes, start + 6) & 0x3fff; height = u16(bytes, start + 8) & 0x3fff; } }
  } else if (mimeType === 'image/jpeg') {
    const result = jpegDimensions(bytes); if (result) ({ width, height } = result);
  }
  if (!width || !height) return null;
  return { mimeType: mimeType as SupportedImageMimeType, byteSize: bytes.byteLength, width, height };
}
