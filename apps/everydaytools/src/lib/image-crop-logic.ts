export * from './image-crop-presets';

export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CropResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
  finalW: number;
  finalH: number;
}

export function validateCropRect(rect: unknown): { valid: boolean; reason?: string } {
  if (!rect || typeof rect !== 'object') {
    return { valid: false, reason: 'invalid_crop_object' };
  }
  const r = rect as Record<string, unknown>;
  const x = Number(r.x);
  const y = Number(r.y);
  const w = Number(r.w);
  const h = Number(r.h);

  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h)) {
    return { valid: false, reason: 'non_finite_coordinates' };
  }
  if (w <= 0 || h <= 0) {
    return { valid: false, reason: 'zero_or_negative_dimensions' };
  }
  if (x < 0 || y < 0) {
    return { valid: false, reason: 'negative_coordinates' };
  }
  return { valid: true };
}

export function cleanErrorMessage(rawError: unknown, isFr: boolean = true): string {
  const rawMsg = rawError instanceof Error ? rawError.message : String(rawError || '');
  const msg = rawMsg
    .replace(/([a-zA-Z]:)?[\\/]([a-zA-Z0-9_.-]+[\\/])+[a-zA-Z0-9_.-]*/g, '')
    .trim();

  if (/sharp|vips|libvips|buffer|memory|c\+\+|segmentation/i.test(rawMsg)) {
    return isFr
      ? 'Une erreur interne est survenue lors du recadrage.'
      : 'An internal error occurred while cropping the image.';
  }
  if (/dimension|bounds|positive|negative|range|non_finite/i.test(rawMsg)) {
    return isFr
      ? 'Les dimensions de recadrage sont invalides ou hors limites.'
      : 'Crop dimensions are invalid or out of bounds.';
  }
  if (/context|canvas|blob/i.test(rawMsg)) {
    return isFr
      ? 'Impossible de traiter le recadrage graphique dans ce navigateur.'
      : 'Unable to process image crop in this browser.';
  }
  return msg || (isFr ? 'Erreur lors du recadrage.' : 'Error during cropping.');
}

export function clampCropRect(
  rect: CropRect,
  boundsW: number,
  boundsH: number
): CropRect {
  const w = Math.max(10, Math.min(rect.w, boundsW));
  const h = Math.max(10, Math.min(rect.h, boundsH));
  const x = Math.max(0, Math.min(rect.x, boundsW - w));
  const y = Math.max(0, Math.min(rect.y, boundsH - h));

  return {
    x: Math.round(x),
    y: Math.round(y),
    w: Math.round(w),
    h: Math.round(h),
  };
}

export function getDefaultCropRect(
  containerW: number,
  containerH: number,
  ratio: number | null
): CropRect {
  if (containerW <= 0 || containerH <= 0) return { x: 0, y: 0, w: 100, h: 100 };

  let targetW = containerW * 0.8;
  let targetH = containerH * 0.8;

  if (ratio) {
    if (targetW / ratio <= targetH) {
      targetH = targetW / ratio;
    } else {
      targetW = targetH * ratio;
    }
  }

  const x = (containerW - targetW) / 2;
  const y = (containerH - targetH) / 2;

  return {
    x: Math.round(x),
    y: Math.round(y),
    w: Math.round(targetW),
    h: Math.round(targetH),
  };
}

export function adjustCropWithRatio(
  rect: CropRect,
  ratio: number,
  boundsW: number,
  boundsH: number
): CropRect {
  let w = rect.w;
  let h = Math.round(w / ratio);

  if (h > boundsH) {
    h = boundsH;
    w = Math.round(h * ratio);
  }
  if (w > boundsW) {
    w = boundsW;
    h = Math.round(w / ratio);
  }

  const x = Math.max(0, Math.min(rect.x, boundsW - w));
  const y = Math.max(0, Math.min(rect.y, boundsH - h));

  return {
    x: Math.round(x),
    y: Math.round(y),
    w: Math.round(w),
    h: Math.round(h),
  };
}

export function calculateGcd(a: number, b: number): number {
  return b === 0 ? a : calculateGcd(b, a % b);
}

export function getAspectRatioLabel(w: number, h: number): string {
  if (!w || !h || w <= 0 || h <= 0) return '—';
  const gcd = calculateGcd(Math.round(w), Math.round(h));
  const rw = Math.round(w) / gcd;
  const rh = Math.round(h) / gcd;
  const COMMON_RATIOS = new Set([
    '16:9', '9:16', '4:3', '3:4', '1:1', '3:2', '2:3', '4:5', '5:4', '21:9',
  ]);
  const key = `${rw}:${rh}`;
  if (COMMON_RATIOS.has(key)) return key;
  return `${(w / h).toFixed(2)}:1`;
}

export function centerCropRect(rect: CropRect, boundsW: number, boundsH: number): CropRect {
  const x = Math.max(0, Math.min(Math.round((boundsW - rect.w) / 2), boundsW - rect.w));
  const y = Math.max(0, Math.min(Math.round((boundsH - rect.h) / 2), boundsH - rect.h));
  return {
    x,
    y,
    w: rect.w,
    h: rect.h,
  };
}

export function maximizeCropRect(boundsW: number, boundsH: number, ratio: number | null): CropRect {
  if (boundsW <= 0 || boundsH <= 0) return { x: 0, y: 0, w: 100, h: 100 };
  if (!ratio) {
    return { x: 0, y: 0, w: boundsW, h: boundsH };
  }

  let w = boundsW;
  let h = Math.round(w / ratio);

  if (h > boundsH) {
    h = boundsH;
    w = Math.round(h * ratio);
  }

  const x = Math.round((boundsW - w) / 2);
  const y = Math.round((boundsH - h) / 2);

  return {
    x: Math.max(0, x),
    y: Math.max(0, y),
    w: Math.min(w, boundsW),
    h: Math.min(h, boundsH),
  };
}

export function computeSwapOrientation(
  crop: CropRect,
  aspectRatio: number | null,
  origW: number,
  origH: number
): { crop: CropRect; aspectRatio: number } | null {
  if (origW <= 0 || origH <= 0) return null;
  const currentRatio = aspectRatio ?? crop.w / crop.h;
  if (currentRatio === 1) return null;

  const newRatio = 1 / currentRatio;
  let newW = crop.h;
  let newH = crop.w;
  if (newW > origW) {
    newW = origW;
    newH = Math.round(newW / newRatio);
  }
  if (newH > origH) {
    newH = origH;
    newW = Math.round(newH * newRatio);
  }

  const centered = centerCropRect(
    { x: 0, y: 0, w: Math.round(newW), h: Math.round(newH) },
    origW,
    origH
  );

  return { crop: centered, aspectRatio: newRatio };
}

export async function cropImageInBrowser(
  file: File,
  crop: CropRect,
  mimeType?: string,
  quality: number = 0.92
): Promise<Blob> {
  if (crop.w <= 0 || crop.h <= 0) {
    throw new Error('Crop dimensions (w, h) must be strictly positive.');
  }

  return new Promise<Blob>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    const cleanup = () => {
      URL.revokeObjectURL(url);
    };

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(crop.w);
        canvas.height = Math.round(crop.h);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          cleanup();
          reject(new Error('Canvas 2D context is not available.'));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(
          img,
          crop.x,
          crop.y,
          crop.w,
          crop.h,
          0,
          0,
          crop.w,
          crop.h
        );

        const outputMime = mimeType || file.type || 'image/jpeg';
        canvas.toBlob(
          (blob) => {
            cleanup();
            if (!blob) {
              reject(new Error('Failed to generate cropped image blob.'));
              return;
            }
            resolve(blob);
          },
          outputMime,
          quality
        );
      } catch (err) {
        cleanup();
        reject(err);
      }
    };

    img.onerror = () => {
      cleanup();
      reject(new Error('Failed to load or decode image file for cropping.'));
    };

    img.src = file.name && !url.includes(file.name) ? `${url}#${file.name}` : url;
  });
}
