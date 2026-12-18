export function normalizeWhatsAppNumber(raw: string | null | undefined): string {
  if (!raw) return '';
  let cleaned = raw.replace(/\D/g, '');
  if (cleaned.startsWith('00')) {
    cleaned = cleaned.replace(/^00+/, '');
  }
  return cleaned;
}

export function buildWhatsAppUrl(
  phone: string | null | undefined,
  message?: string
): string {
  const cleanNumber = normalizeWhatsAppNumber(phone);
  if (!cleanNumber) return '';
  if (!message) return `https://wa.me/${cleanNumber}`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
