/**
 * Sanitizes a user-provided WhatsApp number into a safe wa.me link,
 * or returns null when empty or clearly invalid.
 */
export function getWhatsAppHref(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Preserve international digits only
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return null;
  }

  return `https://wa.me/${digits}`;
}

export function isValidWhatsAppInput(raw: string): boolean {
  if (!raw.trim()) return true;
  return getWhatsAppHref(raw) !== null;
}

export const MAX_PROFILE_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB raw limit before compression

/**
 * Validates and compresses an uploaded profile image file into a lightweight data URL
 * so IndexedDB stays fast and responsive across mobile devices.
 */
export function compressImageFile(
  file: File,
  maxDimension = 480,
  maxBytes = MAX_PROFILE_IMAGE_BYTES
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type || !file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (JPG, PNG, or WebP).'));
      return;
    }

    if (file.size > maxBytes) {
      reject(new Error('That image is too large. Please choose one under 8 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onerror = () => {
        if (file.size <= 1_000_000) {
          resolve(src);
        } else {
          reject(new Error('Could not process that image. Try a JPG or PNG file.'));
        }
      };
      img.onload = () => {
        const { width, height } = img;
        const scale = Math.min(1, maxDimension / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          reject(new Error('Could not save that image format. Try a JPG or PNG file.'));
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
