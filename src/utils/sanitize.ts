export function sanitizeEmailInput(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F<>`"'\\]/g, '')
    .trim()
    .slice(0, 160);
}

export function sanitizeSearchInput(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F<>`]/g, '')
    .slice(0, 100);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 160) return false;
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email);
}

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateOutfitPhotoFile(file: File): string | null {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    return 'Please upload a JPEG, PNG, or WebP image file.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Image file exceeds the 10 MB browser limit.';
  }
  return null;
}

export function createIdempotencyKey(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}
